package com.personal.jarvis

import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** Runs the real models on computer-generated voices (16 kHz mono PCM). */
class WakeWordDetectorTest {

    private fun model(name: String) = File("src/main/assets/$name").readBytes()

    private fun detector() = WakeWordDetector(
        model("melspectrogram.onnx"), model("embedding_model.onnx"), model("hey_jarvis_v0.1.onnx")
    )

    private fun WakeWordDetector.best(clip: String): Float {
        val bytes = javaClass.classLoader!!.getResourceAsStream(clip)!!.readBytes()
        val pcm = ShortArray(bytes.size / 2)
        ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer().get(pcm)
        return (0..pcm.size - WakeWordDetector.FRAME step WakeWordDetector.FRAME)
            .maxOf { process(pcm.copyOfRange(it, it + WakeWordDetector.FRAME)) }
    }

    @Test
    fun hearsHeyJarvis() = detector().use {
        // The Python reference gives 0.999 and 0.998 for these clips.
        assertTrue(it.best("wake_en.pcm") > 0.95f)
        it.reset()
        assertTrue(it.best("wake_hi.pcm") > 0.95f)
    }

    @Test
    fun ignoresOtherSpeech() = detector().use {
        assertTrue(it.best("other_en.pcm") < 0.2f)
        it.reset()
        assertTrue(it.best("other_hi.pcm") < 0.2f)
    }

    @Test
    fun resetForgetsEarlierAudio() = detector().use {
        val first = it.best("wake_en.pcm")
        it.reset()
        assertEquals(first, it.best("wake_en.pcm"), 0.0001f)
    }
}
