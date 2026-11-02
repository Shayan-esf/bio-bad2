package ch.duartesantos.opengym;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import android.util.Log;
import androidx.annotation.NonNull;
import androidx.health.connect.client.HealthConnectClient;
import androidx.health.connect.client.PermissionController;
import androidx.health.connect.client.records.HeartRateVariabilityRmssdRecord;
import androidx.health.connect.client.records.RestingHeartRateRecord;
import androidx.health.connect.client.records.SleepSessionRecord;
import androidx.health.connect.client.records.StepsRecord;
import androidx.health.connect.client.records.OxygenSaturationRecord;
import androidx.health.connect.client.records.BloodPressureRecord;
import androidx.health.connect.client.request.ReadRecordsRequest;
import androidx.health.connect.client.time.TimeRangeFilter;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import kotlin.coroutines.EmptyCoroutineContext;
import kotlin.jvm.JvmClassMappingKt;
import kotlinx.coroutines.BuildersKt;
import org.json.JSONObject;

/**
 * HealthSyncWorker
 * Background WorkManager worker for silent morning recovery and vitals telemetry sync.
 */
public class HealthSyncWorker extends Worker {

    private static final String TAG = "HealthSyncWorker";
    private static final String WORK_NAME = "opengym_morning_health_sync";
    private static final String PROVIDER = "com.google.android.apps.healthdata";
    private static final String PREFS_NAME = "opengym_health_prefs";

    public HealthSyncWorker(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    @NonNull
    @Override
    public Result doWork() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
            return Result.success();
        }

        try {
            Context ctx = getApplicationContext();
            int sdkStatus = HealthConnectClient.Companion.getSdkStatus(ctx, PROVIDER);
            if (sdkStatus != HealthConnectClient.SDK_AVAILABLE) {
                return Result.success();
            }

            HealthConnectClient client = HealthConnectClient.Companion.getOrCreate(ctx, PROVIDER);
            PermissionController pc = client.getPermissionController();

            @SuppressWarnings("unchecked")
            Set<String> granted = (Set<String>) BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE,
                (scope, cont) -> pc.getGrantedPermissions(cont));

            if (granted == null || !granted.contains("android.permission.health.READ_SLEEP")) {
                Log.d(TAG, "Background sync skipped: READ_SLEEP not granted.");
                return Result.success();
            }

            long now = System.currentTimeMillis();
            long dayStart = now - 86400000L;
            TimeRangeFilter filter = TimeRangeFilter.between(Instant.ofEpochMilli(dayStart), Instant.ofEpochMilli(now));

            JSONObject payload = new JSONObject();
            payload.put("syncedAt", now);

            // Read Sleep Sessions
            try {
                ReadRecordsRequest<SleepSessionRecord> sleepReq = new ReadRecordsRequest<>(
                    JvmClassMappingKt.getKotlinClass(SleepSessionRecord.class),
                    filter, Collections.emptySet(), true, 10, null);
                List<SleepSessionRecord> sleepList = BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE,
                    (scope, cont) -> client.readRecords(sleepReq, cont)).getRecords();
                if (!sleepList.isEmpty()) {
                    SleepSessionRecord latest = sleepList.get(sleepList.size() - 1);
                    long durationMins = (latest.getEndTime().toEpochMilli() - latest.getStartTime().toEpochMilli()) / 60000L;
                    payload.put("sleepMinutes", durationMins);
                }
            } catch (Exception ignored) {}

            // Read Resting Heart Rate
            try {
                ReadRecordsRequest<RestingHeartRateRecord> rhrReq = new ReadRecordsRequest<>(
                    JvmClassMappingKt.getKotlinClass(RestingHeartRateRecord.class),
                    filter, Collections.emptySet(), true, 10, null);
                List<RestingHeartRateRecord> rhrList = BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE,
                    (scope, cont) -> client.readRecords(rhrReq, cont)).getRecords();
                if (!rhrList.isEmpty()) {
                    payload.put("restingHeartRate", rhrList.get(rhrList.size() - 1).getBeatsPerMinute());
                }
            } catch (Exception ignored) {}

            // Read HRV RMSSD
            try {
                ReadRecordsRequest<HeartRateVariabilityRmssdRecord> hrvReq = new ReadRecordsRequest<>(
                    JvmClassMappingKt.getKotlinClass(HeartRateVariabilityRmssdRecord.class),
                    filter, Collections.emptySet(), true, 10, null);
                List<HeartRateVariabilityRmssdRecord> hrvList = BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE,
                    (scope, cont) -> client.readRecords(hrvReq, cont)).getRecords();
                if (!hrvList.isEmpty()) {
                    payload.put("hrvRmssd", Math.round(hrvList.get(hrvList.size() - 1).getHeartRateVariabilityMillis()));
                }
            } catch (Exception ignored) {}

            // Read Oxygen Saturation (SpO2)
            try {
                ReadRecordsRequest<OxygenSaturationRecord> spo2Req = new ReadRecordsRequest<>(
                    JvmClassMappingKt.getKotlinClass(OxygenSaturationRecord.class),
                    filter, Collections.emptySet(), true, 10, null);
                List<OxygenSaturationRecord> spo2List = BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE,
                    (scope, cont) -> client.readRecords(spo2Req, cont)).getRecords();
                if (!spo2List.isEmpty()) {
                    payload.put("oxygenSaturation", spo2List.get(spo2List.size() - 1).getPercentage().getValue());
                }
            } catch (Exception ignored) {}

            // Read Blood Pressure
            try {
                ReadRecordsRequest<BloodPressureRecord> bpReq = new ReadRecordsRequest<>(
                    JvmClassMappingKt.getKotlinClass(BloodPressureRecord.class),
                    filter, Collections.emptySet(), true, 10, null);
                List<BloodPressureRecord> bpList = BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE,
                    (scope, cont) -> client.readRecords(bpReq, cont)).getRecords();
                if (!bpList.isEmpty()) {
                    BloodPressureRecord latestBp = bpList.get(bpList.size() - 1);
                    payload.put("bloodPressureSystolic", Math.round(latestBp.getSystolic().getMillimetersOfMercury()));
                    payload.put("bloodPressureDiastolic", Math.round(latestBp.getDiastolic().getMillimetersOfMercury()));
                }
            } catch (Exception ignored) {}

            // Cache in SharedPreferences for instantaneous UI load
            SharedPreferences prefs = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit().putString("latest_morning_vitals", payload.toString()).apply();
            Log.d(TAG, "Background morning vitals synced successfully: " + payload);

            return Result.success();
        } catch (Exception e) {
            Log.e(TAG, "Background sync failed: " + e.getMessage());
            return Result.retry();
        }
    }

    /**
     * Schedules periodic background sync every 6 hours with device idle & battery friendly constraints.
     */
    public static void schedulePeriodicSync(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) return;

        Constraints constraints = new Constraints.Builder()
            .setRequiresBatteryNotLow(true)
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build();

        PeriodicWorkRequest syncRequest = new PeriodicWorkRequest.Builder(HealthSyncWorker.class, 6, TimeUnit.HOURS)
            .setConstraints(constraints)
            .build();

        WorkManager.getInstance(context).enqueueUniquePeriodicWork(
            WORK_NAME,
            ExistingPeriodicWorkPolicy.KEEP,
            syncRequest
        );
        Log.d(TAG, "Periodic Health Connect background sync scheduled.");
    }
}
