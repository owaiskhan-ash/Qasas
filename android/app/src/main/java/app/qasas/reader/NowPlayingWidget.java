package app.qasas.reader;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Bundle;
import android.widget.RemoteViews;

import java.io.InputStream;

/**
 * The 2x1 home-screen widget: the current scene's artwork, the story it belongs
 * to, and the line being read. Tapping opens the app on that scene.
 *
 * All state comes from SharedPreferences written by QasasNativePlugin, because
 * a widget has no access to the WebView. If nothing has been played yet, or a
 * story has just been opened for the first time, it falls back to the app icon
 * bitmap and a short prompt rather than showing an empty frame.
 */
public class NowPlayingWidget extends AppWidgetProvider {

    /** Shown before anything has been played. */
    private static final String IDLE_TITLE = "Qasas";
    private static final String IDLE_SCENE = "The prophets' stories, told in full";

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) {
            try {
                manager.updateAppWidget(id, build(context));
            } catch (Throwable ignored) {
                try {
                    manager.updateAppWidget(id, buildSafeFallback(context));
                } catch (Throwable ignoredInner) {
                    /* never crash launcher */
                }
            }
        }
    }

    @Override
    public void onAppWidgetOptionsChanged(
            Context context, AppWidgetManager manager, int appWidgetId, Bundle newOptions) {
        try {
            manager.updateAppWidget(appWidgetId, build(context));
        } catch (Throwable ignored) {
            try {
                manager.updateAppWidget(appWidgetId, buildSafeFallback(context));
            } catch (Throwable ignoredInner) {
                /* never crash launcher */
            }
        }
    }

    /** Redraws every widget on the home screen. Called on each scene change. */
    public static void refresh(Context context) {
        try {
            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            if (manager == null) return;
            ComponentName me = new ComponentName(context, NowPlayingWidget.class);
            int[] ids = manager.getAppWidgetIds(me);
            if (ids == null || ids.length == 0) return;
            RemoteViews views = build(context);
            for (int id : ids) manager.updateAppWidget(id, views);
        } catch (Throwable ignored) {
            /* launcher will retry on next update */
        }
    }

    private static RemoteViews buildSafeFallback(Context context) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_now_playing);
        views.setTextViewText(R.id.widget_title, IDLE_TITLE);
        views.setTextViewText(R.id.widget_scene, IDLE_SCENE);
        views.setImageViewResource(R.id.widget_art, R.drawable.widget_idle_art);
        views.setViewVisibility(R.id.widget_dot, android.view.View.GONE);
        views.setOnClickPendingIntent(R.id.widget_root, createOpenIntent(context, ""));
        return views;
    }

    private static RemoteViews build(Context context) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_now_playing);

        SharedPreferences prefs = context.getSharedPreferences(
                QasasNativePlugin.PREFS, Context.MODE_PRIVATE);
        String title = prefs.getString(QasasNativePlugin.KEY_TITLE, "");
        String scene = prefs.getString(QasasNativePlugin.KEY_SCENE, "");
        String image = prefs.getString(QasasNativePlugin.KEY_IMAGE, "");
        String chapterId = prefs.getString(QasasNativePlugin.KEY_CHAPTER, "");
        boolean playing = prefs.getBoolean(QasasNativePlugin.KEY_PLAYING, false);

        boolean idle = title == null || title.isEmpty();
        views.setTextViewText(R.id.widget_title, idle ? IDLE_TITLE : title);
        views.setTextViewText(R.id.widget_scene, idle ? IDLE_SCENE : orEmpty(scene));

        Bitmap art = idle ? null : loadArt(context, image);
        if (art != null) {
            views.setImageViewBitmap(R.id.widget_art, art);
        } else {
            // Concrete PNG bitmap rather than adaptive-icon XML, which many
            // Android launchers reject inside RemoteViews.
            views.setImageViewResource(R.id.widget_art, R.drawable.widget_idle_art);
        }

        // The little now-playing dot only makes sense while playing.
        views.setViewVisibility(R.id.widget_dot, playing ? android.view.View.VISIBLE : android.view.View.GONE);

        // Tapping anywhere opens the app. The chapter is passed through so the
        // player can reopen the right story rather than dropping to the shelf.
        views.setOnClickPendingIntent(R.id.widget_root, createOpenIntent(context, chapterId));

        return views;
    }

    private static PendingIntent createOpenIntent(Context context, String chapterId) {
        Intent open = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (open == null) open = new Intent(context, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (chapterId != null && !chapterId.isEmpty()) open.putExtra("qasas.chapter", chapterId);
        return PendingIntent.getActivity(
                context,
                0,
                open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static String orEmpty(String s) {
        return s == null ? "" : s;
    }

    /**
     * Decodes the scene artwork already bundled in the APK.
     *
     * Sampled down cleanly and decoded as RGB_565 so RemoteViews Binder parcels
     * stay small and never trigger TransactionTooLargeException.
     */
    private static Bitmap loadArt(Context context, String name) {
        if (name == null || name.isEmpty()) return null;
        try (InputStream boundsStream = context.getAssets().open("public/assets/scenes/" + name)) {
            BitmapFactory.Options bounds = new BitmapFactory.Options();
            bounds.inJustDecodeBounds = true;
            BitmapFactory.decodeStream(boundsStream, null, bounds);
            if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return null;

            int sample = 1;
            while (bounds.outWidth / (sample * 2) >= 200) sample *= 2;

            try (InputStream dataStream = context.getAssets().open("public/assets/scenes/" + name)) {
                BitmapFactory.Options opts = new BitmapFactory.Options();
                opts.inSampleSize = sample;
                opts.inPreferredConfig = Bitmap.Config.RGB_565;
                return BitmapFactory.decodeStream(dataStream, null, opts);
            }
        } catch (Exception e) {
            return null;
        }
    }
}
