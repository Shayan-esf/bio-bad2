package ch.duartesantos.opengym;

import android.content.Context;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "LiveWorkout")
public class LiveWorkoutPlugin extends Plugin {
    private static LiveWorkoutPlugin instance;

    @Override
    public void load() {
        instance = this;
        super.load();
    }

    public static void emitAction(String id) {
        if (instance == null) return;
        JSObject data = new JSObject();
        data.put("id", id);
        instance.notifyListeners("liveAction", data);
    }

    @PluginMethod
    public void update(PluginCall call) {
        Context ctx = getContext();
        if (ctx == null) {
            call.reject("no context");
            return;
        }
        LiveWorkoutNotifier.update(ctx.getApplicationContext(), call.getData());
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        Context ctx = getContext();
        if (ctx != null) LiveWorkoutNotifier.stop(ctx.getApplicationContext());
        call.resolve();
    }
}
