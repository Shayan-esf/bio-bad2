package ch.duartesantos.opengym;

import android.annotation.SuppressLint;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import androidx.annotation.RequiresApi;
import androidx.activity.result.ActivityResult;
import androidx.activity.result.contract.ActivityResultContract;
import androidx.health.connect.client.HealthConnectClient;
import androidx.health.connect.client.HealthConnectFeatures;
import androidx.health.connect.client.PermissionController;
import androidx.health.connect.client.records.ExerciseSessionRecord;
import androidx.health.connect.client.records.Record;
import androidx.health.connect.client.records.WeightRecord;
import androidx.health.connect.client.records.HeartRateRecord;
import androidx.health.connect.client.records.RestingHeartRateRecord;
import androidx.health.connect.client.records.HeartRateVariabilityRmssdRecord;
import androidx.health.connect.client.records.SleepSessionRecord;
import androidx.health.connect.client.records.StepsRecord;
import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord;
import androidx.health.connect.client.records.NutritionRecord;
import androidx.health.connect.client.records.HydrationRecord;
import androidx.health.connect.client.records.MealType;
import androidx.health.connect.client.records.OxygenSaturationRecord;
import androidx.health.connect.client.records.BloodPressureRecord;
import androidx.health.connect.client.records.SkinTemperatureRecord;
import androidx.health.connect.client.records.BodyTemperatureRecord;
import androidx.health.connect.client.records.BodyFatRecord;
import androidx.health.connect.client.records.BoneMassRecord;
import androidx.health.connect.client.records.LeanBodyMassRecord;
import androidx.health.connect.client.records.Vo2MaxRecord;
import androidx.health.connect.client.records.RespiratoryRateRecord;
import androidx.health.connect.client.records.BloodGlucoseRecord;
import androidx.health.connect.client.records.DistanceRecord;
import androidx.health.connect.client.records.TotalCaloriesBurnedRecord;
import androidx.health.connect.client.records.MenstruationPeriodRecord;
import androidx.health.connect.client.request.ReadRecordsRequest;
import androidx.health.connect.client.request.AggregateRequest;
import androidx.health.connect.client.request.AggregateGroupByDurationRequest;
import androidx.health.connect.client.aggregate.AggregateMetric;
import androidx.health.connect.client.aggregate.AggregationResult;
import androidx.health.connect.client.aggregate.AggregationResultGroupedByDuration;
import androidx.health.connect.client.request.ChangesTokenRequest;
import androidx.health.connect.client.response.ChangesResponse;
import androidx.health.connect.client.response.ReadRecordsResponse;
import androidx.health.connect.client.changes.Change;
import androidx.health.connect.client.changes.UpsertionChange;
import androidx.health.connect.client.changes.DeletionChange;
import androidx.health.connect.client.time.TimeRangeFilter;
import androidx.health.connect.client.records.metadata.Metadata;
import androidx.health.connect.client.units.Mass;
import androidx.health.connect.client.units.Energy;
import androidx.health.connect.client.units.Volume;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.time.Instant;
import java.time.Duration;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import kotlin.coroutines.EmptyCoroutineContext;
import kotlin.jvm.JvmClassMappingKt;
import kotlinx.coroutines.BuildersKt;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Writes finished workouts and weigh-ins to Health Connect (#200), the phone's own store for
 * health data, so other apps can read them. Write-only and off until the user turns it on in
 * Settings: no permission is asked for before that. What to write is worked out in JS
 * (lib/health-connect.js); this side only turns those plain objects into records.
 *
 * Every record carries openGym's own id as its clientRecordId, so writing it again replaces it,
 * and "remove" finds exactly the records openGym wrote. The version is the time of the write:
 * Health Connect keeps a rewritten record only when its version is higher than the stored one.
 *
 * The client's API is Kotlin suspend functions. They are called from a worker thread through
 * runBlocking, which keeps the Android project Java-only.
 *
 * The client library needs Android 8 (API 26) and Health Connect itself Android 9 (API 28); the
 * app supports Android 6, so every entry point checks the version before a Health Connect class
 * is touched, and answers "unsupported" below 9.
 *
 * Usage from JS (lib/health-sync.js):
 *   const HC = registerPlugin('HealthConnect');
 *   await HC.status();              // { status: 'available' | 'update' | 'missing' | 'unsupported', granted }
 *   await HC.requestPermissions();  // { granted }
 *   await HC.write({ sessions: [...], weights: [...] });
 *   await HC.remove({ sessions: [ids], weights: [ids] });
 *   await HC.openSettings();        // Health Connect's data screen, or its store page
 */
@CapacitorPlugin(name = "HealthConnect")
public class HealthConnectPlugin extends Plugin {

    private static final String PROVIDER = "com.google.android.apps.healthdata";
    // The literal permission names, as declared in AndroidManifest.xml.
    private static final String WRITE_EXERCISE = "android.permission.health.WRITE_EXERCISE";
    private static final String WRITE_WEIGHT = "android.permission.health.WRITE_WEIGHT";
    private static final String WRITE_NUTRITION = "android.permission.health.WRITE_NUTRITION";
    private static final String WRITE_HYDRATION = "android.permission.health.WRITE_HYDRATION";
    private static final String READ_SLEEP = "android.permission.health.READ_SLEEP";
    private static final String READ_HEART_RATE = "android.permission.health.READ_HEART_RATE";
    private static final String READ_STEPS = "android.permission.health.READ_STEPS";
    private static final String READ_TOTAL_CALORIES_BURNED = "android.permission.health.READ_TOTAL_CALORIES_BURNED";
    private static final String READ_ACTIVE_CALORIES_BURNED = "android.permission.health.READ_ACTIVE_CALORIES_BURNED";
    private static final String READ_RESTING_HEART_RATE = "android.permission.health.READ_RESTING_HEART_RATE";
    private static final String READ_HEART_RATE_VARIABILITY = "android.permission.health.READ_HEART_RATE_VARIABILITY";
    private static final String READ_WEIGHT = "android.permission.health.READ_WEIGHT";
    private static final String READ_OXYGEN_SATURATION = "android.permission.health.READ_OXYGEN_SATURATION";
    private static final String READ_BLOOD_PRESSURE = "android.permission.health.READ_BLOOD_PRESSURE";
    private static final String READ_SKIN_TEMPERATURE = "android.permission.health.READ_SKIN_TEMPERATURE";
    private static final String READ_BODY_TEMPERATURE = "android.permission.health.READ_BODY_TEMPERATURE";
    private static final String READ_BODY_FAT = "android.permission.health.READ_BODY_FAT";
    private static final String READ_BONE_MASS = "android.permission.health.READ_BONE_MASS";
    private static final String READ_LEAN_BODY_MASS = "android.permission.health.READ_LEAN_BODY_MASS";
    private static final String READ_VO2_MAX = "android.permission.health.READ_VO2_MAX";
    private static final String READ_RESPIRATORY_RATE = "android.permission.health.READ_RESPIRATORY_RATE";
    private static final String READ_BLOOD_GLUCOSE = "android.permission.health.READ_BLOOD_GLUCOSE";
    private static final String READ_DISTANCE = "android.permission.health.READ_DISTANCE";
    private static final String READ_MENSTRUATION = "android.permission.health.READ_MENSTRUATION";
    // Health Connect takes at most this many records in one insert.
    private static final int CHUNK = 500;

    // One at a time, in order: a remove queued behind a write must not overtake it.
    private final ExecutorService worker = Executors.newSingleThreadExecutor();

    @Override
    public void load() {
        super.load();
        if (supported()) {
            try {
                HealthSyncWorker.schedulePeriodicSync(getContext());
            } catch (Exception ignored) {}
        }
    }

    private static boolean supported() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.P;
    }

    private static Set<String> permissions() {
        Set<String> p = new HashSet<>();
        p.add(WRITE_EXERCISE);
        p.add(WRITE_WEIGHT);
        p.add(WRITE_NUTRITION);
        p.add(WRITE_HYDRATION);
        p.add(READ_SLEEP);
        p.add(READ_HEART_RATE);
        p.add(READ_STEPS);
        p.add(READ_TOTAL_CALORIES_BURNED);
        p.add(READ_ACTIVE_CALORIES_BURNED);
        p.add(READ_RESTING_HEART_RATE);
        p.add(READ_HEART_RATE_VARIABILITY);
        p.add(READ_WEIGHT);
        p.add(READ_OXYGEN_SATURATION);
        p.add(READ_BLOOD_PRESSURE);
        p.add(READ_SKIN_TEMPERATURE);
        p.add(READ_BODY_TEMPERATURE);
        p.add(READ_BODY_FAT);
        p.add(READ_BONE_MASS);
        p.add(READ_LEAN_BODY_MASS);
        p.add(READ_VO2_MAX);
        p.add(READ_RESPIRATORY_RATE);
        p.add(READ_BLOOD_GLUCOSE);
        p.add(READ_DISTANCE);
        p.add(READ_MENSTRUATION);
        return p;
    }

    private static boolean hasReadPermission(Set<String> granted) {
        for (String permission : granted) {
            if (permission.startsWith("android.permission.health.READ_")) return true;
        }
        return false;
    }

    private String sdkStatus() {
        if (!supported()) return "unsupported";
        int s = HealthConnectClient.Companion.getSdkStatus(getContext(), PROVIDER);
        if (s == HealthConnectClient.SDK_AVAILABLE) return "available";
        if (s == HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) return "update";
        // Android 13 and lower need the Health Connect app; 14 and up have it built in, so
        // "missing" there means the phone has no Health Connect at all (some Android Go builds).
        return Build.VERSION.SDK_INT >= 34 ? "unsupported" : "missing";
    }

    private Boolean supportsSkinTemperature() {
        try {
            return client().getFeatures().getFeatureStatus(HealthConnectFeatures.FEATURE_SKIN_TEMPERATURE)
                == HealthConnectFeatures.FEATURE_STATUS_AVAILABLE;
        } catch (Exception error) {
            android.util.Log.w("HealthConnect", "Could not check skin temperature support", error);
            return null;
        }
    }

    private HealthConnectClient client() {
        return HealthConnectClient.Companion.getOrCreate(getContext(), PROVIDER);
    }

    @SuppressWarnings("unchecked")
    private Set<String> granted() throws InterruptedException {
        PermissionController pc = client().getPermissionController();
        return (Set<String>) BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE, (scope, cont) -> pc.getGrantedPermissions(cont));
    }

    @PluginMethod
    public void status(PluginCall call) {
        String status = sdkStatus();
        if (!"available".equals(status)) {
            JSObject r = new JSObject();
            r.put("status", status);
            r.put("granted", false);
            call.resolve(r);
            return;
        }
        worker.execute(() -> {
            try {
                Set<String> g = granted();
                JSObject r = new JSObject();
                r.put("status", status);
                r.put("granted", g.contains(WRITE_EXERCISE) && g.contains(WRITE_WEIGHT));
                r.put("readGranted", hasReadPermission(g));
                r.put("skinTemperatureSupported", supportsSkinTemperature());
                JSArray list = new JSArray();
                for (String p : g) list.put(p);
                r.put("grantedPermissions", list);
                call.resolve(r);
            } catch (Exception e) {
                call.reject(e.getMessage(), "failed");
            }
        });
    }

    @PluginMethod
    public void requestPermissions(PluginCall call) {
        if (!"available".equals(sdkStatus())) {
            call.reject("Health Connect is not available", "unavailable");
            return;
        }
        ActivityResultContract<Set<String>, Set<String>> contract = PermissionController.createRequestPermissionResultContract(PROVIDER);
        Set<String> requested = permissions();
        if (Boolean.FALSE.equals(supportsSkinTemperature())) requested.remove(READ_SKIN_TEMPERATURE);
        Intent intent = contract.createIntent(getContext(), requested);
        startActivityForResult(call, intent, "permissionsResult");
    }

    @ActivityCallback
    private void permissionsResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        ActivityResultContract<Set<String>, Set<String>> contract = PermissionController.createRequestPermissionResultContract(PROVIDER);
        Set<String> got = contract.parseResult(result.getResultCode(), result.getData());
        // The dialog answers only for this time; ask Health Connect what stands now, since the
        // user may also have granted one of the two and not the other.
        worker.execute(() -> {
            try {
                JSObject r = new JSObject();
                Set<String> permissions = new HashSet<>(granted());
                if (got != null) permissions.addAll(got);
                r.put("granted", permissions.contains(WRITE_EXERCISE) && permissions.contains(WRITE_WEIGHT));
                r.put("readGranted", hasReadPermission(permissions));
                call.resolve(r);
            } catch (Exception e) {
                call.reject(e.getMessage(), "failed");
            }
        });
    }

    @PluginMethod
    public void write(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P || !"available".equals(sdkStatus())) {
            call.reject("Health Connect is not available", "unavailable");
            return;
        }
        JSArray sessions = call.getArray("sessions", new JSArray());
        JSArray weights = call.getArray("weights", new JSArray());
        JSArray nutritions = call.getArray("nutritions", new JSArray());
        JSArray hydrations = call.getArray("hydrations", new JSArray());
        worker.execute(() -> {
            try {
                long version = System.currentTimeMillis();
                List<Record> records = new ArrayList<>();
                for (int i = 0; i < sessions.length(); i++) records.add(session(sessions.getJSONObject(i), version));
                for (int i = 0; i < weights.length(); i++) records.add(weight(weights.getJSONObject(i), version));
                for (int i = 0; i < nutritions.length(); i++) records.add(nutrition(nutritions.getJSONObject(i), version));
                for (int i = 0; i < hydrations.length(); i++) records.add(hydration(hydrations.getJSONObject(i), version));
                for (int from = 0; from < records.size(); from += CHUNK) {
                    List<Record> part = records.subList(from, Math.min(records.size(), from + CHUNK));
                    BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE, (scope, cont) -> client().insertRecords(part, cont));
                }
                call.resolve();
            } catch (SecurityException e) {
                call.reject(e.getMessage(), "permission");
            } catch (Exception e) {
                call.reject(e.getMessage(), "failed");
            }
        });
    }

    @PluginMethod
    public void remove(PluginCall call) {
        if (!"available".equals(sdkStatus())) {
            call.reject("Health Connect is not available", "unavailable");
            return;
        }
        JSArray sessions = call.getArray("sessions", new JSArray());
        JSArray weights = call.getArray("weights", new JSArray());
        JSArray nutritions = call.getArray("nutritions", new JSArray());
        JSArray hydrations = call.getArray("hydrations", new JSArray());
        worker.execute(() -> {
            try {
                delete(ExerciseSessionRecord.class, ids(sessions));
                delete(WeightRecord.class, ids(weights));
                delete(NutritionRecord.class, ids(nutritions));
                delete(HydrationRecord.class, ids(hydrations));
                call.resolve();
            } catch (SecurityException e) {
                call.reject(e.getMessage(), "permission");
            } catch (Exception e) {
                call.reject(e.getMessage(), "failed");
            }
        });
    }

    @PluginMethod
    public void readRecords(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P || !"available".equals(sdkStatus())) {
            call.reject("Health Connect is not available", "unavailable");
            return;
        }
        long startMs = call.getData().optLong("start", System.currentTimeMillis() - 7L * 86400000L);
        long endMs = call.getData().optLong("end", System.currentTimeMillis());
        TimeRangeFilter filter = TimeRangeFilter.between(Instant.ofEpochMilli(startMs), Instant.ofEpochMilli(endMs));

        worker.execute(() -> {
            try {
                JSObject result = new JSObject();
                JSArray readErrors = new JSArray();
                Set<String> permissions = granted();
                Set<String> fields = new HashSet<>();
                JSArray requestedFields = call.getArray("fields");
                if (requestedFields != null) {
                    for (int i = 0; i < requestedFields.length(); i++) fields.add(requestedFields.optString(i));
                }
                HealthConnectClient healthClient = client();

                // 1. Sleep Sessions
                JSArray sleepArr = new JSArray();
                if (canRead(fields, "sleep", permissions, READ_SLEEP)) try {
                    ReadRecordsRequest<SleepSessionRecord> sleepReq = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(SleepSessionRecord.class),
                        filter, Collections.emptySet(), true, 100, null);
                    List<SleepSessionRecord> sleepList = readHealthRecords(healthClient, sleepReq);
                    for (SleepSessionRecord s : sleepList) {
                        JSObject obj = new JSObject();
                        obj.put("id", s.getMetadata().getId());
                        addDataOrigin(obj, s);
                        obj.put("start", s.getStartTime().toEpochMilli());
                        obj.put("end", s.getEndTime().toEpochMilli());
                        if (s.getStartZoneOffset() != null) {
                            obj.put("startZoneOffsetSeconds", s.getStartZoneOffset().getTotalSeconds());
                        }
                        if (s.getEndZoneOffset() != null) {
                            obj.put("endZoneOffsetSeconds", s.getEndZoneOffset().getTotalSeconds());
                        }
                        obj.put("title", s.getTitle() != null ? s.getTitle() : "Sleep");
                        obj.put("notes", s.getNotes() != null ? s.getNotes() : "");

                        JSArray stagesArr = new JSArray();
                        try {
                            if (s.getStages() != null) {
                                for (SleepSessionRecord.Stage stage : s.getStages()) {
                                    JSObject st = new JSObject();
                                    st.put("start", stage.getStartTime().toEpochMilli());
                                    st.put("end", stage.getEndTime().toEpochMilli());
                                    int stageTypeInt = stage.getStage();
                                    String stageTypeStr;
                                    switch (stageTypeInt) {
                                        case SleepSessionRecord.STAGE_TYPE_AWAKE:
                                        case SleepSessionRecord.STAGE_TYPE_AWAKE_IN_BED:
                                        case SleepSessionRecord.STAGE_TYPE_OUT_OF_BED:
                                            stageTypeStr = "awake";
                                            break;
                                        case SleepSessionRecord.STAGE_TYPE_LIGHT:
                                            stageTypeStr = "light";
                                            break;
                                        case SleepSessionRecord.STAGE_TYPE_DEEP:
                                            stageTypeStr = "deep";
                                            break;
                                        case SleepSessionRecord.STAGE_TYPE_REM:
                                            stageTypeStr = "rem";
                                            break;
                                        case SleepSessionRecord.STAGE_TYPE_SLEEPING:
                                            stageTypeStr = "sleeping";
                                            break;
                                        default:
                                            stageTypeStr = "unknown";
                                            break;
                                    }
                                    st.put("stage", stageTypeStr);
                                    stagesArr.put(st);
                                }
                            }
                        } catch (Exception ignored) {}
                        obj.put("stages", stagesArr);

                        sleepArr.put(obj);
                    }
                } catch (Exception ignored) { readErrors.put("sleep"); }
                result.put("sleep", sleepArr);

                // 2. Resting Heart Rate
                JSArray rhrArr = new JSArray();
                if (canRead(fields, "restingHeartRate", permissions, READ_RESTING_HEART_RATE)) try {
                    ReadRecordsRequest<RestingHeartRateRecord> rhrReq = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(RestingHeartRateRecord.class),
                        filter, Collections.emptySet(), true, 100, null);
                    List<RestingHeartRateRecord> rhrList = readHealthRecords(healthClient, rhrReq);
                    for (RestingHeartRateRecord r : rhrList) {
                        JSObject obj = new JSObject();
                        obj.put("time", r.getTime().toEpochMilli());
                        obj.put("bpm", r.getBeatsPerMinute());
                        addDataOrigin(obj, r);
                        if (r.getZoneOffset() != null) {
                            obj.put("zoneOffsetSeconds", r.getZoneOffset().getTotalSeconds());
                        }
                        rhrArr.put(obj);
                    }
                } catch (Exception ignored) { readErrors.put("restingHeartRate"); }
                result.put("restingHeartRate", rhrArr);

                // 3. Heart Rate Variability (HRV RMSSD)
                JSArray hrvArr = new JSArray();
                if (canRead(fields, "hrv", permissions, READ_HEART_RATE_VARIABILITY)) try {
                    ReadRecordsRequest<HeartRateVariabilityRmssdRecord> hrvReq = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(HeartRateVariabilityRmssdRecord.class),
                        filter, Collections.emptySet(), true, 100, null);
                    List<HeartRateVariabilityRmssdRecord> hrvList = readHealthRecords(healthClient, hrvReq);
                    for (HeartRateVariabilityRmssdRecord h : hrvList) {
                        JSObject obj = new JSObject();
                        obj.put("time", h.getTime().toEpochMilli());
                        obj.put("rmssd", h.getHeartRateVariabilityMillis());
                        addDataOrigin(obj, h);
                        if (h.getZoneOffset() != null) {
                            obj.put("zoneOffsetSeconds", h.getZoneOffset().getTotalSeconds());
                        }
                        hrvArr.put(obj);
                    }
                } catch (Exception ignored) { readErrors.put("hrv"); }
                result.put("hrv", hrvArr);

                // 4. Heart Rate samples
                JSArray hrArr = new JSArray();
                if (canRead(fields, "heartRate", permissions, READ_HEART_RATE)) try {
                    ReadRecordsRequest<HeartRateRecord> hrReq = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(HeartRateRecord.class),
                        filter, Collections.emptySet(), true, 500, null);
                    List<HeartRateRecord> hrList = readHealthRecords(healthClient, hrReq);
                    for (HeartRateRecord hr : hrList) {
                        for (HeartRateRecord.Sample s : hr.getSamples()) {
                            JSObject obj = new JSObject();
                            obj.put("t", s.getTime().toEpochMilli());
                            obj.put("bpm", s.getBeatsPerMinute());
                            addDataOrigin(obj, hr);
                            if (hr.getStartZoneOffset() != null) {
                                obj.put("zoneOffsetSeconds", hr.getStartZoneOffset().getTotalSeconds());
                            }
                            hrArr.put(obj);
                        }
                    }
                } catch (Exception ignored) { readErrors.put("heartRate"); }
                result.put("heartRate", hrArr);

                // 5. Oxygen Saturation (SpO2)
                JSArray spo2Arr = new JSArray();
                if (canRead(fields, "oxygenSaturation", permissions, READ_OXYGEN_SATURATION)) try {
                    ReadRecordsRequest<OxygenSaturationRecord> spo2Req = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(OxygenSaturationRecord.class),
                        filter, Collections.emptySet(), true, 100, null);
                    List<OxygenSaturationRecord> spo2List = readHealthRecords(healthClient, spo2Req);
                    for (OxygenSaturationRecord o : spo2List) {
                        JSObject obj = new JSObject();
                        obj.put("time", o.getTime().toEpochMilli());
                        obj.put("percentage", o.getPercentage().getValue());
                        addDataOrigin(obj, o);
                        if (o.getZoneOffset() != null) {
                            obj.put("zoneOffsetSeconds", o.getZoneOffset().getTotalSeconds());
                        }
                        spo2Arr.put(obj);
                    }
                } catch (Exception error) {
                    readErrors.put("oxygenSaturation");
                    android.util.Log.w("HealthConnect", "Could not read oxygen saturation", error);
                }
                result.put("oxygenSaturation", spo2Arr);

                // 6. Blood Pressure
                JSArray bpArr = new JSArray();
                if (canRead(fields, "bloodPressure", permissions, READ_BLOOD_PRESSURE)) try {
                    ReadRecordsRequest<BloodPressureRecord> bpReq = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(BloodPressureRecord.class),
                        filter, Collections.emptySet(), true, 100, null);
                    List<BloodPressureRecord> bpList = readHealthRecords(healthClient, bpReq);
                    for (BloodPressureRecord bp : bpList) {
                        JSObject obj = new JSObject();
                        obj.put("time", bp.getTime().toEpochMilli());
                        obj.put("systolic", Math.round(bp.getSystolic().getMillimetersOfMercury()));
                        obj.put("diastolic", Math.round(bp.getDiastolic().getMillimetersOfMercury()));
                        addDataOrigin(obj, bp);
                        if (bp.getZoneOffset() != null) {
                            obj.put("zoneOffsetSeconds", bp.getZoneOffset().getTotalSeconds());
                        }
                        bpArr.put(obj);
                    }
                } catch (Exception ignored) { readErrors.put("bloodPressure"); }
                result.put("bloodPressure", bpArr);

                // 7. Skin & Body Temperature
                JSArray skinTempArr = new JSArray();
                if (canRead(fields, "skinTemperature", permissions, READ_SKIN_TEMPERATURE)) try {
                    ReadRecordsRequest<SkinTemperatureRecord> stReq = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(SkinTemperatureRecord.class),
                        filter, Collections.emptySet(), true, 100, null);
                    List<SkinTemperatureRecord> stList = readHealthRecords(healthClient, stReq);
                    for (SkinTemperatureRecord st : stList) {
                        if (st.getDeltas().isEmpty() && st.getBaseline() != null) {
                            JSObject obj = new JSObject();
                            obj.put("time", st.getEndTime().toEpochMilli() - 1);
                            obj.put("baselineCelsius", st.getBaseline().getCelsius());
                            addDataOrigin(obj, st);
                            skinTempArr.put(obj);
                        }
                        for (SkinTemperatureRecord.Delta delta : st.getDeltas()) {
                            JSObject obj = new JSObject();
                            obj.put("time", delta.getTime().toEpochMilli());
                            obj.put("delta", delta.getDelta().getCelsius());
                            if (st.getBaseline() != null) {
                                obj.put("baselineCelsius", st.getBaseline().getCelsius());
                            }
                            addDataOrigin(obj, st);
                            skinTempArr.put(obj);
                        }
                    }
                } catch (Exception error) {
                    readErrors.put("skinTemperature");
                    android.util.Log.w("HealthConnect", "Could not read skin temperature", error);
                }
                if (skinTempArr.length() == 0 && canRead(fields, "skinTemperature", permissions, READ_BODY_TEMPERATURE)) {
                    try {
                        ReadRecordsRequest<BodyTemperatureRecord> btReq = new ReadRecordsRequest<>(
                            JvmClassMappingKt.getKotlinClass(BodyTemperatureRecord.class),
                            filter, Collections.emptySet(), true, 100, null);
                        List<BodyTemperatureRecord> btList = readHealthRecords(healthClient, btReq);
                        for (BodyTemperatureRecord bt : btList) {
                            JSObject obj = new JSObject();
                            obj.put("time", bt.getTime().toEpochMilli());
                            obj.put("temperatureCelsius", bt.getTemperature().getCelsius());
                            addDataOrigin(obj, bt);
                            skinTempArr.put(obj);
                        }
                    } catch (Exception ignored) {}
                }
                result.put("skinTemperature", skinTempArr);

                // 8. Weight
                JSArray weightArr = new JSArray();
                if (canRead(fields, "weight", permissions, READ_WEIGHT)) try {
                    ReadRecordsRequest<WeightRecord> weightReq = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(WeightRecord.class),
                        filter, Collections.emptySet(), true, 100, null);
                    List<WeightRecord> weightList = readHealthRecords(healthClient, weightReq);
                    for (WeightRecord w : weightList) {
                        JSObject obj = new JSObject();
                        obj.put("time", w.getTime().toEpochMilli());
                        obj.put("kg", w.getWeight().getKilograms());
                        addDataOrigin(obj, w);
                        if (w.getZoneOffset() != null) {
                            obj.put("zoneOffsetSeconds", w.getZoneOffset().getTotalSeconds());
                        }
                        weightArr.put(obj);
                    }
                } catch (Exception ignored) { readErrors.put("weight"); }
                result.put("weight", weightArr);

                // 9. Body Fat
                JSArray fatArr = new JSArray();
                if (canRead(fields, "bodyFat", permissions, READ_BODY_FAT)) try {
                    ReadRecordsRequest<BodyFatRecord> fatReq = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(BodyFatRecord.class),
                        filter, Collections.emptySet(), true, 100, null);
                    List<BodyFatRecord> fatList = readHealthRecords(healthClient, fatReq);
                    for (BodyFatRecord bf : fatList) {
                        JSObject obj = new JSObject();
                        obj.put("time", bf.getTime().toEpochMilli());
                        obj.put("percentage", bf.getPercentage().getValue());
                        addDataOrigin(obj, bf);
                        if (bf.getZoneOffset() != null) {
                            obj.put("zoneOffsetSeconds", bf.getZoneOffset().getTotalSeconds());
                        }
                        fatArr.put(obj);
                    }
                } catch (Exception ignored) { readErrors.put("bodyFat"); }
                result.put("bodyFat", fatArr);

                // 10. Bone Mass
                JSArray boneArr = new JSArray();
                if (canRead(fields, "boneMass", permissions, READ_BONE_MASS)) try {
                    ReadRecordsRequest<BoneMassRecord> boneReq = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(BoneMassRecord.class),
                        filter, Collections.emptySet(), true, 100, null);
                    List<BoneMassRecord> boneList = readHealthRecords(healthClient, boneReq);
                    for (BoneMassRecord bm : boneList) {
                        JSObject obj = new JSObject();
                        obj.put("time", bm.getTime().toEpochMilli());
                        obj.put("kg", bm.getMass().getKilograms());
                        addDataOrigin(obj, bm);
                        boneArr.put(obj);
                    }
                } catch (Exception ignored) { readErrors.put("boneMass"); }
                result.put("boneMass", boneArr);

                // 11. Lean Body Mass
                JSArray leanArr = new JSArray();
                if (canRead(fields, "leanBodyMass", permissions, READ_LEAN_BODY_MASS)) try {
                    ReadRecordsRequest<LeanBodyMassRecord> leanReq = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(LeanBodyMassRecord.class),
                        filter, Collections.emptySet(), true, 100, null);
                    List<LeanBodyMassRecord> leanList = readHealthRecords(healthClient, leanReq);
                    for (LeanBodyMassRecord lm : leanList) {
                        JSObject obj = new JSObject();
                        obj.put("time", lm.getTime().toEpochMilli());
                        obj.put("kg", lm.getMass().getKilograms());
                        addDataOrigin(obj, lm);
                        leanArr.put(obj);
                    }
                } catch (Exception ignored) { readErrors.put("leanBodyMass"); }
                result.put("leanBodyMass", leanArr);

                // 12. Cardio Fitness (VO2 Max)
                JSArray vo2Arr = new JSArray();
                if (canRead(fields, "vo2Max", permissions, READ_VO2_MAX)) try {
                    ReadRecordsRequest<Vo2MaxRecord> vo2Req = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(Vo2MaxRecord.class),
                        filter, Collections.emptySet(), true, 100, null);
                    List<Vo2MaxRecord> vo2List = readHealthRecords(healthClient, vo2Req);
                    for (Vo2MaxRecord v : vo2List) {
                        JSObject obj = new JSObject();
                        obj.put("time", v.getTime().toEpochMilli());
                        obj.put("vo2", v.getVo2MillilitersPerMinuteKilogram());
                        if (v.getZoneOffset() != null) {
                            obj.put("zoneOffsetSeconds", v.getZoneOffset().getTotalSeconds());
                        }
                        vo2Arr.put(obj);
                    }
                } catch (Exception ignored) { readErrors.put("vo2Max"); }
                result.put("vo2Max", vo2Arr);

                // 13. Respiratory Rate
                JSArray rrArr = new JSArray();
                if (canRead(fields, "respiratoryRate", permissions, READ_RESPIRATORY_RATE)) try {
                    ReadRecordsRequest<RespiratoryRateRecord> rrReq = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(RespiratoryRateRecord.class),
                        filter, Collections.emptySet(), true, 100, null);
                    List<RespiratoryRateRecord> rrList = readHealthRecords(healthClient, rrReq);
                    for (RespiratoryRateRecord rr : rrList) {
                        JSObject obj = new JSObject();
                        obj.put("time", rr.getTime().toEpochMilli());
                        obj.put("rate", rr.getRate());
                        rrArr.put(obj);
                    }
                } catch (Exception ignored) { readErrors.put("respiratoryRate"); }
                result.put("respiratoryRate", rrArr);

                // 14. Blood Glucose
                JSArray glucoseArr = new JSArray();
                if (canRead(fields, "bloodGlucose", permissions, READ_BLOOD_GLUCOSE)) try {
                    ReadRecordsRequest<BloodGlucoseRecord> bgReq = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(BloodGlucoseRecord.class),
                        filter, Collections.emptySet(), true, 100, null);
                    List<BloodGlucoseRecord> bgList = readHealthRecords(healthClient, bgReq);
                    for (BloodGlucoseRecord bg : bgList) {
                        JSObject obj = new JSObject();
                        obj.put("time", bg.getTime().toEpochMilli());
                        obj.put("mgDl", bg.getLevel().getMilligramsPerDeciliter());
                        obj.put("mealType", bg.getMealType());
                        obj.put("relationToMeal", bg.getRelationToMeal());
                        glucoseArr.put(obj);
                    }
                } catch (Exception ignored) { readErrors.put("bloodGlucose"); }
                result.put("bloodGlucose", glucoseArr);

                // 15. Menstruation Period
                JSArray mensArr = new JSArray();
                if (canRead(fields, "menstruation", permissions, READ_MENSTRUATION)) try {
                    ReadRecordsRequest<MenstruationPeriodRecord> mensReq = new ReadRecordsRequest<>(
                        JvmClassMappingKt.getKotlinClass(MenstruationPeriodRecord.class),
                        filter, Collections.emptySet(), true, 100, null);
                    List<MenstruationPeriodRecord> mensList = readHealthRecords(healthClient, mensReq);
                    for (MenstruationPeriodRecord m : mensList) {
                        JSObject obj = new JSObject();
                        obj.put("start", m.getStartTime().toEpochMilli());
                        obj.put("end", m.getEndTime().toEpochMilli());
                        mensArr.put(obj);
                    }
                } catch (Exception ignored) { readErrors.put("menstruation"); }
                result.put("menstruation", mensArr);

                result.put("readErrors", readErrors);
                call.resolve(result);
            } catch (Exception e) {
                call.reject(e.getMessage(), "failed");
            }
        });
    }

    private static boolean canRead(Set<String> fields, String field, Set<String> permissions, String permission) {
        return (fields.isEmpty() || fields.contains(field)) && permissions.contains(permission);
    }

    @PluginMethod
    public void readAggregates(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P || !"available".equals(sdkStatus())) {
            call.reject("Health Connect is not available", "unavailable");
            return;
        }
        long startMs = call.getData().optLong("start", System.currentTimeMillis() - 86400000L);
        long endMs = call.getData().optLong("end", System.currentTimeMillis());
        TimeRangeFilter filter = TimeRangeFilter.between(Instant.ofEpochMilli(startMs), Instant.ofEpochMilli(endMs));

        worker.execute(() -> {
            try {
                JSObject res = new JSObject();
                Set<String> permissions = granted();
                HealthConnectClient healthClient = client();
                Long steps = null;
                boolean stepsFailed = false;
                JSArray readErrors = new JSArray();
                if (permissions.contains(READ_STEPS)) try {
                    AggregateRequest request = new AggregateRequest(
                        Collections.singleton(StepsRecord.COUNT_TOTAL), filter, Collections.emptySet());
                    AggregationResult totals = BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE,
                        (scope, continuation) -> healthClient.aggregate(request, continuation));
                    steps = totals.get(StepsRecord.COUNT_TOTAL);
                    if (steps != null) res.put("steps", steps);
                } catch (Exception e) {
                    stepsFailed = true;
                    android.util.Log.w("HealthConnect", "Could not read step aggregates", e);
                }
                Set<AggregateMetric<?>> metrics = new HashSet<>();
                if (permissions.contains(READ_ACTIVE_CALORIES_BURNED)) metrics.add(ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL);
                if (permissions.contains(READ_TOTAL_CALORIES_BURNED)) metrics.add(TotalCaloriesBurnedRecord.ENERGY_TOTAL);
                if (permissions.contains(READ_DISTANCE)) metrics.add(DistanceRecord.DISTANCE_TOTAL);
                if (!metrics.isEmpty()) try {
                    AggregateRequest request = new AggregateRequest(metrics, filter, Collections.emptySet());
                    AggregationResult totals = BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE,
                        (scope, continuation) -> healthClient.aggregate(request, continuation));
                    Energy activeCalories = totals.get(ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL);
                    Energy totalCalories = totals.get(TotalCaloriesBurnedRecord.ENERGY_TOTAL);
                    var distance = totals.get(DistanceRecord.DISTANCE_TOTAL);
                    if (activeCalories != null) res.put("activeCalories", Math.round(activeCalories.getKilocalories()));
                    if (totalCalories != null) res.put("totalCalories", Math.round(totalCalories.getKilocalories()));
                    if (distance != null) res.put("distanceMeters", Math.round(distance.getMeters()));
                } catch (Exception e) {
                    readErrors.put("activeCalories");
                    readErrors.put("totalCalories");
                    readErrors.put("distanceMeters");
                    android.util.Log.w("HealthConnect", "Could not read calorie or distance aggregates", e);
                }
                boolean includeHourlySteps = Boolean.TRUE.equals(call.getBoolean("includeHourlySteps"));
                if (permissions.contains(READ_STEPS) && includeHourlySteps) {
                    try {
                        ReadRecordsRequest<StepsRecord> sourceRequest = new ReadRecordsRequest<>(
                            JvmClassMappingKt.getKotlinClass(StepsRecord.class), filter, Collections.emptySet(), true, 100, null);
                        List<StepsRecord> sourceRecords = readHealthRecords(healthClient, sourceRequest);
                        Set<String> uniqueSources = new HashSet<>();
                        for (StepsRecord record : sourceRecords) {
                            JSObject source = new JSObject();
                            addDataOrigin(source, record);
                            String label = source.optString("originName", source.optString("originPackage", ""));
                            if (!label.isEmpty()) uniqueSources.add(label);
                        }
                        List<String> orderedSources = new ArrayList<>(uniqueSources);
                        Collections.sort(orderedSources, String.CASE_INSENSITIVE_ORDER);
                        JSArray sources = new JSArray();
                        for (String label : orderedSources) sources.put(label);
                        res.put("stepSources", sources);
                    } catch (Exception error) {
                        android.util.Log.w("HealthConnect", "Could not identify step data sources", error);
                    }
                }
                if (permissions.contains(READ_STEPS) && (steps == null || includeHourlySteps)) {
                        try {
                            AggregateGroupByDurationRequest hourlyRequest = new AggregateGroupByDurationRequest(
                                Collections.singleton(StepsRecord.COUNT_TOTAL), filter, Duration.ofHours(1), Collections.emptySet());
                            List<AggregationResultGroupedByDuration> buckets = BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE,
                                (scope, continuation) -> healthClient.aggregateGroupByDuration(hourlyRequest, continuation));
                            JSArray hourly = new JSArray();
                            long bucketTotal = 0;
                            for (AggregationResultGroupedByDuration bucket : buckets) {
                                Long count = bucket.getResult().get(StepsRecord.COUNT_TOTAL);
                                if (count == null) continue;
                                bucketTotal += count;
                                JSObject point = new JSObject();
                                point.put("time", bucket.getStartTime().toEpochMilli());
                                point.put("steps", count);
                                hourly.put(point);
                            }
                            if (steps == null && hourly.length() > 0) res.put("steps", bucketTotal);
                            if (includeHourlySteps) res.put("hourlySteps", hourly);
                        } catch (Exception ignored) {
                            stepsFailed = true;
                        }
                }
                if (stepsFailed && !res.has("steps")) readErrors.put("steps");
                res.put("readErrors", readErrors);
                res.put("zoneOffsetSeconds", ZoneId.systemDefault().getRules().getOffset(Instant.now()).getTotalSeconds());
                call.resolve(res);
            } catch (Exception e) {
                call.reject(e.getMessage(), "failed");
            }
        });
    }

    @PluginMethod
    public void getChangesToken(PluginCall call) {
        if (!"available".equals(sdkStatus())) {
            call.reject("Health Connect is not available", "unavailable");
            return;
        }
        worker.execute(() -> {
            try {
                Set<kotlin.reflect.KClass<? extends Record>> types = new HashSet<>();
                types.add(JvmClassMappingKt.getKotlinClass(SleepSessionRecord.class));
                types.add(JvmClassMappingKt.getKotlinClass(StepsRecord.class));
                types.add(JvmClassMappingKt.getKotlinClass(ActiveCaloriesBurnedRecord.class));
                types.add(JvmClassMappingKt.getKotlinClass(TotalCaloriesBurnedRecord.class));
                types.add(JvmClassMappingKt.getKotlinClass(RestingHeartRateRecord.class));
                types.add(JvmClassMappingKt.getKotlinClass(HeartRateVariabilityRmssdRecord.class));
                types.add(JvmClassMappingKt.getKotlinClass(HeartRateRecord.class));
                types.add(JvmClassMappingKt.getKotlinClass(WeightRecord.class));
                types.add(JvmClassMappingKt.getKotlinClass(OxygenSaturationRecord.class));
                types.add(JvmClassMappingKt.getKotlinClass(BloodPressureRecord.class));
                types.add(JvmClassMappingKt.getKotlinClass(BodyFatRecord.class));
                types.add(JvmClassMappingKt.getKotlinClass(Vo2MaxRecord.class));
                types.add(JvmClassMappingKt.getKotlinClass(BloodGlucoseRecord.class));
                types.add(JvmClassMappingKt.getKotlinClass(RespiratoryRateRecord.class));

                ChangesTokenRequest req = new ChangesTokenRequest(types, Collections.emptySet());
                String token = BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE,
                    (scope, cont) -> client().getChangesToken(req, cont));

                JSObject res = new JSObject();
                res.put("token", token);
                call.resolve(res);
            } catch (Exception e) {
                call.reject(e.getMessage(), "failed");
            }
        });
    }

    @PluginMethod
    public void getChanges(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P || !"available".equals(sdkStatus())) {
            call.reject("Health Connect is not available", "unavailable");
            return;
        }
        String token = call.getString("token");
        if (token == null || token.isEmpty()) {
            call.reject("changes token required", "invalid_token");
            return;
        }
        worker.execute(() -> {
            try {
                ChangesResponse resp = BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE,
                    (scope, cont) -> client().getChanges(token, cont));

                JSObject res = new JSObject();
                res.put("nextChangesToken", resp.getNextChangesToken());
                res.put("hasMore", resp.hasMore());
                res.put("tokenExpired", resp.getChangesTokenExpired());

                JSArray upsertions = new JSArray();
                JSArray deletions = new JSArray();
                for (Change change : resp.getChanges()) {
                    if (change instanceof DeletionChange deletion) {
                        JSObject del = new JSObject();
                        del.put("id", deletion.getRecordId());
                        deletions.put(del);
                        continue;
                    }
                    if (!(change instanceof UpsertionChange uc)) continue;
                    Record r = uc.getRecord();
                    String clientId = r.getMetadata().getClientRecordId();
                    if (clientId != null && clientId.startsWith("opengym-")) {
                        continue; // Loopback prevention: skip openGym self-authored records
                    }
                    JSObject item = new JSObject();
                    item.put("type", r.getClass().getSimpleName());
                    item.put("id", r.getMetadata().getId());
                    if (clientId != null) item.put("clientId", clientId);
                    if (r.getMetadata().getDataOrigin() != null) {
                        item.put("originPackage", r.getMetadata().getDataOrigin().getPackageName());
                    }
                    if (r instanceof StepsRecord) {
                        item.put("count", ((StepsRecord) r).getCount());
                        item.put("startTime", ((StepsRecord) r).getStartTime().toEpochMilli());
                        item.put("endTime", ((StepsRecord) r).getEndTime().toEpochMilli());
                    } else if (r instanceof SleepSessionRecord) {
                        item.put("startTime", ((SleepSessionRecord) r).getStartTime().toEpochMilli());
                        item.put("endTime", ((SleepSessionRecord) r).getEndTime().toEpochMilli());
                        item.put("title", ((SleepSessionRecord) r).getTitle());
                    } else if (r instanceof RestingHeartRateRecord) {
                        item.put("time", ((RestingHeartRateRecord) r).getTime().toEpochMilli());
                        item.put("bpm", ((RestingHeartRateRecord) r).getBeatsPerMinute());
                    } else if (r instanceof HeartRateVariabilityRmssdRecord) {
                        item.put("time", ((HeartRateVariabilityRmssdRecord) r).getTime().toEpochMilli());
                        item.put("rmssd", ((HeartRateVariabilityRmssdRecord) r).getHeartRateVariabilityMillis());
                    } else if (r instanceof ActiveCaloriesBurnedRecord) {
                        item.put("calories", Math.round(((ActiveCaloriesBurnedRecord) r).getEnergy().getKilocalories()));
                        item.put("startTime", ((ActiveCaloriesBurnedRecord) r).getStartTime().toEpochMilli());
                        item.put("endTime", ((ActiveCaloriesBurnedRecord) r).getEndTime().toEpochMilli());
                    } else if (r instanceof OxygenSaturationRecord) {
                        item.put("time", ((OxygenSaturationRecord) r).getTime().toEpochMilli());
                        item.put("percentage", ((OxygenSaturationRecord) r).getPercentage().getValue());
                    } else if (r instanceof BloodPressureRecord) {
                        item.put("time", ((BloodPressureRecord) r).getTime().toEpochMilli());
                        item.put("systolic", Math.round(((BloodPressureRecord) r).getSystolic().getMillimetersOfMercury()));
                        item.put("diastolic", Math.round(((BloodPressureRecord) r).getDiastolic().getMillimetersOfMercury()));
                    } else if (r instanceof WeightRecord) {
                        item.put("time", ((WeightRecord) r).getTime().toEpochMilli());
                        item.put("kg", ((WeightRecord) r).getWeight().getKilograms());
                    } else if (r instanceof BodyFatRecord) {
                        item.put("time", ((BodyFatRecord) r).getTime().toEpochMilli());
                        item.put("percentage", ((BodyFatRecord) r).getPercentage().getValue());
                    } else if (r instanceof Vo2MaxRecord) {
                        item.put("time", ((Vo2MaxRecord) r).getTime().toEpochMilli());
                        item.put("vo2", ((Vo2MaxRecord) r).getVo2MillilitersPerMinuteKilogram());
                    } else if (r instanceof BloodGlucoseRecord) {
                        item.put("time", ((BloodGlucoseRecord) r).getTime().toEpochMilli());
                        item.put("mgDl", ((BloodGlucoseRecord) r).getLevel().getMilligramsPerDeciliter());
                    } else if (r instanceof RespiratoryRateRecord) {
                        item.put("time", ((RespiratoryRateRecord) r).getTime().toEpochMilli());
                        item.put("rate", ((RespiratoryRateRecord) r).getRate());
                    }
                    upsertions.put(item);
                }
                res.put("upsertions", upsertions);
                res.put("deletions", deletions);

                call.resolve(res);
            } catch (Exception e) {
                call.reject(e.getMessage(), "failed");
            }
        });
    }

    // Health Connect's own screen for the data apps wrote, where the user can look at and delete
    // what openGym wrote. Without Health Connect (Android 13 and lower), its store page instead.
    @PluginMethod
    public void openSettings(PluginCall call) {
        String status = sdkStatus();
        if ("unsupported".equals(status)) {
            call.reject("Health Connect is not available", "unavailable");
            return;
        }
        try {
            Intent intent = "available".equals(status)
                    ? HealthConnectClient.Companion.getHealthConnectManageDataIntent(getContext(), PROVIDER)
                    : new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + PROVIDER + "&url=healthconnect%3A%2F%2Fonboarding"));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage(), "failed");
        }
    }

    @PluginMethod
    public void getCachedMorningVitals(PluginCall call) {
        try {
            android.content.SharedPreferences prefs = getContext().getSharedPreferences("opengym_health_prefs", android.content.Context.MODE_PRIVATE);
            String raw = prefs.getString("latest_morning_vitals", null);
            JSObject res = new JSObject();
            if (raw != null) {
                res.put("cached", new JSObject(raw));
            } else {
                res.put("cached", null);
            }
            call.resolve(res);
        } catch (Exception e) {
            call.reject(e.getMessage(), "failed");
        }
    }

    @PluginMethod
    public void scheduleBackgroundSync(PluginCall call) {
        if (!supported()) {
            call.reject("Health Connect is not available", "unavailable");
            return;
        }
        try {
            HealthSyncWorker.schedulePeriodicSync(getContext());
            JSObject res = new JSObject();
            res.put("scheduled", true);
            call.resolve(res);
        } catch (Exception e) {
            call.reject(e.getMessage(), "failed");
        }
    }

    private void delete(Class<? extends Record> type, List<String> clientIds) throws InterruptedException {
        for (int from = 0; from < clientIds.size(); from += CHUNK) {
            List<String> part = clientIds.subList(from, Math.min(clientIds.size(), from + CHUNK));
            BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE, (scope, cont) ->
                    client().deleteRecords(JvmClassMappingKt.getKotlinClass(type), Collections.emptyList(), part, cont));
        }
    }

    private static List<String> ids(JSArray array) throws JSONException {
        List<String> out = new ArrayList<>();
        for (int i = 0; i < array.length(); i++) out.add(array.getString(i));
        return out;
    }

    // The offset in force at that moment where the phone is now: what Health Connect shows the
    // session's local time with.
    @RequiresApi(api = Build.VERSION_CODES.O)
    private static ZoneOffset offsetAt(Instant at) {
        return ZoneId.systemDefault().getRules().getOffset(at);
    }

    private void addDataOrigin(JSObject item, Record record) {
        try {
            String packageName = record.getMetadata().getDataOrigin().getPackageName();
            if (packageName != null && !packageName.isEmpty()) {
                item.put("originPackage", packageName);
                try {
                    android.content.pm.ApplicationInfo info = getContext().getPackageManager().getApplicationInfo(packageName, 0);
                    CharSequence label = getContext().getPackageManager().getApplicationLabel(info);
                    if (label != null && !label.toString().isEmpty()) item.put("originName", label.toString());
                } catch (Exception ignored) {}
            }
        } catch (Exception ignored) {}
    }

    @RequiresApi(api = Build.VERSION_CODES.O)
    private static ExerciseSessionRecord session(JSONObject s, long version) throws JSONException {
        Instant start = Instant.ofEpochMilli(s.getLong("start"));
        Instant end = Instant.ofEpochMilli(s.getLong("end"));
        String title = s.optString("title", "");
        String notes = s.optString("notes", "");
        return new ExerciseSessionRecord(
                start, offsetAt(start), end, offsetAt(end),
                Metadata.manualEntry(s.getString("id"), version),
                exerciseType(s.optString("type")),
                title.isEmpty() ? null : title,
                notes.isEmpty() ? null : notes);
    }

    @RequiresApi(api = Build.VERSION_CODES.O)
    private static WeightRecord weight(JSONObject w, long version) throws JSONException {
        Instant time = Instant.ofEpochMilli(w.getLong("time"));
        return new WeightRecord(time, offsetAt(time), Mass.kilograms(w.getDouble("kg")),
                Metadata.manualEntry(w.getString("id"), version));
    }

    @SuppressLint({"RestrictedApi", "UnsafeOptInUsageError"})
    static <T extends Record> List<T> readHealthRecords(
            HealthConnectClient client, ReadRecordsRequest<T> request) throws InterruptedException {
        List<T> records = new ArrayList<>();
        String pageToken = request.getPageToken();
        do {
            ReadRecordsRequest<T> page = new ReadRecordsRequest<>(request.getRecordType(),
                request.getTimeRangeFilter(), request.getDataOriginFilter(), request.getAscendingOrder(),
                request.getPageSize(), pageToken, request.getDeduplicateStrategy());
            ReadRecordsResponse<T> response = BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE,
                (scope, continuation) -> client.readRecords(page, continuation));
            records.addAll(response.getRecords());
            pageToken = response.getPageToken();
        } while (pageToken != null && !pageToken.isEmpty());
        return records;
    }

    @RequiresApi(api = Build.VERSION_CODES.O)
    private static NutritionRecord nutrition(JSONObject n, long version) throws JSONException {
        Instant start = Instant.ofEpochMilli(n.getLong("start"));
        Instant end = Instant.ofEpochMilli(n.optLong("end", n.getLong("start") + 60000L));
        Double kcal = n.has("calories") ? n.getDouble("calories") : null;
        Double protein = n.has("protein") ? n.getDouble("protein") : null;
        Double carbs = n.has("carbs") ? n.getDouble("carbs") : null;
        Double fat = n.has("fat") ? n.getDouble("fat") : null;
        String name = n.optString("name", "Meal");

        return new NutritionRecord(start, offsetAt(start), end, offsetAt(end),
                Metadata.manualEntry(n.getString("id"), version),
                null, null, null, // Biotin, caffeine, calcium
                kcal == null ? null : Energy.kilocalories(kcal),
                null, // Energy from fat
                null, null, null, null, // Chloride through copper
                null, null, null, null, null, // Dietary fiber through iron
                null, null, null, null, null, // Magnesium through niacin
                null, null, null, null, // Pantothenic acid through potassium
                protein == null ? null : Mass.grams(protein),
                null, null, null, null, null, null, // Riboflavin through thiamin
                carbs == null ? null : Mass.grams(carbs),
                fat == null ? null : Mass.grams(fat),
                null, null, // Trans fat and unsaturated fat
                null, null, null, null, null, null, null, null, // Vitamin A through zinc
                name.isEmpty() ? null : name, MealType.MEAL_TYPE_UNKNOWN);
    }

    @RequiresApi(api = Build.VERSION_CODES.O)
    private static HydrationRecord hydration(JSONObject h, long version) throws JSONException {
        Instant start = Instant.ofEpochMilli(h.getLong("start"));
        Instant end = Instant.ofEpochMilli(h.optLong("end", h.getLong("start") + 60000L));
        double liters = h.getDouble("liters");

        return new HydrationRecord(start, offsetAt(start), end, offsetAt(end), Volume.liters(liters),
                Metadata.manualEntry(h.getString("id"), version));
    }

    // The names lib/health-connect.js uses (SESSION_TYPES); anything else is "other".
    private static int exerciseType(String name) {
        switch (name) {
            case "strength_training": return ExerciseSessionRecord.EXERCISE_TYPE_STRENGTH_TRAINING;
            case "walking": return ExerciseSessionRecord.EXERCISE_TYPE_WALKING;
            case "running": return ExerciseSessionRecord.EXERCISE_TYPE_RUNNING;
            case "biking_stationary": return ExerciseSessionRecord.EXERCISE_TYPE_BIKING_STATIONARY;
            case "elliptical": return ExerciseSessionRecord.EXERCISE_TYPE_ELLIPTICAL;
            case "stair_climbing_machine": return ExerciseSessionRecord.EXERCISE_TYPE_STAIR_CLIMBING_MACHINE;
            default: return ExerciseSessionRecord.EXERCISE_TYPE_OTHER_WORKOUT;
        }
    }
}
