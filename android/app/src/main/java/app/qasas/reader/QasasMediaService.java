package app.qasas.reader;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.drawable.Icon;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;

import androidx.core.content.ContextCompat;

import java.io.InputStream;

/**
 * Owns the single long-lived MediaSession and foreground media notification.
 *
 * Replaces capacitor-music-controls-plugin on Android, which tore down and
 * unbound its service on every create() call and cancelled its own notification
 * asynchronously on Android 13-16. Keeping one MediaSession and promoting the
 * service with FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK ensures the media player
 * stays visible in the notification shade, Quick Settings, and lock screen.
 */
public class QasasMediaService extends Service {

    private static final String CHANNEL_ID = "qasas_media";
    private static final int NOTIFICATION_ID = 7824;

    private static final String ACTION_SYNC = "app.qasas.reader.media.SYNC";
    private static final String ACTION_PLAY = "app.qasas.reader.media.PLAY";
    private static final String ACTION_PAUSE = "app.qasas.reader.media.PAUSE";
    private static final String ACTION_PREV = "app.qasas.reader.media.PREV";
    private static final String ACTION_NEXT = "app.qasas.reader.media.NEXT";
    private static final String ACTION_DESTROY = "app.qasas.reader.media.DESTROY";
    private static final String EXTRA_FOREGROUND = "extra_foreground";

    private static final Object LOCK = new Object();

    private static final class State {
        boolean active = false;
        String title = "Qasas";
        String artist = "";
        String album = "";
        String cover = "";
        long durationMs = 0L;
        long elapsedMs = 0L;
        boolean playing = false;

        State copy() {
            State s = new State();
            s.active = active;
            s.title = title;
            s.artist = artist;
            s.album = album;
            s.cover = cover;
            s.durationMs = durationMs;
            s.elapsedMs = elapsedMs;
            s.playing = playing;
            return s;
        }
    }

    private static final State current = new State();
    private static volatile QasasMediaService instance = null;

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private MediaSession mediaSession;
    private NotificationManager notificationManager;
    private boolean inForeground = false;
    private String lastMetaKey = "";
    private String cachedCoverName = null;
    private Bitmap cachedCoverBitmap = null;
    private Bitmap fallbackArtwork = null;
    private BroadcastReceiver noisyReceiver;

    /** Called by QasasNativePlugin whenever playback state, scene, or chapter updates. */
    public static void update(
            Context context,
            String title,
            String artist,
            String album,
            String cover,
            long durationMs,
            long elapsedMs,
            boolean playing) {
        synchronized (LOCK) {
            current.active = true;
            current.title = (title != null && !title.isEmpty()) ? title : "Qasas";
            current.artist = artist != null ? artist : "";
            current.album = album != null ? album : "";
            current.cover = cover != null ? cover : "";
            current.durationMs = Math.max(0L, durationMs);
            current.elapsedMs = Math.max(0L, elapsedMs);
            current.playing = playing;
        }
        dispatchSync(context, playing);
    }

    /** Re-posts the active media notification immediately after POST_NOTIFICATIONS is granted. */
    public static void refreshIfActive(Context context) {
        boolean active;
        boolean playing;
        synchronized (LOCK) {
            active = current.active;
            playing = current.playing;
        }
        if (active) dispatchSync(context, playing);
    }

    /** Hides the notification and stops the service when playback is torn down. */
    public static void stop(Context context) {
        synchronized (LOCK) {
            current.active = false;
            current.playing = false;
        }
        QasasMediaService svc = instance;
        if (svc != null) {
            svc.mainHandler.post(svc::shutdown);
        } else {
            try {
                context.stopService(new Intent(context, QasasMediaService.class));
            } catch (Exception ignored) {
                /* no-op */
            }
        }
    }

    private static void dispatchSync(Context context, boolean playing) {
        QasasMediaService svc = instance;
        if (svc != null) {
            svc.mainHandler.post(() -> svc.applyCurrentState(false));
            return;
        }
        Intent intent = new Intent(context, QasasMediaService.class).setAction(ACTION_SYNC);
        if (playing) {
            intent.putExtra(EXTRA_FOREGROUND, true);
            try {
                ContextCompat.startForegroundService(context, intent);
                return;
            } catch (Exception ignored) {
                /* fall through to plain startService */
            }
        }
        intent.putExtra(EXTRA_FOREGROUND, false);
        try {
            context.startService(intent);
        } catch (Exception ignored) {
            /* service cannot start from background when idle */
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onCreate() {
        super.onCreate();
        instance = this;
        notificationManager = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        ensureChannel();

        mediaSession = new MediaSession(this, "QasasMedia");
        mediaSession.setFlags(
                MediaSession.FLAG_HANDLES_MEDIA_BUTTONS | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);
        mediaSession.setCallback(new MediaSession.Callback() {
            @Override
            public void onPlay() {
                QasasNativePlugin.emitMediaControl("music-controls-play", null);
            }

            @Override
            public void onPause() {
                QasasNativePlugin.emitMediaControl("music-controls-pause", null);
            }

            @Override
            public void onSkipToNext() {
                QasasNativePlugin.emitMediaControl("music-controls-next", null);
            }

            @Override
            public void onSkipToPrevious() {
                QasasNativePlugin.emitMediaControl("music-controls-previous", null);
            }

            @Override
            public void onStop() {
                QasasNativePlugin.emitMediaControl("music-controls-pause", null);
            }

            @Override
            public void onSeekTo(long posMs) {
                QasasNativePlugin.emitMediaControl("music-controls-seek-to", posMs / 1000.0);
            }
        }, mainHandler);
        mediaSession.setActive(true);

        noisyReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                if (AudioManager.ACTION_AUDIO_BECOMING_NOISY.equals(intent.getAction())) {
                    QasasNativePlugin.emitMediaControl("music-controls-headset-unplugged", null);
                }
            }
        };
        ContextCompat.registerReceiver(
                this,
                noisyReceiver,
                new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY),
                ContextCompat.RECEIVER_NOT_EXPORTED);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : ACTION_SYNC;
        boolean mustStartForeground = intent != null && intent.getBooleanExtra(EXTRA_FOREGROUND, false);

        if (ACTION_DESTROY.equals(action)) {
            QasasNativePlugin.emitMediaControl("music-controls-destroy", null);
            if (mustStartForeground) {
                State s = snapshot();
                startForegroundCompat(buildNotification(s, loadArtwork(s.cover)));
            }
            shutdown();
            return START_NOT_STICKY;
        }

        if (ACTION_PLAY.equals(action)) {
            QasasNativePlugin.emitMediaControl("music-controls-play", null);
        } else if (ACTION_PAUSE.equals(action)) {
            QasasNativePlugin.emitMediaControl("music-controls-pause", null);
        } else if (ACTION_PREV.equals(action)) {
            QasasNativePlugin.emitMediaControl("music-controls-previous", null);
        } else if (ACTION_NEXT.equals(action)) {
            QasasNativePlugin.emitMediaControl("music-controls-next", null);
        }

        applyCurrentState(mustStartForeground);
        return START_NOT_STICKY;
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        shutdown();
        super.onTaskRemoved(rootIntent);
    }

    @Override
    public void onDestroy() {
        if (instance == this) instance = null;
        if (noisyReceiver != null) {
            try {
                unregisterReceiver(noisyReceiver);
            } catch (Exception ignored) {
                /* already unregistered */
            }
            noisyReceiver = null;
        }
        if (mediaSession != null) {
            mediaSession.setActive(false);
            mediaSession.release();
            mediaSession = null;
        }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private State snapshot() {
        synchronized (LOCK) {
            return current.copy();
        }
    }

    private void applyCurrentState(boolean mustStartForeground) {
        State s = snapshot();
        if (!s.active) {
            if (mustStartForeground) {
                startForegroundCompat(buildNotification(s, loadArtwork(s.cover)));
                shutdown();
            }
            return;
        }

        Bitmap art = loadArtwork(s.cover);
        updateMediaSession(s, art);
        Notification notification = buildNotification(s, art);

        if (s.playing) {
            try {
                startForegroundCompat(notification);
                inForeground = true;
            } catch (Exception ignored) {
                inForeground = false;
                if (canPostNotifications() && notificationManager != null) {
                    notificationManager.notify(NOTIFICATION_ID, notification);
                }
            }
            return;
        }

        if (mustStartForeground) {
            try {
                startForegroundCompat(notification);
            } catch (Exception ignored) {
                /* no-op */
            }
            stopForegroundCompat(false);
            inForeground = false;
        } else if (inForeground) {
            stopForegroundCompat(false);
            inForeground = false;
        }

        if (canPostNotifications() && notificationManager != null) {
            notificationManager.notify(NOTIFICATION_ID, notification);
        }
    }

    private void shutdown() {
        synchronized (LOCK) {
            current.active = false;
            current.playing = false;
        }
        stopForegroundCompat(true);
        inForeground = false;
        if (notificationManager != null) {
            notificationManager.cancel(NOTIFICATION_ID);
        }
        stopSelf();
    }

    private void ensureChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || notificationManager == null) return;
        NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "Audio playback",
                NotificationManager.IMPORTANCE_LOW);
        channel.setDescription("Playback controls for Qasas stories");
        channel.setShowBadge(false);
        channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        notificationManager.createNotificationChannel(channel);
    }

    private boolean canPostNotifications() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return true;
        return ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                == PackageManager.PERMISSION_GRANTED;
    }

    private void startForegroundCompat(Notification notification) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(
                    NOTIFICATION_ID,
                    notification,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
    }

    private void stopForegroundCompat(boolean removeNotification) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(removeNotification ? STOP_FOREGROUND_REMOVE : STOP_FOREGROUND_DETACH);
        } else {
            @SuppressWarnings("deprecation")
            boolean detach = !removeNotification;
            stopForeground(!detach);
        }
    }

    private void updateMediaSession(State s, Bitmap art) {
        if (mediaSession == null) return;

        String metaKey = s.title + "|" + s.artist + "|" + s.album + "|" + s.cover + "|" + s.durationMs;
        if (!metaKey.equals(lastMetaKey)) {
            lastMetaKey = metaKey;
            MediaMetadata.Builder meta = new MediaMetadata.Builder()
                    .putString(MediaMetadata.METADATA_KEY_TITLE, s.title)
                    .putString(MediaMetadata.METADATA_KEY_ARTIST, s.artist.isEmpty() ? s.album : s.artist)
                    .putString(MediaMetadata.METADATA_KEY_ALBUM, s.album)
                    .putLong(MediaMetadata.METADATA_KEY_DURATION, s.durationMs);
            if (art != null) {
                meta.putBitmap(MediaMetadata.METADATA_KEY_ART, art);
                meta.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, art);
            }
            mediaSession.setMetadata(meta.build());
        }

        long actions = PlaybackState.ACTION_PLAY
                | PlaybackState.ACTION_PAUSE
                | PlaybackState.ACTION_PLAY_PAUSE
                | PlaybackState.ACTION_SKIP_TO_PREVIOUS
                | PlaybackState.ACTION_SKIP_TO_NEXT
                | PlaybackState.ACTION_SEEK_TO
                | PlaybackState.ACTION_STOP;
        int state = s.playing ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED;
        PlaybackState playbackState = new PlaybackState.Builder()
                .setActions(actions)
                .setState(state, s.elapsedMs, s.playing ? 1.0f : 0.0f)
                .build();
        mediaSession.setPlaybackState(playbackState);
        if (!mediaSession.isActive()) mediaSession.setActive(true);
    }

    private Notification buildNotification(State s, Bitmap art) {
        Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(this, CHANNEL_ID)
                : new Notification.Builder(this);

        builder.setSmallIcon(R.drawable.ic_stat_qasas)
                .setContentTitle(s.title)
                .setContentText(s.artist.isEmpty() ? s.album : s.artist)
                .setSubText(s.album.isEmpty() ? null : s.album)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setCategory(Notification.CATEGORY_TRANSPORT)
                .setShowWhen(false)
                .setOnlyAlertOnce(true)
                .setOngoing(s.playing)
                .setContentIntent(buildOpenAppIntent())
                .setDeleteIntent(buildServiceIntent(ACTION_DESTROY, 4));

        if (art != null) builder.setLargeIcon(art);

        builder.addAction(new Notification.Action.Builder(
                Icon.createWithResource(this, android.R.drawable.ic_media_previous),
                "Previous",
                buildServiceIntent(ACTION_PREV, 1)).build());

        if (s.playing) {
            builder.addAction(new Notification.Action.Builder(
                    Icon.createWithResource(this, android.R.drawable.ic_media_pause),
                    "Pause",
                    buildServiceIntent(ACTION_PAUSE, 2)).build());
        } else {
            builder.addAction(new Notification.Action.Builder(
                    Icon.createWithResource(this, android.R.drawable.ic_media_play),
                    "Play",
                    buildServiceIntent(ACTION_PLAY, 2)).build());
        }

        builder.addAction(new Notification.Action.Builder(
                Icon.createWithResource(this, android.R.drawable.ic_media_next),
                "Next",
                buildServiceIntent(ACTION_NEXT, 3)).build());

        if (mediaSession != null) {
            builder.setStyle(new Notification.MediaStyle()
                    .setMediaSession(mediaSession.getSessionToken())
                    .setShowActionsInCompactView(0, 1, 2));
        }

        return builder.build();
    }

    private PendingIntent buildOpenAppIntent() {
        Intent open = getPackageManager().getLaunchIntentForPackage(getPackageName());
        if (open == null) open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(
                this,
                10,
                open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private PendingIntent buildServiceIntent(String action, int requestCode) {
        Intent intent = new Intent(this, QasasMediaService.class).setAction(action);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !ACTION_DESTROY.equals(action)) {
            intent.putExtra(EXTRA_FOREGROUND, true);
            return PendingIntent.getForegroundService(this, requestCode, intent, flags);
        }
        return PendingIntent.getService(this, requestCode, intent, flags);
    }

    private Bitmap loadArtwork(String cover) {
        String key = cover != null ? cover.trim() : "";
        if (key.equals(cachedCoverName) && cachedCoverBitmap != null && !cachedCoverBitmap.isRecycled()) {
            return cachedCoverBitmap;
        }
        Bitmap decoded = null;
        if (!key.isEmpty()) {
            String assetPath = key.startsWith("/") ? key.substring(1) : key;
            if (!assetPath.startsWith("public/")) assetPath = "public/" + assetPath;
            try (InputStream boundsStream = getAssets().open(assetPath)) {
                BitmapFactory.Options bounds = new BitmapFactory.Options();
                bounds.inJustDecodeBounds = true;
                BitmapFactory.decodeStream(boundsStream, null, bounds);
                if (bounds.outWidth > 0 && bounds.outHeight > 0) {
                    int sample = 1;
                    while (bounds.outWidth / (sample * 2) >= 256) sample *= 2;
                    try (InputStream dataStream = getAssets().open(assetPath)) {
                        BitmapFactory.Options opts = new BitmapFactory.Options();
                        opts.inSampleSize = sample;
                        opts.inPreferredConfig = Bitmap.Config.RGB_565;
                        decoded = BitmapFactory.decodeStream(dataStream, null, opts);
                    }
                }
            } catch (Exception ignored) {
                decoded = null;
            }
        }
        if (decoded != null) {
            cachedCoverName = key;
            cachedCoverBitmap = decoded;
            return decoded;
        }
        if (fallbackArtwork == null || fallbackArtwork.isRecycled()) {
            fallbackArtwork = BitmapFactory.decodeResource(getResources(), R.drawable.widget_idle_art);
        }
        return fallbackArtwork;
    }
}
