package app.qasas.reader;

import android.Manifest;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.Bridge;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.lang.ref.WeakReference;

/**
 * The small native surface the web layer cannot provide for itself.
 *
 *   1. Asks for POST_NOTIFICATIONS on Android 13+.
 *   2. Drives QasasMediaService (MediaSession + foreground media notification).
 *   3. Stores now-playing state in SharedPreferences and redraws the widget.
 */
@CapacitorPlugin(name = "QasasNative")
public class QasasNativePlugin extends Plugin {

    public static final String PREFS = "qasas_widget";
    public static final String KEY_TITLE = "title";
    public static final String KEY_SCENE = "scene";
    public static final String KEY_IMAGE = "image";
    public static final String KEY_CHAPTER = "chapterId";
    public static final String KEY_PLAYING = "playing";

    public static final int REQUEST_NOTIFICATIONS = 4701;
    private static volatile String pendingChapter = null;
    private static volatile boolean hasPromptedNotifications = false;
    private static volatile WeakReference<Bridge> activeBridge = new WeakReference<>(null);

    @Override
    public void load() {
        activeBridge = new WeakReference<>(getBridge());
    }

    public static void setPendingChapter(String chapterId) {
        pendingChapter = chapterId;
    }

    /** Forwards notification/lock-screen transport controls to the web layer. */
    public static void emitMediaControl(String message, Double positionSeconds) {
        Bridge bridge = activeBridge.get();
        if (bridge == null) return;
        JSObject payload = new JSObject();
        payload.put("message", message);
        if (positionSeconds != null) payload.put("position", positionSeconds);
        String json = payload.toString();
        bridge.executeOnMainThread(() -> bridge.triggerJSEvent("controlsNotification", "document", json));
    }

    @PluginMethod
    public void getLaunchChapter(PluginCall call) {
        JSObject out = new JSObject();
        out.put("chapterId", pendingChapter != null ? pendingChapter : "");
        pendingChapter = null;
        call.resolve(out);
    }

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /**
     * Resolves at once with the current answer, and asks once per session if
     * denied. Playback must never stall on a permission dialog.
     */
    @PluginMethod
    public void requestNotificationPermission(PluginCall call) {
        JSObject out = new JSObject();
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            out.put("granted", true);
            call.resolve(out);
            return;
        }
        boolean granted = ContextCompat.checkSelfPermission(
                getContext(),
                Manifest.permission.POST_NOTIFICATIONS
        ) == PackageManager.PERMISSION_GRANTED;
        if (!granted && !hasPromptedNotifications && getActivity() != null) {
            hasPromptedNotifications = true;
            ActivityCompat.requestPermissions(
                    getActivity(),
                    new String[]{ Manifest.permission.POST_NOTIFICATIONS },
                    REQUEST_NOTIFICATIONS
            );
        }
        out.put("granted", granted);
        call.resolve(out);
    }

    /** Updates the MediaSession and foreground playback notification. */
    @PluginMethod
    public void updateMediaSession(PluginCall call) {
        try {
            String title = call.getString("title", "Qasas");
            String artist = call.getString("artist", "");
            String album = call.getString("album", "");
            String cover = call.getString("cover", "");
            double durationSec = call.getDouble("duration", 0.0);
            double elapsedSec = call.getDouble("elapsed", 0.0);
            boolean playing = Boolean.TRUE.equals(call.getBoolean("playing", false));
            QasasMediaService.update(
                    getContext(),
                    title,
                    artist,
                    album,
                    cover,
                    Math.round(durationSec * 1000.0),
                    Math.round(elapsedSec * 1000.0),
                    playing);
            call.resolve();
        } catch (Exception e) {
            call.reject("could not update media session", e);
        }
    }

    /** Clears the MediaSession and dismisses the playback notification. */
    @PluginMethod
    public void clearMediaSession(PluginCall call) {
        try {
            QasasMediaService.stop(getContext());
            call.resolve();
        } catch (Exception e) {
            call.reject("could not clear media session", e);
        }
    }

    /** Stores the current scene and tells any home-screen widget to redraw. */
    @PluginMethod
    public void setNowPlaying(PluginCall call) {
        try {
            prefs().edit()
                    .putString(KEY_TITLE, call.getString("title", "Qasas"))
                    .putString(KEY_SCENE, call.getString("scene", ""))
                    .putString(KEY_IMAGE, call.getString("image", ""))
                    .putString(KEY_CHAPTER, call.getString("chapterId", ""))
                    .putBoolean(KEY_PLAYING, Boolean.TRUE.equals(call.getBoolean("playing", false)))
                    // commit(), not apply(): apply() writes on a background
                    // thread, so the refresh() below could read the previous
                    // scene and redraw the widget with stale content.
                    .commit();
            NowPlayingWidget.refresh(getContext());
            call.resolve();
        } catch (Exception e) {
            call.reject("could not store now-playing state", e);
        }
    }

    /** Clears the stored scene and returns the widget to its idle artwork. */
    @PluginMethod
    public void clearNowPlaying(PluginCall call) {
        try {
            prefs().edit().clear().commit();
            NowPlayingWidget.refresh(getContext());
            call.resolve();
        } catch (Exception e) {
            call.reject("could not clear now-playing state", e);
        }
    }
}
