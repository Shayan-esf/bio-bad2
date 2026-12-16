package ch.duartesantos.opengym;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.widget.RemoteViews;

import java.io.File;
import java.io.FileOutputStream;
import java.util.Calendar;
import java.util.Locale;

/**
 * Base provider for all 9 BioPad Home Screen Widgets.
 * Handles Light/Dark rendered PNGs, BioPad glass/opacity card background,
 * midnight rollover alarms, and deep-link navigation into MainActivity.
 */
public abstract class BioPadWidgetBase extends AppWidgetProvider {
    public static final String PREFS = "biopad_widgets";
    public static final String OPEN_ROUTE_EXTRA = "biopad_open_route";
    public static final String ACTION_NEW_DAY = "ch.duartesantos.opengym.WIDGET_NEW_DAY";
    public static final String ACTION_ADD_WATER = "ch.duartesantos.opengym.WIDGET_ADD_WATER";
    public static final String ACTION_ADD_PROTEIN = "ch.duartesantos.opengym.WIDGET_ADD_PROTEIN";
    public static final String PENDING_KEY = "pending_nutrition_logs";

    protected abstract String widgetKey();

    protected String targetRoute() {
        return "/home";
    }

    protected int layoutRes() {
        return R.layout.widget_image_card;
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent != null ? intent.getAction() : null;
        if (ACTION_NEW_DAY.equals(action)
                || Intent.ACTION_TIME_CHANGED.equals(action)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(action)) {
            refreshClass(context, getClass());
            return;
        }
        super.onReceive(context, intent);
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager mgr, int[] ids) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        for (int id : ids) {
            RemoteViews rv = new RemoteViews(context.getPackageName(), layoutRes());
            bindCard(rv, prefs);
            bindThemedImage(context, rv, prefs, widgetKey(), targetRoute());
            onBindExtras(context, rv, prefs);
            mgr.updateAppWidget(id, rv);
        }
        scheduleMidnightRollover(context);
    }

    protected void onBindExtras(Context context, RemoteViews rv, SharedPreferences prefs) {
        // Subclasses (Water/Protein) override to attach quick-add button PendingIntents.
    }

    @Override
    public void onDisabled(Context context) {
        super.onDisabled(context);
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(newDayIntent(context));
    }

    public static void refreshClass(Context context, Class<? extends AppWidgetProvider> cls) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, cls));
        if (ids != null && ids.length > 0) {
            Intent intent = new Intent(context, cls);
            intent.setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
            intent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
            context.sendBroadcast(intent);
        }
    }

    public static void refreshAll(Context context) {
        Class<?>[] all = new Class<?>[] {
            FastingWidgetProvider.class,
            MealsWidgetProvider.class,
            TodayWidgetProvider.class,
            WeekWidgetProvider.class,
            StatsWidgetProvider.class,
            HeatmapWidgetProvider.class,
            BodyWidgetProvider.class,
            MusclesWidgetProvider.class,
            WaterWidgetProvider.class,
            ProteinWidgetProvider.class,
            KcalWidgetProvider.class,
        };
        for (Class<?> c : all) {
            @SuppressWarnings("unchecked")
            Class<? extends AppWidgetProvider> provider = (Class<? extends AppWidgetProvider>) c;
            refreshClass(context, provider);
        }
    }

    private static String imageSlot(SharedPreferences prefs, String key, String day) {
        boolean sameDay = day.equals(prefs.getString("day", ""));
        if (sameDay && !"fasting".equals(key)) return key;
        // Quick-add writes today's updated water image into the main slot.
        if ("water".equals(key) && day.equals(prefs.getString("water_day", ""))) return key;
        try {
            org.json.JSONObject schedule = new org.json.JSONObject(prefs.getString("schedule", "{}"));
            if ("fasting".equals(key)) {
                long now = System.currentTimeMillis(), latest = 0;
                java.util.Iterator<String> keys = schedule.keys();
                while (keys.hasNext()) {
                    String name = keys.next();
                    if (!name.startsWith("at_")) continue;
                    long at = Long.parseLong(name.substring(3));
                    if (at <= now && at > latest) latest = at;
                }
                if (latest > 0) return schedule.getJSONObject("at_" + latest).getString(key);
                if (sameDay) return key;
            }
            org.json.JSONObject row = schedule.optJSONObject(day);
            if (row == null) row = schedule.optJSONObject("expired");
            if (row != null) return row.optString(key, key);
        } catch (org.json.JSONException | NumberFormatException ignored) {
            // Older installs only have the main slot.
        }
        return key;
    }

    protected void bindThemedImage(Context context, RemoteViews rv, SharedPreferences prefs, String key, String route) {
        String slot = imageSlot(prefs, key, todayStamp());
        String lightPath = prefs.getString("img_" + slot + "_light", null);
        String darkPath = prefs.getString("img_" + slot + "_dark", null);
        Bitmap light = decodeBitmap(lightPath);
        Bitmap dark = decodeBitmap(darkPath);
        Bitmap shown = light != null ? light : dark;

        if (shown != null) {
            rv.setImageViewBitmap(R.id.widget_image, shown);
            rv.setImageViewBitmap(R.id.widget_image_night, dark != null ? dark : shown);
        } else {
            rv.setImageViewResource(R.id.widget_image, R.drawable.ic_stat_brand);
            rv.setImageViewResource(R.id.widget_image_night, R.drawable.ic_stat_brand);
        }

        PendingIntent open = openAppIntent(context, route, key.hashCode());
        rv.setOnClickPendingIntent(R.id.widget_root, open);
        rv.setOnClickPendingIntent(R.id.widget_image, open);
        rv.setOnClickPendingIntent(R.id.widget_image_night, open);
    }

    protected void bindCard(RemoteViews rv, SharedPreferences prefs) {
        boolean glass = prefs.getBoolean("glass", false);
        float opacity = prefs.getFloat("opacity", 0.92f);
        int alpha = glass ? Math.round(Math.max(0.35f, Math.min(1f, opacity)) * 255f) : 255;

        boolean daily = java.util.Arrays.asList("today", "water", "fasting", "kcal", "meals").contains(widgetKey());
        rv.setViewVisibility(R.id.widget_bg, daily ? View.GONE : View.VISIBLE);
        rv.setViewVisibility(R.id.widget_bg_night, daily ? View.GONE : View.VISIBLE);
        rv.setInt(R.id.widget_bg, "setColorFilter", Color.WHITE);
        rv.setInt(R.id.widget_bg, "setImageAlpha", alpha);
        rv.setInt(R.id.widget_bg_night, "setColorFilter", 0xFF141821);
        rv.setInt(R.id.widget_bg_night, "setImageAlpha", alpha);
    }

    public static PendingIntent openAppIntent(Context context, String route, int reqCode) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        intent.putExtra(OPEN_ROUTE_EXTRA, route);
        return PendingIntent.getActivity(
                context,
                reqCode,
                intent,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
        );
    }

    protected static String todayStamp() {
        Calendar c = Calendar.getInstance();
        return String.format(
                Locale.ROOT,
                "%04d-%02d-%02d",
                c.get(Calendar.YEAR),
                c.get(Calendar.MONTH) + 1,
                c.get(Calendar.DAY_OF_MONTH)
        );
    }

    protected static void appendPendingLog(Context context, String kind, int amount) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String existing = prefs.getString(PENDING_KEY, "");
        String entry = kind + "," + todayStamp() + "," + amount;
        String next = (existing == null || existing.isEmpty()) ? entry : (existing + ";" + entry);
        prefs.edit().putString(PENDING_KEY, next).apply();
    }

    protected static void hapticTick(Context context) {
        try {
            Vibrator v = (Vibrator) context.getSystemService(Context.VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) return;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                v.vibrate(VibrationEffect.createOneShot(28, VibrationEffect.DEFAULT_AMPLITUDE));
            } else {
                v.vibrate(28);
            }
        } catch (Exception ignored) {
        }
    }

    protected static void saveInstantVesselBitmaps(Context context, boolean isWater, int val, int goal) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        boolean glass = prefs.getBoolean("glass", false);
        float opacity = prefs.getFloat("opacity", 0.92f);
        boolean isFa = prefs.getBoolean("is_fa", true);
        boolean pixel = false;
        if (isWater) {
            try {
                org.json.JSONObject appearance = new org.json.JSONObject(prefs.getString("snapshot", "{}")).optJSONObject("appearance");
                pixel = appearance != null && "pixel".equals(appearance.optString("style"));
            } catch (org.json.JSONException ignored) {
                // Use the classic renderer for legacy snapshots.
            }
        }
        String key = isWater ? "water" : "protein";
        File dir = new File(context.getFilesDir(), "biopad_widgets");
        if (!dir.exists()) dir.mkdirs();
        SharedPreferences.Editor ed = prefs.edit();
        for (boolean dark : new boolean[] { false, true }) {
            Bitmap bmp = drawVesselBitmap(isWater, dark, isFa, val, Math.max(1, goal), glass, opacity, pixel);
            File out = new File(dir, key + "_" + (dark ? "dark" : "light") + ".png");
            try (FileOutputStream fos = new FileOutputStream(out)) {
                bmp.compress(Bitmap.CompressFormat.PNG, 95, fos);
                ed.putString("img_" + key + "_" + (dark ? "dark" : "light"), out.getAbsolutePath());
            } catch (Exception ignored) {
            } finally {
                bmp.recycle();
            }
        }
        ed.apply();
    }

    private static Bitmap drawVesselBitmap(boolean isWater, boolean dark, boolean isFa, int val, int goal, boolean glass, float opacity, boolean pixel) {
        int w = isWater ? 510 : 340, h = 340;
        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);

        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);

        int alpha = glass ? Math.round(Math.max(0.65f, Math.min(1f, opacity)) * 255f) : 255;
        int cardBg = dark ? Color.argb(alpha, 20, 24, 33) : Color.argb(alpha, 255, 255, 255);
        int subBg = dark ? 0xFF1D2230 : 0xFFF9FAFB;
        int ink = dark ? 0xFFF8FAFC : 0xFF0A090A;
        int sec = dark ? 0xFF94A3B8 : 0xFF6B7280;
        int accent = isWater ? (dark ? 0xFF38BDF8 : 0xFF0EA5E9) : (dark ? 0xFFA78BFA : 0xFF7131F5);
        int glow = isWater ? (dark ? 0x330EA5E9 : 0xFFE0F2FE) : (dark ? 0x337131F5 : 0xFFF3E8FF);
        int badgeBg = isWater ? (dark ? 0xFF082F49 : 0xFFE0F2FE) : (dark ? 0xFF2E1065 : 0xFFF3E8FF);

        RectF card = new RectF(0, 0, w, h);
        if (pixel) {
            ink = Color.WHITE;
            sec = 0xFFE2ECFA;
            int[] colors = dark ? new int[]{0xFF263549,0xFF071021,0xFF141D30}
                                : new int[]{0xFF344E69,0xFF10233D,0xFF263956};
            p.setShader(new android.graphics.LinearGradient(0,0,w,h,colors,null,Shader.TileMode.CLAMP));
            p.setAlpha(alpha);
            c.drawRoundRect(card,50,50,p);
            p.setAlpha(255);
            if (glass) {
                p.setShader(new android.graphics.LinearGradient(0,0,w*.55f,h,
                    new int[]{0x29FFFFFF,0x00FFFFFF,0x0DAECFFF},null,Shader.TileMode.CLAMP));
                c.drawRoundRect(card,50,50,p);
            }
            p.setShader(null);
        } else {
            p.setColor(cardBg);
            c.drawRoundRect(card, 44, 44, p);

            // Atmospheric corner glow
            p.setShader(new RadialGradient(w * 0.85f, h * 0.14f, 220, glow, Color.TRANSPARENT, Shader.TileMode.CLAMP));
            c.drawRoundRect(card, 44, 44, p);
            p.setShader(null);

        }

        if (isWater) {
            float x = isFa ? 100 : 410;
            if (pixel) {
                int fill = Math.round(13 * Math.min(1f, val / (float)goal));
                for (int row=0; row<16; row++) {
                    int inset = row/6;
                    for (int col=inset; col<13-inset; col++) {
                        boolean rim = col==inset || col==12-inset || row==15 || row==0;
                        p.setColor(rim || row>=15-fill ? Color.WHITE : 0x21FFFFFF);
                        float px = x-77+col*12, py = 38+row*12;
                        c.drawRect(px,py,px+10,py+10,p);
                    }
                }
            } else {
                android.graphics.Path bottle = new android.graphics.Path();
                bottle.moveTo(x-58, 44);
                bottle.lineTo(x+58, 44);
                bottle.lineTo(x+40, 218);
                bottle.quadTo(x+38, 234, x+22, 234);
                bottle.lineTo(x-22, 234);
                bottle.quadTo(x-38, 234, x-40, 218);
                bottle.close();
                p.setStyle(Paint.Style.STROKE);
                p.setStrokeWidth(6);
                p.setColor(0xFF72BCFF);
                c.drawPath(bottle, p);
                p.setStyle(Paint.Style.FILL);
                p.setColor(dark ? 0xFF213D64 : 0xFFDBEAFF);
                c.drawPath(bottle, p);
                c.save();
                c.clipPath(bottle);
                float level = 234 - 190 * Math.min(1f, val / (float) goal);
                android.graphics.Path wave = new android.graphics.Path();
                wave.moveTo(x-60, level);
                wave.cubicTo(x-10, level-22, x+9, level+22, x+60, level);
                wave.lineTo(x+60, 245);
                wave.lineTo(x-60, 245);
                p.setShader(new android.graphics.LinearGradient(0, level, 0, 245, 0xFF22CCFF, 0xFF154EF5, Shader.TileMode.CLAMP));
                c.drawPath(wave, p);
                p.setShader(null);
                p.setColor(0x90FFFFFF);
                c.drawRoundRect(x-35, 91, x-26, 206, 5, 5, p);
                for (int i=0; i<5; i++) c.drawRect(x+18, 100+i*26, x+38, 104+i*26, p);
                c.restore();
            }
            float edge = isFa ? 478 : 32;
            p.setTextAlign(isFa ? Paint.Align.RIGHT : Paint.Align.LEFT);
            p.setTypeface(Typeface.DEFAULT_BOLD);
            p.setColor(ink);
            p.setTextSize(25);
            c.drawText(isFa ? "آب امروز" : "Hydration", edge, 59, p);
            p.setTextSize(46);
            p.setColor(pixel ? Color.WHITE : dark ? 0xFF70CCFF : 0xFF1059DF);
            String litres = String.format(Locale.US, "%.2f", val / 1000f);
            c.drawText(isFa ? toPersianDigits(litres.replace('.', '٫')) : litres, edge, 125, p);
            p.setTextSize(21);
            p.setColor(sec);
            String target = String.format(Locale.US, "%.2f", goal / 1000f);
            c.drawText(isFa ? "از " + toPersianDigits(target.replace('.', '٫')) + " لیتر" : "of " + target + " L", edge, 166, p);
            int left = (goal - val + 249) / 250;
            c.drawText(left <= 0 ? (isFa ? "هدف تکمیل شد" : "Goal met") :
                (isFa ? toPersianDigits(String.valueOf(left)) + " لیوان مانده" : left + " to go"), edge, 216, p);
            int primary = pixel ? Color.WHITE : dark ? 0xFF70CCFF : 0xFF1059DF;
            int contrast = pixel ? 0xFF172B45 : dark ? 0xFF082457 : Color.WHITE;
            int track = pixel ? 0x30FFFFFF : dark ? 0xFF213D64 : 0xFFDBEAFF;
            p.setColor(track);
            c.drawRoundRect(20, 250, 220, 323, 30, 30, p);
            p.setColor(primary);
            c.drawRoundRect(230, 250, 490, 323, 30, 30, p);
            p.setTextAlign(Paint.Align.CENTER);
            c.drawText(isFa ? "بطری" : "Bottle", 100, 280, p);
            c.drawText(isFa ? "۵۰۰" : "500 ml", 100, 307, p);
            c.drawRoundRect(164,264,180,272,3,3,p);
            c.drawRect(167,271,177,280,p);
            c.drawRoundRect(159,277,185,309,8,8,p);
            p.setColor(track);
            c.drawRect(159,288,185,298,p);
            p.setColor(contrast);
            c.drawText(isFa ? "لیوان" : "Glass", 340, 280, p);
            c.drawText(isFa ? "۲۵۰" : "250 ml", 340, 307, p);
            c.drawPath(androidx.core.graphics.PathParser.createPathFromPathData("M420 268 H452 L448 305 H424 Z"), p);
            p.setColor(primary);
            c.drawRect(428,284,444,300,p);
            return bmp;
        }

        // Header title & percentage badge
        int pct = Math.min(100, Math.round((val * 100f) / Math.max(1, goal)));
        p.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        p.setColor(ink);
        p.setTextSize(24f);
        p.setTextAlign(isFa ? Paint.Align.RIGHT : Paint.Align.LEFT);
        String title = isWater ? (isFa ? "آب روزانه" : "Water") : (isFa ? "پروتئین" : "Protein");
        c.drawText(title, isFa ? w - 30 : 30, 52, p);

        String pctStr = (isFa ? toPersianDigits(String.valueOf(pct)) + "٪" : pct + "%");
        p.setTextSize(18f);
        float bw = p.measureText(pctStr) + 26f;
        float bx = isFa ? 28f : (w - 28f - bw);
        p.setColor(badgeBg);
        c.drawRoundRect(new RectF(bx, 28, bx + bw, 60), 16, 16, p);
        p.setColor(accent);
        p.setTextAlign(Paint.Align.CENTER);
        c.drawText(pctStr, bx + bw / 2f, 50, p);

        // Liquid fill container
        RectF box = new RectF(32, 86, w - 32, 174);
        p.setColor(subBg);
        c.drawRoundRect(box, 24, 24, p);
        c.save();
        android.graphics.Path clip = new android.graphics.Path();
        clip.addRoundRect(box, 24, 24, android.graphics.Path.Direction.CW);
        c.clipPath(clip);
        float fillH = Math.max(8f, box.height() * Math.min(1f, val / (float) Math.max(1, goal)));
        p.setColor(Color.argb(dark ? 90 : 56, Color.red(accent), Color.green(accent), Color.blue(accent)));
        c.drawRect(box.left, box.bottom - fillH, box.right, box.bottom, p);
        c.restore();

        // Main numeric value & goal
        String mainNum = isWater
                ? String.format(Locale.US, "%.1f", val / 1000f)
                : String.valueOf(val);
        if (isFa) mainNum = toPersianDigits(mainNum.replace('.', '٫'));
        String unit = isWater
                ? (isFa ? "از " + toPersianDigits(String.format(Locale.US, "%.1f", goal / 1000f).replace('.', '٫')) + " لیتر" : "/ " + String.format(Locale.US, "%.1f L", goal / 1000f))
                : (isFa ? "از " + toPersianDigits(String.valueOf(goal)) + " گرم" : "/ " + goal + " g");

        p.setColor(ink);
        p.setTextSize(42f);
        p.setTextAlign(Paint.Align.CENTER);
        c.drawText(mainNum, w / 2f, 134, p);
        p.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.NORMAL));
        p.setColor(sec);
        p.setTextSize(17f);
        c.drawText(unit, w / 2f, 162, p);

        // Bottom quick-add pill
        p.setColor(accent);
        c.drawRoundRect(new RectF(32, h - 58, w - 32, h - 20), 19, 19, p);
        p.setColor(Color.WHITE);
        p.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        p.setTextSize(18f);
        String pill = isWater ? (isFa ? "+ ۲۵۰ میلی‌لیتر" : "+ 250 ml") : (isFa ? "+ ۲۴ گرم" : "+ 24 g");
        c.drawText(pill, w / 2f, h - 33, p);

        return bmp;
    }

    private static String toPersianDigits(String s) {
        if (s == null) return "";
        StringBuilder sb = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch >= '0' && ch <= '9') sb.append((char) ('۰' + (ch - '0')));
            else sb.append(ch);
        }
        return sb.toString();
    }

    private Bitmap decodeBitmap(String path) {
        if (path == null || path.isEmpty()) return null;
        File f = new File(path);
        if (!f.exists()) return null;
        return BitmapFactory.decodeFile(path);
    }

    private void scheduleMidnightRollover(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Calendar next = Calendar.getInstance();
        next.add(Calendar.DAY_OF_YEAR, 1);
        next.set(Calendar.HOUR_OF_DAY, 0);
        next.set(Calendar.MINUTE, 0);
        next.set(Calendar.SECOND, 5);
        next.set(Calendar.MILLISECOND, 0);
        am.setAndAllowWhileIdle(AlarmManager.RTC, next.getTimeInMillis(), newDayIntent(context));
    }

    private PendingIntent newDayIntent(Context context) {
        Intent i = new Intent(context, getClass()).setAction(ACTION_NEW_DAY);
        return PendingIntent.getBroadcast(
                context,
                getClass().getName().hashCode(),
                i,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
        );
    }
}
