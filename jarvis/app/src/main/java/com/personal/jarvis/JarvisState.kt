package com.personal.jarvis

import android.content.Context
import androidx.core.content.edit
import kotlinx.coroutines.flow.MutableStateFlow

enum class Status { OFF, STARTING, LISTENING, REPLYING, MIC_BUSY }

data class Wake(val count: Int, val timeMillis: Long, val score: Float)

/** Shared between the service and the screen, which live in the same process. */
object JarvisState {
    val status = MutableStateFlow(Status.OFF)
    val micLevel = MutableStateFlow(0f)
    val lastWake = MutableStateFlow<Wake?>(null)
    val error = MutableStateFlow<String?>(null)
}

class Prefs(context: Context) {
    private val prefs = context.getSharedPreferences("jarvis", Context.MODE_PRIVATE)

    var threshold: Float
        get() = prefs.getFloat("threshold", 0.5f)
        set(value) = prefs.edit { putFloat("threshold", value) }

    /** Still true at the next launch if the phone killed the service. */
    var running: Boolean
        get() = prefs.getBoolean("running", false)
        set(value) = prefs.edit(commit = true) { putBoolean("running", value) }
}
