package ch.duartesantos.opengym;

import android.Manifest;
import android.content.Context;
import android.content.SharedPreferences;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.text.SimpleDateFormat;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.Date;
import java.util.Deque;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONObject;

/**
 * Reads Android's hardware step counter and step detector (ACTIVITY_RECOGNITION).
 * Tracks today's steps, 30-day local daily history, 24-hour buckets, and live cadence.
 */
@CapacitorPlugin(name = "PhoneActivity", permissions = {
    @Permission(alias = "activityRecognition", strings = { Manifest.permission.ACTIVITY_RECOGNITION })
})
public class PhoneActivityPlugin extends Plugin {
    private static final String PREFS_NAME = "phone_activity";
    private static final int MAX_HISTORY_DAYS = 30;
    private static final long CADENCE_WINDOW_MS = 15_000L;

    private SensorManager liveManager;
    private SensorEventListener liveCounterListener;
    private SensorEventListener liveDetectorListener;
    private final Deque<Long> recentStepTimes = new ArrayDeque<>();
    private long latestTodaySteps = -1;

    private boolean isActivityPermissionGranted() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return true;
        return getPermissionState("activityRecognition") == PermissionState.GRANTED;
    }

    private String permissionStateName() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return "granted";
        PermissionState state = getPermissionState("activityRecognition");
        return state == null ? "prompt" : state.toString().toLowerCase(Locale.US);
    }

    private SensorManager getSensorManager() {
        Context ctx = getContext();
        return ctx == null ? null : (SensorManager) ctx.getSystemService(Context.SENSOR_SERVICE);
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        SensorManager manager = getSensorManager();
        boolean hasStepCounter = manager != null && manager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER) != null;
        boolean hasStepDetector = manager != null && manager.getDefaultSensor(Sensor.TYPE_STEP_DETECTOR) != null;
        boolean granted = isActivityPermissionGranted();
        JSObject res = new JSObject();
        res.put("supported", hasStepCounter);
        res.put("available", hasStepCounter && granted);
        res.put("hasStepCounter", hasStepCounter);
        res.put("hasStepDetector", hasStepDetector);
        res.put("granted", granted);
        res.put("permissionState", permissionStateName());
        call.resolve(res);
    }

    @PluginMethod
    public void requestPermission(PluginCall call) {
        SensorManager manager = getSensorManager();
        boolean hasStepCounter = manager != null && manager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER) != null;
        if (!hasStepCounter) {
            JSObject res = new JSObject();
            res.put("granted", false);
            res.put("supported", false);
            res.put("permissionState", permissionStateName());
            res.put("reason", "sensor_unavailable");
            call.resolve(res);
            return;
        }
        if (isActivityPermissionGranted()) {
            JSObject res = new JSObject();
            res.put("granted", true);
            res.put("supported", true);
            res.put("permissionState", "granted");
            call.resolve(res);
            return;
        }
        requestPermissionForAlias("activityRecognition", call, "requestPermissionCallback");
    }

    @PermissionCallback
    private void requestPermissionCallback(PluginCall call) {
        if (call == null) return;
        boolean granted = isActivityPermissionGranted();
        JSObject res = new JSObject();
        res.put("granted", granted);
        res.put("supported", true);
        res.put("permissionState", permissionStateName());
        if (!granted) res.put("reason", "permission_denied");
        call.resolve(res);
    }

    @PluginMethod
    public void readTodaySteps(PluginCall call) {
        if (!isActivityPermissionGranted()) {
            requestPermissionForAlias("activityRecognition", call, "activityPermissionResult");
            return;
        }
        readSensor(call);
    }

    @PermissionCallback
    private void activityPermissionResult(PluginCall call) {
        if (call == null) return;
        if (!isActivityPermissionGranted()) {
            call.resolve(result(false, 0, "permission_denied", null, null));
            return;
        }
        readSensor(call);
    }

    @PluginMethod
    public void readHistory(PluginCall call) {
        SensorManager manager = getSensorManager();
        boolean hasStepCounter = manager != null && manager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER) != null;
        SharedPreferences prefs = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String today = todayKey();
        JSObject res = new JSObject();
        res.put("available", hasStepCounter && isActivityPermissionGranted());
        res.put("granted", isActivityPermissionGranted());
        res.put("source", "phone_sensor");
        res.put("history", buildHistoryArray(prefs));
        res.put("hourlySteps", buildHourlyArray(prefs, today));
        call.resolve(res);
    }

    @PluginMethod
    public void startLiveTracking(PluginCall call) {
        SensorManager manager = getSensorManager();
        Sensor counter = manager == null ? null : manager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
        if (counter == null) {
            JSObject res = new JSObject();
            res.put("tracking", false);
            res.put("reason", "sensor_unavailable");
            call.resolve(res);
            return;
        }
        if (!isActivityPermissionGranted()) {
            JSObject res = new JSObject();
            res.put("tracking", false);
            res.put("reason", "permission_denied");
            call.resolve(res);
            return;
        }

        unregisterLiveListeners();
        liveManager = manager;
        recentStepTimes.clear();

        liveCounterListener = new SensorEventListener() {
            @Override
            public void onSensorChanged(SensorEvent event) {
                if (event.values.length == 0) return;
                long totalSinceBoot = Math.max(0, Math.round(event.values[0]));
                StepSnapshot snap = recordStepReading(totalSinceBoot);
                latestTodaySteps = snap.todaySteps;
                emitStepUpdate(snap.todaySteps, computeCadenceSpm());
            }

            @Override
            public void onAccuracyChanged(Sensor ignored, int accuracy) {}
        };
        manager.registerListener(liveCounterListener, counter, SensorManager.SENSOR_DELAY_UI);

        Sensor detector = manager.getDefaultSensor(Sensor.TYPE_STEP_DETECTOR);
        if (detector != null) {
            liveDetectorListener = new SensorEventListener() {
                @Override
                public void onSensorChanged(SensorEvent event) {
                    long now = System.currentTimeMillis();
                    recentStepTimes.addLast(now);
                    pruneOldStepTimes(now);
                    int spm = computeCadenceSpm();
                    if (latestTodaySteps >= 0) {
                        emitStepUpdate(latestTodaySteps, spm);
                    }
                }

                @Override
                public void onAccuracyChanged(Sensor ignored, int accuracy) {}
            };
            manager.registerListener(liveDetectorListener, detector, SensorManager.SENSOR_DELAY_UI);
        }

        JSObject res = new JSObject();
        res.put("tracking", true);
        call.resolve(res);
    }

    @PluginMethod
    public void stopLiveTracking(PluginCall call) {
        unregisterLiveListeners();
        JSObject res = new JSObject();
        res.put("tracking", false);
        call.resolve(res);
    }

    @Override
    protected void handleOnPause() {
        unregisterLiveListeners();
        super.handleOnPause();
    }

    @Override
    protected void handleOnDestroy() {
        unregisterLiveListeners();
        super.handleOnDestroy();
    }

    private void unregisterLiveListeners() {
        if (liveManager != null) {
            if (liveCounterListener != null) liveManager.unregisterListener(liveCounterListener);
            if (liveDetectorListener != null) liveManager.unregisterListener(liveDetectorListener);
        }
        liveCounterListener = null;
        liveDetectorListener = null;
        recentStepTimes.clear();
    }

    private void pruneOldStepTimes(long now) {
        while (!recentStepTimes.isEmpty() && (now - recentStepTimes.peekFirst()) > CADENCE_WINDOW_MS) {
            recentStepTimes.removeFirst();
        }
    }

    private int computeCadenceSpm() {
        long now = System.currentTimeMillis();
        pruneOldStepTimes(now);
        if (recentStepTimes.size() < 2) return 0;
        long spanMs = now - recentStepTimes.peekFirst();
        if (spanMs < 1500) return 0;
        double spm = ((recentStepTimes.size() - 1) * 60_000.0) / spanMs;
        return (int) Math.min(240, Math.max(0, Math.round(spm)));
    }

    private void emitStepUpdate(long steps, int cadenceSpm) {
        JSObject data = new JSObject();
        data.put("steps", steps);
        data.put("cadenceSpm", cadenceSpm);
        data.put("source", "phone_sensor");
        data.put("timestamp", System.currentTimeMillis());
        notifyListeners("stepUpdate", data);
    }

    private void readSensor(PluginCall call) {
        SensorManager manager = getSensorManager();
        Sensor sensor = manager == null ? null : manager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
        if (sensor == null) {
            call.resolve(result(false, 0, "sensor_unavailable", null, null));
            return;
        }
        AtomicBoolean finished = new AtomicBoolean(false);
        SensorEventListener listener = new SensorEventListener() {
            @Override
            public void onSensorChanged(SensorEvent event) {
                if (event.values.length == 0 || !finished.compareAndSet(false, true)) return;
                manager.unregisterListener(this);
                long totalSinceBoot = Math.max(0, Math.round(event.values[0]));
                StepSnapshot snap = recordStepReading(totalSinceBoot);
                latestTodaySteps = snap.todaySteps;
                call.resolve(result(true, snap.todaySteps, "phone_sensor", snap.hourlySteps, snap.history));
            }

            @Override
            public void onAccuracyChanged(Sensor ignored, int accuracy) {}
        };
        if (!manager.registerListener(listener, sensor, SensorManager.SENSOR_DELAY_NORMAL)) {
            call.resolve(result(false, 0, "sensor_unavailable", null, null));
            return;
        }
        getActivity().getWindow().getDecorView().postDelayed(() -> {
            if (!finished.compareAndSet(false, true)) return;
            manager.unregisterListener(listener);
            // Fall back to last recorded value for today if sensor didn't tick within timeout
            SharedPreferences prefs = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            String today = todayKey();
            if (today.equals(prefs.getString("date", "")) && prefs.getLong("last_steps", -1) >= 0) {
                long cached = prefs.getLong("last_steps", 0);
                call.resolve(result(true, cached, "phone_sensor", buildHourlyArray(prefs, today), buildHistoryArray(prefs)));
                return;
            }
            call.resolve(result(false, 0, "sensor_timeout", null, null));
        }, 3000);
    }

    private static final class StepSnapshot {
        final long todaySteps;
        final JSArray hourlySteps;
        final JSArray history;

        StepSnapshot(long todaySteps, JSArray hourlySteps, JSArray history) {
            this.todaySteps = todaySteps;
            this.hourlySteps = hourlySteps;
            this.history = history;
        }
    }

    private synchronized StepSnapshot recordStepReading(long totalSinceBoot) {
        long bootCount = Build.VERSION.SDK_INT >= Build.VERSION_CODES.N
            ? Settings.Global.getInt(getContext().getContentResolver(), Settings.Global.BOOT_COUNT, -1)
            : -1;
        String date = todayKey();
        SharedPreferences prefs = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String savedDate = prefs.getString("date", "");
        long savedBoot = prefs.getLong("boot", Long.MIN_VALUE);
        long baseline = prefs.getLong("baseline", -1);
        long prevSteps = prefs.getLong("last_steps", -1);

        JSONObject historyMap = parseJsonObject(prefs.getString("history_json", "{}"));
        JSONObject hourlyMap = parseJsonObject(prefs.getString("hourly_json", "{}"));
        String hourlyDate = prefs.getString("hourly_date", "");

        if (!date.equals(savedDate)) {
            // Persist the previous day's final step count before rolling over
            if (!savedDate.isEmpty() && prevSteps >= 0) {
                long existing = historyMap.optLong(savedDate, 0);
                try {
                    historyMap.put(savedDate, Math.max(existing, prevSteps));
                } catch (Exception ignored) {}
            }
            baseline = totalSinceBoot;
            prevSteps = 0;
            hourlyMap = new JSONObject();
            hourlyDate = date;
        } else if (savedBoot != bootCount || baseline < 0 || totalSinceBoot < baseline) {
            // Device rebooted mid-day: preserve steps already accumulated today
            long carried = Math.max(0, prevSteps);
            baseline = Math.max(0, totalSinceBoot - carried);
        }

        if (!date.equals(hourlyDate)) {
            hourlyMap = new JSONObject();
            hourlyDate = date;
        }

        long todaySteps = Math.max(0, totalSinceBoot - baseline);
        long delta = prevSteps >= 0 ? Math.max(0, todaySteps - prevSteps) : todaySteps;
        if (delta > 0) {
            int hour = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
            String hourKey = String.valueOf(hour);
            try {
                hourlyMap.put(hourKey, hourlyMap.optLong(hourKey, 0) + delta);
            } catch (Exception ignored) {}
        }

        try {
            historyMap.put(date, todaySteps);
        } catch (Exception ignored) {}
        pruneHistory(historyMap);

        prefs.edit()
            .putString("date", date)
            .putLong("boot", bootCount)
            .putLong("baseline", baseline)
            .putLong("last_steps", todaySteps)
            .putString("hourly_date", hourlyDate)
            .putString("hourly_json", hourlyMap.toString())
            .putString("history_json", historyMap.toString())
            .apply();

        return new StepSnapshot(todaySteps, buildHourlyArrayFromJson(hourlyMap, date), buildHistoryArrayFromJson(historyMap));
    }

    private static String todayKey() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    private static JSONObject parseJsonObject(String raw) {
        try {
            return raw == null || raw.isEmpty() ? new JSONObject() : new JSONObject(raw);
        } catch (Exception ignored) {
            return new JSONObject();
        }
    }

    private static void pruneHistory(JSONObject historyMap) {
        List<String> keys = new ArrayList<>();
        Iterator<String> it = historyMap.keys();
        while (it.hasNext()) keys.add(it.next());
        if (keys.size() <= MAX_HISTORY_DAYS) return;
        Collections.sort(keys);
        int removeCount = keys.size() - MAX_HISTORY_DAYS;
        for (int i = 0; i < removeCount; i++) {
            historyMap.remove(keys.get(i));
        }
    }

    private JSArray buildHistoryArray(SharedPreferences prefs) {
        return buildHistoryArrayFromJson(parseJsonObject(prefs.getString("history_json", "{}")));
    }

    private JSArray buildHistoryArrayFromJson(JSONObject historyMap) {
        List<String> keys = new ArrayList<>();
        Iterator<String> it = historyMap.keys();
        while (it.hasNext()) keys.add(it.next());
        Collections.sort(keys);
        JSArray arr = new JSArray();
        for (String day : keys) {
            JSObject item = new JSObject();
            item.put("date", day);
            item.put("steps", historyMap.optLong(day, 0));
            arr.put(item);
        }
        return arr;
    }

    private JSArray buildHourlyArray(SharedPreferences prefs, String date) {
        String hourlyDate = prefs.getString("hourly_date", "");
        if (!date.equals(hourlyDate)) return new JSArray();
        return buildHourlyArrayFromJson(parseJsonObject(prefs.getString("hourly_json", "{}")), date);
    }

    private JSArray buildHourlyArrayFromJson(JSONObject hourlyMap, String date) {
        JSArray arr = new JSArray();
        Calendar cal = Calendar.getInstance();
        String[] parts = date.split("-");
        if (parts.length == 3) {
            try {
                cal.set(Integer.parseInt(parts[0]), Integer.parseInt(parts[1]) - 1, Integer.parseInt(parts[2]), 0, 0, 0);
                cal.set(Calendar.MILLISECOND, 0);
            } catch (Exception ignored) {}
        }
        long dayStartMs = cal.getTimeInMillis();
        for (int h = 0; h < 24; h++) {
            long steps = hourlyMap.optLong(String.valueOf(h), 0);
            if (steps <= 0) continue;
            JSObject entry = new JSObject();
            entry.put("hour", h);
            entry.put("time", dayStartMs + h * 3_600_000L);
            entry.put("steps", steps);
            arr.put(entry);
        }
        return arr;
    }

    private JSObject result(boolean available, long steps, String source, JSArray hourlySteps, JSArray history) {
        JSObject value = new JSObject();
        value.put("available", available);
        value.put("steps", steps);
        value.put("source", source);
        if (hourlySteps != null) value.put("hourlySteps", hourlySteps);
        if (history != null) value.put("history", history);
        return value;
    }
}
