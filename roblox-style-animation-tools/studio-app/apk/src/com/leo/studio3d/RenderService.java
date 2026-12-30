package com.leo.studio3d;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
/** Keeps the app awake while a video is being made, also when it is not on the screen. */
public class RenderService extends Service {
    PowerManager.WakeLock lock;
    static Notification note(Context c, String t, boolean going) {
        NotificationManager m = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE); Notification.Builder b;
        b = new Notification.Builder(c); if (Build.VERSION.SDK_INT >= 26) try { Class<?> k = Class.forName("android.app.NotificationChannel"); Object ch = k.getConstructor(String.class, CharSequence.class, int.class).newInstance("video", "Video", 2); NotificationManager.class.getMethod("createNotificationChannel", k).invoke(m, ch); Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, "video"); } catch (Exception e) { android.util.Log.w("studio", e); }
        PendingIntent p = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT : PendingIntent.FLAG_UPDATE_CURRENT);
        return b.setContentTitle("3D Scene Creator").setContentText(t).setSmallIcon(going ? android.R.drawable.stat_sys_download : android.R.drawable.stat_sys_download_done).setContentIntent(p).setOngoing(going).setAutoCancel(!going).build();
    }
    static void done(Context c, String t) { try { ((NotificationManager) c.getSystemService(NOTIFICATION_SERVICE)).notify(8, note(c, t, false)); } catch (Exception e) { } }
    @Override public int onStartCommand(Intent i, int f, int id) {
        String t = i == null ? null : i.getStringExtra("t"); startForeground(7, note(this, t == null ? "..." : t, true));
        if (i == null) { stopSelf(); return START_NOT_STICKY; }
        if (lock == null) { lock = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "studio:video"); lock.setReferenceCounted(false); }
        lock.acquire(6 * 3600 * 1000L); return START_NOT_STICKY;
    }
    @Override public void onDestroy() { if (lock != null && lock.isHeld()) lock.release(); super.onDestroy(); }
    @Override public IBinder onBind(Intent i) { return null; }
}
