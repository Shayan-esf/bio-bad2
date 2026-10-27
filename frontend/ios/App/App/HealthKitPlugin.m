#import <Foundation/Foundation.h>
#import <Capacitor/Capacitor.h>

CAP_PLUGIN(HealthKitPlugin, "HealthKit",
    CAP_PLUGIN_METHOD(status, CAPPluginReturnPromise);
    CAP_PLUGIN_METHOD(requestPermissions, CAPPluginReturnPromise);
    CAP_PLUGIN_METHOD(readDailyAggregates, CAPPluginReturnPromise);
    CAP_PLUGIN_METHOD(readVitals, CAPPluginReturnPromise);
    CAP_PLUGIN_METHOD(readSleep, CAPPluginReturnPromise);
    CAP_PLUGIN_METHOD(readProfile, CAPPluginReturnPromise);
    CAP_PLUGIN_METHOD(readWorkoutHistory, CAPPluginReturnPromise);
    CAP_PLUGIN_METHOD(writeWorkout, CAPPluginReturnPromise);
    CAP_PLUGIN_METHOD(openSettings, CAPPluginReturnPromise);
)
