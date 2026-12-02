package app.qasas.reader;

import android.Manifest;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * The small native surface the web layer cannot provide for itself.
 *
 * POST_NOTIFICATIONS matters more than it looks. Since Android 13 an app that
 * has not asked for it gets no media notification, and the lock-screen
 * play/pause buttons live inside that notification. Asking here is what makes
 * the existing media session visible at all.
 *
 * Now-playing state goes to SharedPreferences because a home-screen widget is
 * a separate process and has no way to reach the WebView.
 */
@CapacitorPlugin(name = "QasasNative")
public class QasasNativePlugin extends Plugin {

    public static final String PREFS = "qasas_widget";
    public static final String KEY_TITLE = "title";
    public static final String KEY_SCENE = "scene";
    public static final String KEY_IMAGE = "image";
    public static final String KEY_CHAPTER = "chapterId";
    public static final String KEY_PLAYING = "playing";

    private static final int REQUEST_NOTIFICATIONS = 4701;
    private static volatile String pendingChapter = null;

    public static void setPendingChapter(String chapterId) {
        pendingChapter = chapterId;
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
     * Resolves at once with the current answer, and asks if the answer is no.
     * The caller must never be made to wait on a dialog: playback should start
     * whether or not the reader allows notifications.
     */
    @PluginMethod
    public void requestNotificationPermission(PluginCall call) {
        JSObject out = new JSObject();
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            // Below 13 the permission does not exist and notifications just work.
            out.put("granted", true);
            call.resolve(out);
            return;
        }
        boolean granted = ContextCompat.checkSelfPermission(
                getContext(),
                Manifest.permission.POST_NOTIFICATIONS
        ) == PackageManager.PERMISSION_GRANTED;
        if (!granted && getActivity() != null) {
            ActivityCompat.requestPermissions(
                    getActivity(),
                    new String[]{ Manifest.permission.POST_NOTIFICATIONS },
                    REQUEST_NOTIFICATIONS
            );
        }
        out.put("granted", granted);
        call.resolve(out);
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
