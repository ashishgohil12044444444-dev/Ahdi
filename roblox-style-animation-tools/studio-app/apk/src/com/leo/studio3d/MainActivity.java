package com.leo.studio3d;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** One window that shows the studio. Everything it needs lies inside the app; nothing is loaded from the internet. */
public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net", START = "https://" + HOST + "/index.html";
    static volatile boolean rendering, auto; static MainActivity me;
    /** A page that goes on drawing while the window is not seen, but only while a video is being made. */
    static class Page extends WebView { Page(android.content.Context c) { super(c); } @Override protected void onWindowVisibilityChanged(int v) { super.onWindowVisibilityChanged(rendering ? android.view.View.VISIBLE : v); } }
    void keep(boolean on, String text) { try { Intent i = new Intent(this, RenderService.class); if (on) { i.putExtra("t", text); if (android.os.Build.VERSION.SDK_INT >= 26) android.content.Context.class.getMethod("startForegroundService", Intent.class).invoke(this, i); else startService(i); } else stopService(i); } catch (Exception e) { android.util.Log.w("studio", e); } }
    WebView web; FrameLayout root; ValueCallback<Uri[]> picking;
    OutputStream out; Uri saving, last; File savingFile; TextToSpeech tts; boolean ttsReady; String[] waiting;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        root = new FrameLayout(this); root.setBackgroundColor(Color.rgb(4, 8, 33)); setContentView(root); show();
    }

    void show() {
        me = this; web = new Page(this); web.setBackgroundColor(Color.rgb(4, 8, 33)); web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setDatabaseEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setTextZoom(100); s.setSupportZoom(false); s.setSupportMultipleWindows(false);
        web.addJavascriptInterface(new Bridge(), "AndroidApp"); web.setWebViewClient(new Client()); web.setWebChromeClient(new Chrome());
        root.removeAllViews(); root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)); web.loadUrl(START);
    }

    static String mime(String p) {
        if (p.endsWith(".html")) return "text/html"; if (p.endsWith(".json")) return "application/json"; if (p.endsWith(".webp")) return "image/webp"; return "application/octet-stream";
    }

    class Client extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl(); if (u == null || !HOST.equals(u.getHost())) return null;
            String p = u.getPath(); if (p == null || p.length() < 2) p = "/index.html"; p = p.substring(1); Map<String, String> h = new HashMap<String, String>(); h.put("Cache-Control", "no-store");
            try { InputStream in = getAssets().open("www/" + p); return new WebResourceResponse(mime(p), "utf-8", 200, "OK", h, in); }
            catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream(new byte[0])); }
        }
        @Override @SuppressWarnings("deprecation") public boolean shouldOverrideUrlLoading(WebView v, String url) {
            Uri u = Uri.parse(url); if (HOST.equals(u.getHost())) return false;
            if ("https".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { }
            return true;
        }
        // the picture part ran out of memory: films are saved, so the page simply starts again
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { if (v == web) { root.removeAllViews(); v.destroy(); if (!isFinishing()) show(); } return true; }
    }

    class Chrome extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (picking != null) picking.onReceiveValue(null); picking = cb; String type = "*/*"; String[] a = p.getAcceptTypes(); if (a != null && a.length == 1 && a[0] != null && a[0].endsWith("/*")) type = a[0];
            Intent i = new Intent(Intent.ACTION_GET_CONTENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType(type);
            try { startActivityForResult(Intent.createChooser(i, null), 7); } catch (ActivityNotFoundException e) { picking = null; return false; }
            return true;
        }
    }

    @Override protected void onActivityResult(int q, int res, Intent d) {
        super.onActivityResult(q, res, d);
        if (q == 7 && picking != null) { Uri u = res == RESULT_OK && d != null ? d.getData() : null; picking.onReceiveValue(u == null ? null : new Uri[]{u}); picking = null; }
    }

    void toast(final String s) { runOnUiThread(new Runnable() { public void run() { android.widget.Toast.makeText(MainActivity.this, s, android.widget.Toast.LENGTH_LONG).show(); } }); }

    /** What the page may ask the phone for. */
    class Bridge {
        // "" = go on, "ask" = the person was asked for permission, anything else = a fault
        @JavascriptInterface public String begin(String name, String type) {
            cancel();
            try {
                boolean video = type.startsWith("video/");
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues c = new ContentValues(); c.put("_display_name", name); c.put("mime_type", type); c.put("relative_path", (video ? "Movies" : "Download") + "/3D Studio"); c.put("is_pending", 1);
                    saving = getContentResolver().insert(video ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI : Uri.parse("content://media/external/downloads"), c); if (saving == null) return "no place"; out = getContentResolver().openOutputStream(saving);
                } else {
                    if (checkSelfPermission("android.permission.WRITE_EXTERNAL_STORAGE") != PackageManager.PERMISSION_GRANTED) { runOnUiThread(new Runnable() { public void run() { requestPermissions(new String[]{"android.permission.WRITE_EXTERNAL_STORAGE"}, 8); } }); return "ask"; }
                    File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_MOVIES), "3D Studio"); dir.mkdirs(); int dot = name.lastIndexOf('.'); String a = dot < 0 ? name : name.substring(0, dot), z = dot < 0 ? "" : name.substring(dot); File f = new File(dir, name); for (int i = 2; f.exists(); i++) f = new File(dir, a + "-" + i + z); savingFile = f; out = new FileOutputStream(f);
                }
                return out == null ? "no place" : "";
            } catch (Exception e) { cancel(); return String.valueOf(e.getMessage()); }
        }
        @JavascriptInterface public boolean chunk(String s) { try { out.write(Base64.decode(s, Base64.DEFAULT)); return true; } catch (Exception e) { return false; } }
        @JavascriptInterface public boolean end() {
            try {
                out.close(); out = null;
                if (saving != null) { ContentValues c = new ContentValues(); c.put("is_pending", 0); getContentResolver().update(saving, c, null, null); last = saving; saving = null; }
                else if (savingFile != null) { last = null; final Object lock = new Object(); synchronized (lock) { MediaScannerConnection.scanFile(MainActivity.this, new String[]{savingFile.getPath()}, null, new MediaScannerConnection.OnScanCompletedListener() { public void onScanCompleted(String p, Uri u) { synchronized (lock) { last = u; lock.notifyAll(); } } }); lock.wait(4000); } savingFile = null; }
                return true;
            } catch (Exception e) { cancel(); return false; }
        }
        @JavascriptInterface public void render(final boolean on, final String text) { final boolean was = rendering; rendering = on; runOnUiThread(new Runnable() { public void run() { if (on || was) keep(on, text); } }); }
        @JavascriptInterface public void autoRender(boolean on) { auto = on; }
        @JavascriptInterface public void ready(final String text) { RenderService.done(MainActivity.this, text); }
        @JavascriptInterface public void askNotify() { if (android.os.Build.VERSION.SDK_INT >= 33) runOnUiThread(new Runnable() { public void run() { try { requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 77); } catch (Exception e) { } } }); }
        @JavascriptInterface public void cancel() {
            try { if (out != null) out.close(); } catch (Exception e) { } out = null;
            try { if (saving != null) getContentResolver().delete(saving, null, null); } catch (Exception e) { } saving = null;
            if (savingFile != null) savingFile.delete(); savingFile = null;
        }
        @JavascriptInterface public void share(final String type) {
            final Uri u = last; if (u == null) return;
            runOnUiThread(new Runnable() { public void run() { Intent i = new Intent(Intent.ACTION_SEND); i.setType(type); i.putExtra(Intent.EXTRA_STREAM, u); i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.setClipData(android.content.ClipData.newRawUri("", u)); try { startActivity(Intent.createChooser(i, null)); } catch (ActivityNotFoundException e) { } } });
        }
        @JavascriptInterface public void turn(final String how) { runOnUiThread(new Runnable() { public void run() { setRequestedOrientation("land".equals(how) ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_PORTRAIT); } }); }
        @JavascriptInterface public void speak(final String text, final String lang, final float pitch, final float rate) { runOnUiThread(new Runnable() { public void run() { say(text, lang, pitch, rate); } }); }
        // what the person has copied, for the page where codes and stories are pasted
        @JavascriptInterface public String paste() { final String[] r = {""}; final Object lock = new Object(); runOnUiThread(new Runnable() { public void run() { try { android.content.ClipboardManager c = (android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE); if (c != null && c.hasPrimaryClip() && c.getPrimaryClip().getItemCount() > 0) r[0] = String.valueOf(c.getPrimaryClip().getItemAt(0).coerceToText(MainActivity.this)); } catch (Exception e) { } synchronized (lock) { lock.notify(); } } }); synchronized (lock) { try { lock.wait(1500); } catch (InterruptedException e) { } } return r[0]; }
        @JavascriptInterface public boolean copy(final String t) { runOnUiThread(new Runnable() { public void run() { try { ((android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(android.content.ClipData.newPlainText("3D", t)); } catch (Exception e) { } } }); return true; }
        // the line as a sound for the film: VOICED(id, wav in base64) or VOICED(id, null)
        @JavascriptInterface public void voice(final String id, final String text, final String lang, final float pitch, final float rate) { runOnUiThread(new Runnable() { public void run() { record(new String[]{id, text, lang, "" + pitch, "" + rate}); } }); }
        @JavascriptInterface public void hush() { runOnUiThread(new Runnable() { public void run() { waiting = null; try { if (tts != null) tts.stop(); } catch (Exception e) { } } }); }
    }

    void say(final String text, final String lang, final float pitch, final float rate) {
        try {
            if (tts == null) { waiting = new String[]{text, lang, "" + pitch, "" + rate}; tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() { public void onInit(final int st) { runOnUiThread(new Runnable() { public void run() { ttsReady = st == TextToSpeech.SUCCESS; String[] w = waiting; waiting = null; if (ttsReady && w != null) say(w[0], w[1], Float.parseFloat(w[2]), Float.parseFloat(w[3])); } }); } }); return; }
            if (!ttsReady) { waiting = new String[]{text, lang, "" + pitch, "" + rate}; return; }
            tts.setLanguage(lang.startsWith("hi") ? new Locale("hi", "IN") : Locale.US); tts.setPitch(pitch); tts.setSpeechRate(rate); tts.speak(text, TextToSpeech.QUEUE_ADD, null, "s");
        } catch (Exception e) { }
    }

    final java.util.LinkedHashMap<String, File> takes = new java.util.LinkedHashMap<String, File>(); final java.util.ArrayList<String[]> queue = new java.util.ArrayList<String[]>(); TextToSpeech maker; int makerState = 0;
    void record(String[] j) {
        try {
            if (makerState == 0) {
                makerState = 1; queue.add(j);
                maker = new TextToSpeech(this, new TextToSpeech.OnInitListener() { public void onInit(final int st) { runOnUiThread(new Runnable() { public void run() {
                    makerState = st == TextToSpeech.SUCCESS ? 2 : 3; if (makerState == 2) maker.setOnUtteranceProgressListener(new android.speech.tts.UtteranceProgressListener() { public void onStart(String u) { } public void onDone(String u) { voiced(u, true); } @SuppressWarnings("deprecation") public void onError(String u) { voiced(u, false); } });
                    java.util.ArrayList<String[]> all = new java.util.ArrayList<String[]>(queue); queue.clear(); for (String[] q : all) record(q);
                } }); } });
                return;
            }
            if (makerState == 1) { queue.add(j); return; }
            if (makerState == 3) { voiced(j[0], false); return; }
            maker.setLanguage(j[2].startsWith("hi") ? new Locale("hi", "IN") : Locale.US); maker.setPitch(Float.parseFloat(j[3])); maker.setSpeechRate(Float.parseFloat(j[4]));
            File f = File.createTempFile("say", ".wav", getCacheDir()); synchronized (takes) { takes.put(j[0], f); }
            if (maker.synthesizeToFile(j[1], new Bundle(), f, j[0]) != TextToSpeech.SUCCESS) voiced(j[0], false);
        } catch (Exception e) { voiced(j[0], false); }
    }
    void voiced(final String id, boolean ok) {
        File f; synchronized (takes) { f = takes.remove(id); } String b = null;
        if (f != null) { if (ok && f.length() > 100 && f.length() < 12000000) try { byte[] d = new byte[(int) f.length()]; InputStream in = new java.io.FileInputStream(f); int n = 0, k; while (n < d.length && (k = in.read(d, n, d.length - n)) > 0) n += k; in.close(); b = Base64.encodeToString(d, Base64.NO_WRAP); } catch (IOException e) { } f.delete(); }
        final String js = "window.VOICED&&VOICED('" + id.replaceAll("[^A-Za-z0-9_-]", "") + "'," + (b == null ? "null" : "'" + b + "'") + ")"; runOnUiThread(new Runnable() { public void run() { if (web != null) web.evaluateJavascript(js, null); } });
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("(function(){try{return !!(window.BACK&&BACK())}catch(e){return false}})()", new ValueCallback<String>() { public void onReceiveValue(String v) { if (!"true".equals(v)) moveTaskToBack(true); } });
    }
    @Override protected void onPause() { super.onPause(); try { if (tts != null) tts.stop(); } catch (Exception e) { } if (web == null) return; if (auto && !rendering) { rendering = true; keep(true, "\u0935\u0940\u0921\u093f\u092f\u094b \u092c\u0928 \u0930\u0939\u093e \u0939\u0948"); web.evaluateJavascript("window.LEAVE&&LEAVE()", null); } if (!rendering) web.onPause(); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); }
    @Override protected void onDestroy() { if (tts != null) tts.shutdown(); if (maker != null) maker.shutdown(); if (web != null) { root.removeAllViews(); web.destroy(); web = null; } super.onDestroy(); }
}
