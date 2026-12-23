package com.personal.jarvis

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.PowerManager
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.LocalActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import java.text.DateFormat
import java.util.Date
import kotlin.math.roundToInt

private val Colors = darkColorScheme(
    primary = Color(0xFF38D6FF),
    onPrimary = Color(0xFF00202B),
    background = Color(0xFF050B14),
    onBackground = Color(0xFFDCEBFF),
    surface = Color(0xFF0C1726),
    onSurface = Color(0xFFDCEBFF),
    onSurfaceVariant = Color(0xFF9DB4CE),
    error = Color(0xFFFFB4A8),
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val bars = SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
        enableEdgeToEdge(bars, bars)
        setContent {
            MaterialTheme(colorScheme = Colors) {
                Surface(Modifier.fillMaxSize(), color = Colors.background) { Home() }
            }
        }
    }
}

private data class Setup(val mic: Boolean, val notifications: Boolean, val battery: Boolean)

private fun readSetup(context: Context): Setup {
    fun granted(permission: String) =
        ContextCompat.checkSelfPermission(context, permission) == PackageManager.PERMISSION_GRANTED
    return Setup(
        mic = granted(Manifest.permission.RECORD_AUDIO),
        notifications = Build.VERSION.SDK_INT < 33 || granted(Manifest.permission.POST_NOTIFICATIONS),
        battery = context.getSystemService(PowerManager::class.java)
            .isIgnoringBatteryOptimizations(context.packageName),
    )
}

private fun openAppInfo(context: Context) {
    context.startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, packageUri(context)))
}

private fun packageUri(context: Context) = Uri.fromParts("package", context.packageName, null)

/** Asks for a permission. Once Android stops showing its dialog, opens the app's settings instead. */
@Composable
private fun permissionRequest(permission: String, onResult: () -> Unit): () -> Unit {
    val activity = LocalActivity.current as Activity
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        if (!granted && !ActivityCompat.shouldShowRequestPermissionRationale(activity, permission)) {
            openAppInfo(activity)
        }
        onResult()
    }
    return { launcher.launch(permission) }
}

@SuppressLint("BatteryLife") // personal, sideloaded app that must listen all day
@Composable
private fun Home() {
    val context = LocalContext.current
    val prefs = remember { Prefs(context) }
    val status by JarvisState.status.collectAsStateWithLifecycle()
    val error by JarvisState.error.collectAsStateWithLifecycle()
    var setup by remember { mutableStateOf(readSetup(context)) }
    val wasKilled = remember { prefs.running && status == Status.OFF }

    LifecycleResumeEffect(Unit) {
        setup = readSetup(context)
        onPauseOrDispose { }
    }

    val askMic = permissionRequest(Manifest.permission.RECORD_AUDIO) { setup = readSetup(context) }
    val askNotifications =
        permissionRequest("android.permission.POST_NOTIFICATIONS") { setup = readSetup(context) }

    Column(
        Modifier
            .fillMaxSize()
            .systemBarsPadding()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        StatusCircle(status)
        error?.let {
            Text(stringResource(R.string.error_line, it), color = Colors.error, textAlign = TextAlign.Center)
        }
        if (wasKilled && status == Status.OFF) {
            Text(stringResource(R.string.was_killed), color = Colors.error, textAlign = TextAlign.Center)
        }

        val wide = Modifier.fillMaxWidth().heightIn(min = 56.dp)
        if (status == Status.OFF) {
            Button(onClick = { JarvisService.start(context) }, enabled = setup.mic, modifier = wide) {
                Text(stringResource(R.string.start))
            }
        } else {
            OutlinedButton(onClick = { JarvisService.stop(context) }, modifier = wide) {
                Text(stringResource(R.string.stop))
            }
        }

        Panel(stringResource(R.string.setup_title)) {
            SetupRow(R.string.setup_mic, R.string.setup_mic_help, setup.mic, askMic)
            SetupRow(R.string.setup_notif, R.string.setup_notif_help, setup.notifications, askNotifications)
            SetupRow(R.string.setup_battery, R.string.setup_battery_help, setup.battery) {
                context.startActivity(
                    Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, packageUri(context))
                )
            }
            Hint(R.string.setup_brand)
            TextButton(onClick = { openAppInfo(context) }) { Text(stringResource(R.string.open_app_info)) }
        }

        Panel(stringResource(R.string.test_title)) { TestPanel(prefs) }
    }
}

@Composable
private fun StatusCircle(status: Status) {
    val color = when (status) {
        Status.OFF -> Color(0xFF3A4C63)
        Status.STARTING, Status.LISTENING -> Color(0xFF1E8FFF)
        Status.REPLYING -> Color(0xFF38D6FF)
        Status.MIC_BUSY -> Colors.error
    }
    val text = when (status) {
        Status.OFF -> R.string.status_off
        Status.STARTING -> R.string.status_starting
        Status.LISTENING -> R.string.status_listening
        Status.REPLYING -> R.string.status_replying
        Status.MIC_BUSY -> R.string.status_mic_busy
    }
    Box(
        Modifier
            .padding(top = 16.dp)
            .size(200.dp)
            .border(4.dp, color, CircleShape)
            .padding(28.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(stringResource(text), style = MaterialTheme.typography.titleLarge, textAlign = TextAlign.Center)
    }
}

@Composable
private fun Panel(title: String, content: @Composable () -> Unit) {
    Column(
        Modifier
            .fillMaxWidth()
            .background(Colors.surface, RoundedCornerShape(16.dp))
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text(title, style = MaterialTheme.typography.titleMedium, color = Colors.primary)
        content()
    }
}

@Composable
private fun Hint(text: Int) {
    Text(
        stringResource(text),
        style = MaterialTheme.typography.bodyMedium,
        color = Colors.onSurfaceVariant,
    )
}

@Composable
private fun SetupRow(title: Int, help: Int, done: Boolean, onAllow: () -> Unit) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Column(Modifier.weight(1f)) {
            Text(stringResource(title))
            Hint(help)
        }
        if (done) {
            Text(stringResource(R.string.done), color = Colors.primary)
        } else {
            Button(onClick = onAllow) { Text(stringResource(R.string.allow)) }
        }
    }
}

@Composable
private fun TestPanel(prefs: Prefs) {
    val level by JarvisState.micLevel.collectAsStateWithLifecycle()
    val wake by JarvisState.lastWake.collectAsStateWithLifecycle()
    var threshold by remember { mutableFloatStateOf(prefs.threshold) }

    Text(stringResource(R.string.mic_level))
    LinearProgressIndicator(progress = { level }, modifier = Modifier.fillMaxWidth())
    Text(stringResource(R.string.wake_count, wake?.count ?: 0))
    wake?.let {
        val time = DateFormat.getTimeInstance(DateFormat.MEDIUM).format(Date(it.timeMillis))
        Text(stringResource(R.string.last_wake, time, (it.score * 100).roundToInt()))
    }
    Text(stringResource(R.string.sensitivity, (threshold * 100).roundToInt()))
    Slider(
        value = threshold,
        onValueChange = { threshold = it },
        onValueChangeFinished = { prefs.threshold = threshold },
        valueRange = 0.2f..0.9f,
    )
    Hint(R.string.sensitivity_help)
}
