package ch.duartesantos.opengym;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.firebase.FirebaseApp;
import com.google.firebase.messaging.FirebaseMessaging;

@CapacitorPlugin(name = "BioPadPush")
public class BioPadPushPlugin extends Plugin {
    static final String ROUTE = "biopad.push.route";
    static final String TAG = "biopad.push.tag";

    static void receipt(Context context, String account, String tag, String event) {
        if (tag == null || !tag.matches("announcement-ann_[a-f0-9]{8}")) return;
        SharedPreferences store = prefs(context);
        if (!account.equals(store.getString("account", ""))) return;
        store.edit().putLong("receipt/" + account + "/" + tag + "/" + event, System.currentTimeMillis()).apply();
    }

    @PluginMethod
    public void receipts(PluginCall call) {
        String account = call.getString("account", "");
        String prefix = "receipt/" + account + "/";
        com.getcapacitor.JSArray events = new com.getcapacitor.JSArray();
        SharedPreferences store = prefs(getContext());
        SharedPreferences.Editor cleanup = store.edit();
        for (java.util.Map.Entry<String, ?> entry : store.getAll().entrySet()) {
            if (!entry.getKey().startsWith(prefix) || !(entry.getValue() instanceof Long)) continue;
            if (System.currentTimeMillis() - (Long) entry.getValue() > 30L * 86400000L) {
                cleanup.remove(entry.getKey());
                continue;
            }
            if (events.length() >= 100) continue;
            String[] parts = entry.getKey().substring(prefix.length()).split("/");
            if (parts.length != 2) continue;
            JSObject row = new JSObject();
            row.put("tag", parts[0]);
            row.put("event", parts[1]);
            events.put(row);
        }
        cleanup.apply();
        JSObject result = new JSObject();
        result.put("events", events);
        call.resolve(result);
    }

    @PluginMethod
    public void clearReceipts(PluginCall call) {
        String prefix = "receipt/" + call.getString("account", "") + "/";
        com.getcapacitor.JSArray events = call.getArray("events", new com.getcapacitor.JSArray());
        SharedPreferences.Editor editor = prefs(getContext()).edit();
        for (int i = 0; i < events.length(); i++) {
            org.json.JSONObject entry = events.optJSONObject(i);
            if (entry != null) editor.remove(prefix + entry.optString("tag") + "/" + entry.optString("event"));
        }
        editor.apply();
        call.resolve();
    }

    static final String ACCOUNT = "biopad.push.account";

    static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences("biopad-push", Context.MODE_PRIVATE);
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject result = new JSObject();
        result.put("configured", !FirebaseApp.getApps(getContext()).isEmpty());
        result.put("allowed", NotificationManagerCompat.from(getContext()).areNotificationsEnabled());
        result.put("medicationReminders", true);
        call.resolve(result);
    }

    @PluginMethod
    public void configure(PluginCall call) {
        SharedPreferences store = prefs(getContext());
        String account = call.getString("account", "");
        if (!account.equals(store.getString("account", "")) || account.isEmpty()) {
            BioPadMessagingService.clear(getContext());
        }
        JSObject options = call.getObject("prefs", new JSObject());
        store.edit().putString("account", account).putString("options", options.toString()).apply();
        call.resolve();
    }

    @PluginMethod
    public void token(PluginCall call) {
        if (FirebaseApp.getApps(getContext()).isEmpty()) {
            call.reject("Firebase configuration missing", "push-unconfigured");
            return;
        }
        FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task -> {
            if (!task.isSuccessful()) {
                call.reject("Could not register this device", "push-token");
                return;
            }
            JSObject result = new JSObject();
            result.put("token", task.getResult());
            call.resolve(result);
        });
    }

    @PluginMethod
    public void systemSettings(PluginCall call) {
        Intent settings = Build.VERSION.SDK_INT >= 26
            ? new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName())
            : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName()));
        getActivity().startActivity(settings);
        call.resolve();
    }

    @PluginMethod
    public void takeRoute(PluginCall call) {
        Intent intent = getActivity().getIntent();
        JSObject result = new JSObject();
        if (intent != null && call.getString("account", "").equals(intent.getStringExtra(ACCOUNT))) {
            result.put("route", intent.getStringExtra(ROUTE));
            receipt(getContext(), call.getString("account", ""), intent.getStringExtra(TAG), "opened");
            intent.removeExtra(TAG);
            intent.removeExtra(ROUTE);
            intent.removeExtra(ACCOUNT);
        }
        call.resolve(result);
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        if (intent.hasExtra(ROUTE)) {
            getActivity().setIntent(intent);
            notifyListeners("notificationTap", new JSObject());
        }
    }
}
