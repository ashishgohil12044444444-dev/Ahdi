package com.personal.jarvis

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioTrack
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import java.util.Locale
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.min
import kotlin.math.sin

/** Plays the chime and speaks. The calls block, so use them from a background thread. */
class Voice(context: Context) {

    private val audioManager = context.getSystemService(AudioManager::class.java)
    private val attributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ASSISTANT)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
        .build()
    private val focus = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
        .setAudioAttributes(attributes)
        .build()

    private val engineReady = CountDownLatch(1)
    @Volatile private var engineOk = false
    private val tts = TextToSpeech(context) { result ->
        engineOk = result == TextToSpeech.SUCCESS
        engineReady.countDown()
    }

    /** Returns false if the phone could not speak the text. */
    fun chimeAndSay(text: String): Boolean {
        audioManager.requestAudioFocus(focus)
        try {
            chime()
            return say(text)
        } finally {
            audioManager.abandonAudioFocusRequest(focus)
        }
    }

    private fun say(text: String): Boolean {
        if (!engineReady.await(5, TimeUnit.SECONDS) || !engineOk) return false
        tts.setAudioAttributes(attributes)
        val hasLanguage = listOf(Locale.UK, Locale.US, Locale.ENGLISH)
            .any { tts.setLanguage(it) >= TextToSpeech.LANG_AVAILABLE }
        if (!hasLanguage) return false

        val finished = CountDownLatch(1)
        var spoken = false
        tts.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(id: String?) = Unit
            override fun onDone(id: String?) {
                spoken = true
                finished.countDown()
            }
            @Deprecated("Deprecated in Java")
            override fun onError(id: String?) = finished.countDown()
            override fun onError(id: String?, code: Int) = finished.countDown()
            override fun onStop(id: String?, interrupted: Boolean) = finished.countDown()
        })
        if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "reply") != TextToSpeech.SUCCESS) return false
        return finished.await(8, TimeUnit.SECONDS) && spoken
    }

    private fun chime() {
        val rate = 44_100
        val note = rate * 14 / 100
        val samples = ShortArray(note * 2) { i ->
            val inNote = i % note
            val hz = if (i < note) 880.0 else 1318.5
            val envelope = min(1.0, inNote / 200.0) * exp(-4.0 * inNote / note)
            (sin(2 * PI * hz * inNote / rate) * envelope * 0.5 * Short.MAX_VALUE).toInt().toShort()
        }
        val track = AudioTrack.Builder()
            .setAudioAttributes(attributes)
            .setAudioFormat(
                AudioFormat.Builder()
                    .setSampleRate(rate)
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .build()
            )
            .setTransferMode(AudioTrack.MODE_STATIC)
            .setBufferSizeInBytes(samples.size * 2)
            .build()
        try {
            track.write(samples, 0, samples.size)
            track.play()
            Thread.sleep(samples.size * 1000L / rate + 80)
        } finally {
            track.release()
        }
    }

    fun close() = tts.shutdown()
}
