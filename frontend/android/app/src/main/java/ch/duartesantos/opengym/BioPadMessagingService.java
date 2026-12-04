package ch.duartesantos.opengym;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.Map;
import org.json.JSONObject;

public class BioPadMessagingService extends FirebaseMessagingService {
    private static final String[] CHANNELS = {"service", "announcements", "offers", "return", "test", "medication"};
    private static final String[] FA = {"مربی و عضویت", "اطلاعیه‌های مهم", "پیشنهادهای ویژه", "یادآوری بازگشت", "آزمایش اعلان"};
    private static final String[] EN = {"Coaching and membership", "Important notices", "Special offers", "Return reminders", "Notification test", "Medication reminders"};

    static void clear(Context context) {
        NotificationManagerCompat manager = NotificationManagerCompat.from(context);
        for (String category : CHANNELS) manager.cancel("biopad/" + category, 1);
    }

    private boolean quiet(JSONObject prefs) {
        if (!prefs.optBoolean("quiet", true)) return false;
        String from = prefs.optString("from", "22:00");
        String to = prefs.optString("to", "07:00");
        String now = new SimpleDateFormat("HH:mm", Locale.ROOT).format(new Date());
        boolean afterStart = now.compareTo(from) >= 0;
        boolean beforeEnd = now.compareTo(to) < 0;
        return from.compareTo(to) < 0 ? afterStart && beforeEnd : !from.equals(to) && (afterStart || beforeEnd);
    }

    @Override
    public void onMessageReceived(RemoteMessage message) {
        Map<String, String> data = message.getData();
        SharedPreferences store = BioPadPushPlugin.prefs(this);
        String account = store.getString("account", "");
        if (account.isEmpty() || !account.equals(data.get("account"))) return;
        String category = data.get("category");
        int index = java.util.Arrays.asList(CHANNELS).indexOf(category);
        if (index < 0) return;
        JSONObject options;
        try { options = new JSONObject(store.getString("options", "{}")); }
        catch (org.json.JSONException e) { return; }
        if (!"test".equals(category) &&
            (!options.optBoolean(category, false) || (!"medication".equals(category) && quiet(options)))) return;
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return;
        NotificationManagerCompat manager = NotificationManagerCompat.from(this);
        if (!manager.areNotificationsEnabled()) return;

        String channelId = "biopad_" + category;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager system = getSystemService(NotificationManager.class);
            String name = options.optBoolean("fa")
                ? ("medication".equals(category) ? "یادآوری دارو" : FA[index]) : EN[index];
            boolean low = "offers".equals(category) || "return".equals(category);
            system.createNotificationChannel(new NotificationChannel(channelId, name,
                low ? NotificationManager.IMPORTANCE_LOW : NotificationManager.IMPORTANCE_DEFAULT));
            if (system.getNotificationChannel(channelId).getImportance() == NotificationManager.IMPORTANCE_NONE) return;
        }
        Intent open = new Intent(this, MainActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP)
            .putExtra(BioPadPushPlugin.TAG, data.get("tag"))
            .putExtra(BioPadPushPlugin.ACCOUNT, account)
            .putExtra(BioPadPushPlugin.ROUTE, data.get("route"));
        PendingIntent tap = PendingIntent.getActivity(this, index, open,
            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        manager.notify("biopad/" + category, 1, new NotificationCompat.Builder(this, channelId)
            .setSmallIcon(R.drawable.ic_stat_dumbbell)
            .setColor(0xff2563eb)
            .setContentTitle(data.get("title"))
            .setContentText(data.get("body"))
            .setStyle(new NotificationCompat.BigTextStyle().bigText(data.get("body")))
            .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
            .setContentIntent(tap)
            .setAutoCancel(true)
            .setOnlyAlertOnce(!"medication".equals(category))
            .build());
        BioPadPushPlugin.receipt(this, account, data.get("tag"), "shown");
    }
}
