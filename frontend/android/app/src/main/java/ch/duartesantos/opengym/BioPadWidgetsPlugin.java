package ch.duartesantos.opengym;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import android.util.Base64;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.util.Iterator;

@CapacitorPlugin(name = "BioPadWidgets")
public class BioPadWidgetsPlugin extends Plugin {

    @PluginMethod
    public void sync(PluginCall call) {
        Context ctx = getContext();
        if (ctx == null) {
            call.reject("no context");
            return;
        }
        Context app = ctx.getApplicationContext();
        SharedPreferences prefs = app.getSharedPreferences(BioPadWidgetBase.PREFS, Context.MODE_PRIVATE);
        SharedPreferences.Editor ed = prefs.edit();

        ed.putString("schedule", call.getString("schedule", "{}"));
        ed.putString("snapshot", call.getString("snapshot", "{}"));
        ed.putBoolean("glass", Boolean.TRUE.equals(call.getBoolean("glass", false)));
        Double opacityVal = call.getDouble("opacity", 0.92);
        ed.putFloat("opacity", opacityVal != null ? opacityVal.floatValue() : 0.92f);
        ed.putInt("water_ml", call.getInt("waterMl", 0));
        ed.putInt("water_goal_ml", call.getInt("waterGoalMl", 2500));
        ed.putInt("protein_g", call.getInt("proteinG", 0));
        ed.putInt("protein_goal_g", call.getInt("proteinGoalG", 140));
        ed.remove("water_day");
        ed.putString("day", call.getString("day", BioPadWidgetBase.todayStamp()));
        ed.putBoolean("is_fa", !Boolean.FALSE.equals(call.getBoolean("isFa", true)));

        File dir = new File(app.getFilesDir(), "biopad_widgets");
        if (!dir.exists()) dir.mkdirs();

        saveImages(dir, ed, call.getObject("imagesLight"), "light");
        saveImages(dir, ed, call.getObject("imagesDark"), "dark");
        ed.apply();

        BioPadWidgetBase.refreshAll(app);
        call.resolve();
    }

    @PluginMethod
    public void getActiveWidgets(PluginCall call) {
        Context ctx = getContext();
        JSArray active = new JSArray();
        if (ctx != null) {
            AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
            if (mgr != null) {
                String[] ids = new String[] {
                    "fasting", "meals", "today", "week", "stats",
                    "heatmap", "body", "muscles", "water", "protein", "kcal"
                };
                for (String id : ids) {
                    int[] placed = mgr.getAppWidgetIds(new ComponentName(ctx, providerClassFor(id)));
                    if (placed != null && placed.length > 0) {
                        active.put(id);
                    }
                }
            }
        }
        JSObject res = new JSObject();
        res.put("widgets", active);
        call.resolve(res);
    }

    @PluginMethod
    public void canPin(PluginCall call) {
        Context ctx = getContext();
        boolean supported = false;
        if (ctx != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
            supported = mgr != null && mgr.isRequestPinAppWidgetSupported();
        }
        JSObject res = new JSObject();
        res.put("supported", supported);
        call.resolve(res);
    }

    @PluginMethod
    public void pin(PluginCall call) {
        Context ctx = getContext();
        JSObject res = new JSObject();
        if (ctx == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            res.put("requested", false);
            res.put("reason", "unsupported");
            call.resolve(res);
            return;
        }
        String widget = call.getString("widget", "today");
        Class<?> cls = providerClassFor(widget);
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        if (cls == null || mgr == null || !mgr.isRequestPinAppWidgetSupported()) {
            res.put("requested", false);
            res.put("reason", "unsupported");
            call.resolve(res);
            return;
        }
        boolean ok = mgr.requestPinAppWidget(new ComponentName(ctx, cls), null, null);
        res.put("requested", ok);
        call.resolve(res);
    }

    @PluginMethod
    public void consumePending(PluginCall call) {
        Context ctx = getContext();
        JSObject res = new JSObject();
        JSArray entries = new JSArray();
        if (ctx != null) {
            SharedPreferences prefs = ctx.getApplicationContext().getSharedPreferences(BioPadWidgetBase.PREFS, Context.MODE_PRIVATE);
            String raw = prefs.getString(BioPadWidgetBase.PENDING_KEY, "");
            if (raw != null && !raw.isEmpty()) {
                for (String item : raw.split(";")) {
                    String[] parts = item.split(",");
                    if (parts.length == 3) {
                        JSObject obj = new JSObject();
                        obj.put("kind", parts[0]);
                        obj.put("day", parts[1]);
                        try {
                            obj.put("amount", Integer.parseInt(parts[2]));
                        } catch (NumberFormatException ignored) {
                            obj.put("amount", "water".equals(parts[0]) ? 250 : 24);
                        }
                        entries.put(obj);
                    }
                }
                prefs.edit().remove(BioPadWidgetBase.PENDING_KEY).apply();
            }
        }
        res.put("entries", entries);
        call.resolve(res);
    }

    private void saveImages(File dir, SharedPreferences.Editor ed, JSObject map, String suffix) {
        if (map == null) return;
        Iterator<String> keys = map.keys();
        while (keys.hasNext()) {
            String key = keys.next();
            String dataUrl = map.getString(key);
            if (dataUrl == null || dataUrl.isEmpty()) continue;
            int comma = dataUrl.indexOf(',');
            String b64 = comma >= 0 ? dataUrl.substring(comma + 1) : dataUrl;
            try {
                byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
                File out = new File(dir, key + "_" + suffix + ".png");
                try (FileOutputStream fos = new FileOutputStream(out)) {
                    fos.write(bytes);
                }
                ed.putString("img_" + key + "_" + suffix, out.getAbsolutePath());
            } catch (Exception ignored) {
            }
        }
    }

    private Class<?> providerClassFor(String id) {
        if (id == null) return TodayWidgetProvider.class;
        switch (id) {
            case "fasting": return FastingWidgetProvider.class;
            case "meals": return MealsWidgetProvider.class;
            case "today": return TodayWidgetProvider.class;
            case "week": return WeekWidgetProvider.class;
            case "stats": return StatsWidgetProvider.class;
            case "heatmap": return HeatmapWidgetProvider.class;
            case "body": return BodyWidgetProvider.class;
            case "muscles": return MusclesWidgetProvider.class;
            case "water": return WaterWidgetProvider.class;
            case "protein": return ProteinWidgetProvider.class;
            case "kcal": return KcalWidgetProvider.class;
            default: return TodayWidgetProvider.class;
        }
    }
}
