package ch.duartesantos.opengym;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.widget.RemoteViews;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;

import org.json.JSONObject;

/**
 * Posts and updates BioPad's ongoing Live Workout notification on Android.
 * Styled with BioPad Ever Health brand colors (#155DFC brand blue, #22C55E active, #F59E0B paused).
 */
public final class LiveWorkoutNotifier {
    public static final int NOTIFICATION_ID = 1042;
    public static final String CHANNEL_ID = "biopad_live_workout";
    public static final String ACTION_LIVE = "ch.duartesantos.opengym.LIVE_ACTION";

    private LiveWorkoutNotifier() {}

    public static void update(Context ctx, JSObject data) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        ensureChannel(nm, !Boolean.FALSE.equals(data.getBoolean("isFa", true)));

        String title = data.getString("title", "BioPad");
        String detail = data.getString("detail", "");
        String next = data.getString("next", "");
        String chip = data.getString("chip", "");
        boolean paused = Boolean.TRUE.equals(data.getBoolean("paused", false));
        boolean resting = Boolean.TRUE.equals(data.getBoolean("resting", false));
        int progress = data.optInt("progress", 0);
        int totalSets = Math.max(1, data.optInt("totalSets", 1));
        int pct = Math.min(100, Math.max(0, Math.round((progress * 100f) / totalSets)));

        int accent = paused ? 0xFFF59E0B : resting ? 0xFF22C55E : 0xFF155DFC;

        RemoteViews small = new RemoteViews(ctx.getPackageName(), R.layout.live_workout_small);
        small.setTextViewText(R.id.live_title, title);
        small.setTextViewText(R.id.live_detail, detail);
        small.setTextViewText(R.id.live_chip, chip);
        small.setProgressBar(R.id.live_progress, 100, pct, false);

        RemoteViews big = new RemoteViews(ctx.getPackageName(), R.layout.live_workout_big);
        big.setTextViewText(R.id.live_title, title);
        big.setTextViewText(R.id.live_detail, detail);
        big.setTextViewText(R.id.live_next, next);
        big.setTextViewText(R.id.live_chip, chip);
        big.setProgressBar(R.id.live_progress, 100, pct, false);

        PendingIntent open = BioPadWidgetBase.openAppIntent(ctx, "/workout", 701);

        Notification.Builder b = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(ctx, CHANNEL_ID)
                : new Notification.Builder(ctx);

        b.setSmallIcon(R.drawable.ic_stat_dumbbell)
                .setColor(accent)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setCategory(Notification.CATEGORY_WORKOUT)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setContentTitle(title)
                .setContentText(detail)
                .setContentIntent(open);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            b.setCustomContentView(small)
                    .setCustomBigContentView(big)
                    .setStyle(new Notification.DecoratedCustomViewStyle());
        }

        JSArray actions = data.optJSONArray("actions") != null
                ? JSArray.from(data.optJSONArray("actions"))
                : null;
        if (actions != null) {
            for (int i = 0; i < actions.length() && i < 3; i++) {
                JSONObject act = actions.optJSONObject(i);
                if (act == null) continue;
                String id = act.optString("id", "");
                String label = act.optString("label", "");
                if (id.isEmpty() || label.isEmpty()) continue;
                PendingIntent pi = PendingIntent.getBroadcast(
                        ctx,
                        800 + i,
                        new Intent(ctx, LiveActionReceiver.class).setAction(ACTION_LIVE + "." + id).putExtra("id", id),
                        PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
                );
                b.addAction(new Notification.Action.Builder(
                        Icon.createWithResource(ctx, R.drawable.ic_stat_dumbbell),
                        label,
                        pi
                ).build());
            }
        }

        nm.notify(NOTIFICATION_ID, b.build());
    }

    public static void stop(Context ctx) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(NOTIFICATION_ID);
    }

    private static void ensureChannel(NotificationManager nm, boolean isFa) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationChannel ch = new NotificationChannel(
                CHANNEL_ID,
                isFa ? "تمرین زندهٔ بیوپاد" : "BioPad Live Workout",
                NotificationManager.IMPORTANCE_LOW
        );
        ch.setShowBadge(false);
        ch.setSound(null, null);
        ch.enableVibration(false);
        ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(ch);
    }
}
