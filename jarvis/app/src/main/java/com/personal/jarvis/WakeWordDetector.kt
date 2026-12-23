package com.personal.jarvis

import ai.onnxruntime.OnnxTensor
import ai.onnxruntime.OrtEnvironment
import ai.onnxruntime.OrtSession
import java.nio.FloatBuffer

/**
 * Streaming port of openWakeWord: audio -> mel spectrogram -> speech embedding -> "hey jarvis" score.
 * Runs fully on the device. Not thread safe.
 */
class WakeWordDetector(melModel: ByteArray, embeddingModel: ByteArray, wakeModel: ByteArray) : AutoCloseable {

    private val env = OrtEnvironment.getEnvironment()
    private val mel = session(melModel)
    private val embedding = session(embeddingModel)
    private val wake = session(wakeModel)

    private val audio = FloatArray(OVERLAP + FRAME)
    private val melWindow = FloatArray(MEL_FRAMES * MEL_BINS)
    private val features = FloatArray(FEATURE_FRAMES * FEATURE_SIZE)
    private var framesSeen = 0

    init {
        reset()
    }

    fun reset() {
        audio.fill(0f)
        melWindow.fill(1f)
        features.fill(0f)
        framesSeen = 0
    }

    /** Takes exactly [FRAME] samples of 16 kHz mono audio and returns a score from 0 to 1. */
    fun process(pcm: ShortArray): Float {
        require(pcm.size == FRAME)
        audio.copyInto(audio, 0, FRAME)
        for (i in pcm.indices) audio[OVERLAP + i] = pcm[i].toFloat()

        val newMel = run(mel, audio, 1, audio.size.toLong())
        for (i in newMel.indices) newMel[i] = newMel[i] / 10f + 2f
        push(melWindow, newMel)

        push(features, run(embedding, melWindow, 1, MEL_FRAMES.toLong(), MEL_BINS.toLong(), 1))

        val score = run(wake, features, 1, FEATURE_FRAMES.toLong(), FEATURE_SIZE.toLong())[0]
        // Like openWakeWord, ignore the first frames while the buffers fill.
        return if (++framesSeen <= WARM_UP_FRAMES) 0f else score
    }

    private fun push(buffer: FloatArray, newest: FloatArray) {
        buffer.copyInto(buffer, 0, newest.size)
        newest.copyInto(buffer, buffer.size - newest.size)
    }

    private fun run(session: OrtSession, input: FloatArray, vararg shape: Long): FloatArray =
        OnnxTensor.createTensor(env, FloatBuffer.wrap(input), shape).use { tensor ->
            session.run(mapOf(session.inputNames.first() to tensor)).use { result ->
                val out = (result[0] as OnnxTensor).floatBuffer
                FloatArray(out.remaining()).also { out.get(it) }
            }
        }

    private fun session(model: ByteArray): OrtSession =
        OrtSession.SessionOptions().use { options ->
            options.setIntraOpNumThreads(1)
            options.setInterOpNumThreads(1)
            env.createSession(model, options)
        }

    override fun close() {
        mel.close()
        embedding.close()
        wake.close()
    }

    companion object {
        const val SAMPLE_RATE = 16_000
        const val FRAME = 1280 // 80 ms
        private const val OVERLAP = 480
        private const val MEL_FRAMES = 76
        private const val MEL_BINS = 32
        private const val FEATURE_FRAMES = 16
        private const val FEATURE_SIZE = 96
        private const val WARM_UP_FRAMES = 5
    }
}
