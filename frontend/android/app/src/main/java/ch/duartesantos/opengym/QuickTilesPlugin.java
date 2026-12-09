package ch.duartesantos.opengym;

import android.app.Activity;
import android.app.StatusBarManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.service.quicksettings.TileService;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "QuickTiles")
public class QuickTilesPlugin extends Plugin {
    public static final String PREFS = "biopad_qs_tiles";

    @PluginMethod
    public void update(PluginCall call) {
        Context ctx = getContext();
        if (ctx == null) {
            call.resolve();
            return;
        }
        SharedPreferences prefs = ctx.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        prefs.edit()
                .putString("todayLabel", call.getString("todayLabel", "تمرین امروز"))
                .putString("today", call.getString("today", ""))
                .putString("passLabel", call.getString("passLabel", "کارت باشگاه"))
                .putString("pass", call.getString("pass", ""))
                .apply();
        refreshTiles(ctx.getApplicationContext());
        call.resolve();
    }

    @PluginMethod
    public void canAdd(PluginCall call) {
        JSObject res = new JSObject();
        res.put("supported", Build.VERSION.SDK_INT >= 33);
        call.resolve(res);
    }

    @PluginMethod
    public void add(PluginCall call) {
        Activity activity = getActivity();
        JSObject res = new JSObject();
        if (activity == null || Build.VERSION.SDK_INT < 33) {
            res.put("status", "unsupported");
            call.resolve(res);
            return;
        }
        String tile = call.getString("tile", "today");
        boolean isPass = "pass".equals(tile);
        Class<?> service = isPass ? GymPassTileService.class : TodayTileService.class;
        String label = text(activity, isPass ? "passLabel" : "todayLabel", isPass ? "کارت باشگاه" : "تمرین امروز");
        Icon icon = Icon.createWithResource(activity, isPass ? R.drawable.ic_qs_pass : R.drawable.ic_qs_today);
        StatusBarManager sbm = activity.getSystemService(StatusBarManager.class);
        if (sbm == null) {
            res.put("status", "unsupported");
            call.resolve(res);
            return;
        }
        try {
            sbm.requestAddTileService(
                    new ComponentName(activity, service),
                    label,
                    icon,
                    activity.getMainExecutor(),
                    code -> {
                        JSObject out = new JSObject();
                        if (code == StatusBarManager.TILE_ADD_REQUEST_RESULT_TILE_ADDED) {
                            out.put("status", "added");
                        } else if (code == StatusBarManager.TILE_ADD_REQUEST_RESULT_TILE_ALREADY_ADDED) {
                            out.put("status", "already");
                        } else {
                            out.put("status", "declined");
                        }
                        call.resolve(out);
                    }
            );
        } catch (Exception e) {
            res.put("status", "unsupported");
            call.resolve(res);
        }
    }

    public static String text(Context ctx, String key, String fallback) {
        SharedPreferences prefs = ctx.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String v = prefs.getString(key, "");
        return (v == null || v.isEmpty()) ? fallback : v;
    }

    private static void refreshTiles(Context ctx) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.N) return;
        try {
            TileService.requestListeningState(ctx, new ComponentName(ctx, TodayTileService.class));
            TileService.requestListeningState(ctx, new ComponentName(ctx, GymPassTileService.class));
        } catch (Exception ignored) {
        }
    }
}
