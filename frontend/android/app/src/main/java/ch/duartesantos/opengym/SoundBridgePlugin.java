package ch.duartesantos.opengym;

import android.app.Activity;
import android.app.AlarmManager;
import android.content.ContentUris;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.media.AudioAttributes;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.provider.Settings;

import androidx.activity.result.ActivityResult;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.HashSet;
import java.util.Set;

@CapacitorPlugin(name = "SoundBridge")
public class SoundBridgePlugin extends Plugin {
    private Ringtone playing;

    @PluginMethod
    public void list(PluginCall call) {
        Context ctx = getContext();
        JSArray sounds = new JSArray();
        if (ctx != null) {
            Uri base = MediaStore.Audio.Media.INTERNAL_CONTENT_URI;
            Set<String> seen = new HashSet<>();
            try (Cursor c = ctx.getContentResolver().query(
                    base,
                    new String[] { MediaStore.Audio.Media._ID, MediaStore.Audio.Media.TITLE },
                    MediaStore.Audio.Media.IS_NOTIFICATION + " != 0",
                    null,
                    MediaStore.Audio.Media.TITLE + " COLLATE NOCASE"
            )) {
                if (c != null) {
                    while (c.moveToNext()) {
                        String title = c.getString(1);
                        if (title == null || !seen.add(title)) continue;
                        Uri uri = ContentUris.withAppendedId(base, c.getLong(0));
                        JSObject item = new JSObject();
                        item.put("title", title);
                        item.put("uri", uri.toString());
                        sounds.put(item);
                    }
                }
            } catch (Exception ignored) {
            }
        }
        JSObject res = new JSObject();
        res.put("sounds", sounds);
        call.resolve(res);
    }

    @PluginMethod
    public void play(PluginCall call) {
        Context ctx = getContext();
        stopInternal();
        if (ctx == null) {
            call.resolve();
            return;
        }
        String raw = call.getString("uri", "");
        Uri target = (raw == null || raw.isEmpty())
                ? RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
                : Uri.parse(raw);
        try {
            Ringtone r = RingtoneManager.getRingtone(ctx, target);
            if (r != null) {
                r.setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build());
                r.play();
                playing = r;
            }
        } catch (Exception ignored) {
        }
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        stopInternal();
        call.resolve();
    }

    @PluginMethod
    public void pickCustomAlarm(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("audio/*");
        startActivityForResult(call, intent, "onCustomAlarmPicked");
    }

    @ActivityCallback
    private void onCustomAlarmPicked(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null || result.getData().getData() == null) {
            call.resolve(new JSObject());
            return;
        }
        Context ctx = getContext();
        Uri src = result.getData().getData();
        String name = queryDisplayName(ctx, src);
        try {
            File out = new File(ctx.getFilesDir(), "biopad_custom_alarm.audio");
            try (InputStream in = ctx.getContentResolver().openInputStream(src);
                 FileOutputStream fos = new FileOutputStream(out)) {
                if (in != null) {
                    byte[] buf = new byte[8192];
                    int n;
                    while ((n = in.read(buf)) > 0) fos.write(buf, 0, n);
                }
            }
            JSObject res = new JSObject();
            res.put("uri", Uri.fromFile(out).toString());
            res.put("name", name != null ? name : "Custom alarm");
            call.resolve(res);
        } catch (Exception e) {
            call.reject("Could not copy audio file", e);
        }
    }

    @PluginMethod
    public void canScheduleExactAlarms(PluginCall call) {
        Context ctx = getContext();
        boolean allowed = true;
        if (ctx != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            allowed = am == null || am.canScheduleExactAlarms();
        }
        JSObject res = new JSObject();
        res.put("allowed", allowed);
        call.resolve(res);
    }

    @PluginMethod
    public void openExactAlarmSettings(PluginCall call) {
        Context ctx = getContext();
        if (ctx != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Intent i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
            i.setData(Uri.parse("package:" + ctx.getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(i);
        }
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        stopInternal();
        super.handleOnDestroy();
    }

    private void stopInternal() {
        if (playing != null) {
            try { playing.stop(); } catch (Exception ignored) {}
            playing = null;
        }
    }

    private String queryDisplayName(Context ctx, Uri uri) {
        try (Cursor c = ctx.getContentResolver().query(uri, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            if (c != null && c.moveToFirst()) return c.getString(0);
        } catch (Exception ignored) {
        }
        return null;
    }
}
