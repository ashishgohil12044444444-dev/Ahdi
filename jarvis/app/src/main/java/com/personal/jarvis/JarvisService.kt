package com.personal.jarvis

import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioRecord
import android.media.AudioRecordingConfiguration
import android.media.MediaRecorder
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import android.os.Process
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import kotlin.concurrent.thread
import kotlin.math.sqrt

/** Keeps the microphone open and answers "Hey Jarvis", also while the phone is locked. */
class JarvisService : Service() {

    private lateinit var prefs: Prefs
    private var worker: Thread? = null
    private var wakeLock: PowerManager.WakeLock? = null
    @Volatile private var active = false

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        prefs = Prefs(this)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when {
            intent?.action == ACTION_STOP -> stopSelf()
            // Android 14+ lets people swipe the notification away. Put it back, so Stop stays reachable.
            intent?.action == ACTION_SHOW_NOTIFICATION && active ->
                getSystemService(NotificationManager::class.java).notify(NOTIFICATION_ID, notification())
            intent?.action == ACTION_START && !active -> begin()
            !active -> stopSelf()
        }
        // Android does not let a microphone service restart itself from the background.
        return START_NOT_STICKY
    }

    private fun begin() {
        JarvisState.error.value = null
        JarvisState.status.value = Status.STARTING
        try {
            val type = if (Build.VERSION.SDK_INT >= 30) ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE else 0
            ServiceCompat.startForeground(this, NOTIFICATION_ID, notification(), type)
        } catch (e: RuntimeException) { // microphone not allowed, or the app was not visible
            fail(e)
            return
        }
        active = true
        prefs.running = true
        @SuppressLint("WakelockTimeout") // held until Stop, on purpose
        wakeLock = getSystemService(PowerManager::class.java)
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Jarvis:listening")
            .apply { acquire() }
        worker = thread(name = "jarvis-listen") {
            Process.setThreadPriority(Process.THREAD_PRIORITY_AUDIO)
            try {
                listen()
            } catch (_: InterruptedException) {
                // Stop was pressed.
            } catch (e: Throwable) { // includes a missing native library
                if (active) fail(e)
            }
        }
    }

    private fun fail(e: Throwable) {
        Log.e(TAG, "Stopped by an error", e)
        JarvisState.error.value = e.message ?: e.javaClass.simpleName
        stopSelf()
    }

    private fun listen() {
        fun model(name: String) = assets.open(name).use { it.readBytes() }
        val voice = Voice(this)
        try {
            WakeWordDetector(
                model("melspectrogram.onnx"), model("embedding_model.onnx"), model("hey_jarvis_v0.1.onnx")
            ).use { detector ->
                var failures = 0
                while (active) {
                    val score = waitForWakeWord(detector)
                    if (!active) return
                    if (score == null) { // the microphone was lost: open it again
                        check(++failures < 10) { "Microphone" }
                        Thread.sleep(1000)
                        continue
                    }
                    failures = 0
                    // The microphone is closed here, so Jarvis cannot hear itself.
                    reply(voice, score)
                }
            }
        } finally {
            voice.close()
        }
    }

    private fun reply(voice: Voice, score: Float) {
        Log.i(TAG, "WAKE score=$score")
        JarvisState.status.value = Status.REPLYING
        JarvisState.lastWake.value =
            Wake((JarvisState.lastWake.value?.count ?: 0) + 1, System.currentTimeMillis(), score)
        val spoken = voice.chimeAndSay("Yes sir")
        Log.i(TAG, "REPLY spoken=$spoken")
        JarvisState.error.value = if (spoken) null else getString(R.string.error_tts)
    }

    /** Returns the score once the wake word is heard, or null if the microphone stopped working. */
    @SuppressLint("MissingPermission") // begin() fails first without the permission
    private fun waitForWakeWord(detector: WakeWordDetector): Float? {
        detector.reset()
        val minBuffer = AudioRecord.getMinBufferSize(
            WakeWordDetector.SAMPLE_RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT
        )
        val record = AudioRecord(
            MediaRecorder.AudioSource.VOICE_RECOGNITION,
            WakeWordDetector.SAMPLE_RATE,
            AudioFormat.CHANNEL_IN_MONO,
            AudioFormat.ENCODING_PCM_16BIT,
            maxOf(minBuffer, WakeWordDetector.SAMPLE_RATE * 2) // at least one second
        )
        val audioManager = getSystemService(AudioManager::class.java)
        val silenced = object : AudioManager.AudioRecordingCallback() {
            override fun onRecordingConfigChanged(configs: List<AudioRecordingConfiguration>) {
                if (Build.VERSION.SDK_INT < 29) return
                val mine = configs.find { it.clientAudioSessionId == record.audioSessionId } ?: return
                val current = JarvisState.status.value
                if (current == Status.LISTENING || current == Status.MIC_BUSY) {
                    JarvisState.status.value = if (mine.isClientSilenced) Status.MIC_BUSY else Status.LISTENING
                }
            }
        }
        try {
            if (record.state != AudioRecord.STATE_INITIALIZED) return null
            JarvisState.status.value = Status.LISTENING
            audioManager.registerAudioRecordingCallback(silenced, null)
            record.startRecording()
            Log.i(TAG, "LISTENING")
            val frame = ShortArray(WakeWordDetector.FRAME)
            while (active) {
                var filled = 0
                while (filled < frame.size) {
                    val n = record.read(frame, filled, frame.size - filled)
                    if (n <= 0) return null
                    filled += n
                }
                val level = level(frame)
                JarvisState.micLevel.value = level
                val score = detector.process(frame)
                // Turn on with: adb shell setprop log.tag.Jarvis DEBUG
                if (Log.isLoggable(TAG, Log.DEBUG)) Log.d(TAG, "HEARD level=%.3f score=%.3f".format(level, score))
                if (score >= prefs.threshold) return score
            }
            return null
        } finally {
            audioManager.unregisterAudioRecordingCallback(silenced)
            record.release()
            JarvisState.micLevel.value = 0f
        }
    }

    private fun level(frame: ShortArray): Float {
        var sum = 0.0
        for (s in frame) sum += s.toDouble() * s
        return (sqrt(sum / frame.size) / 3000).toFloat().coerceIn(0f, 1f)
    }

    private fun notification(): Notification {
        getSystemService(NotificationManager::class.java).createNotificationChannel(
            NotificationChannel(CHANNEL_ID, getString(R.string.channel_name), NotificationManager.IMPORTANCE_LOW)
        )
        fun toService(action: String, code: Int) = PendingIntent.getService(
            this, code, Intent(this, JarvisService::class.java).setAction(action), PendingIntent.FLAG_IMMUTABLE
        )
        val open = PendingIntent.getActivity(
            this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE
        )
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification)
            .setContentTitle(getString(R.string.app_name))
            .setContentText(getString(R.string.notif_listening))
            .setContentIntent(open)
            .setDeleteIntent(toService(ACTION_SHOW_NOTIFICATION, 2))
            .addAction(0, getString(R.string.stop), toService(ACTION_STOP, 1))
            .setOngoing(true)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
            .build()
    }

    override fun onDestroy() {
        active = false
        worker?.interrupt()
        // Let the old thread release the microphone before a new start.
        worker?.join(1000)
        wakeLock?.release()
        prefs.running = false
        JarvisState.status.value = Status.OFF
        super.onDestroy()
    }

    companion object {
        private const val TAG = "Jarvis"
        private const val CHANNEL_ID = "listening"
        private const val NOTIFICATION_ID = 1
        private const val ACTION_START = "start"
        const val ACTION_STOP = "stop"
        private const val ACTION_SHOW_NOTIFICATION = "show_notification"

        /** Call only while the app is on screen: Android 14+ blocks microphone starts from the background. */
        fun start(context: Context) {
            context.startService(Intent(context, JarvisService::class.java).setAction(ACTION_START))
        }

        fun stop(context: Context) {
            context.stopService(Intent(context, JarvisService::class.java))
        }
    }
}
