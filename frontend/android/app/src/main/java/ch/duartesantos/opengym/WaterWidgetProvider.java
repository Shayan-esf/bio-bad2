package ch.duartesantos.opengym;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class WaterWidgetProvider extends BioPadWidgetBase {
    @Override
    protected String widgetKey() {
        return "water";
    }

    @Override
    protected String targetRoute() {
        return "/hydration";
    }

    @Override
    protected int layoutRes() {
        return R.layout.widget_vessel;
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent != null && ACTION_ADD_WATER.equals(intent.getAction())) {
            hapticTick(context);
            appendPendingLog(context, "water", 250);
            SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            int next = prefs.getInt("water_ml", 0) + 250;
            int goal = prefs.getInt("water_goal_ml", 2500);
            prefs.edit().putInt("water_ml", next).apply();
            saveInstantVesselBitmaps(context, true, next, goal);
            refreshClass(context, WaterWidgetProvider.class);
            return;
        }
        super.onReceive(context, intent);
    }

    @Override
    protected void onBindExtras(Context context, RemoteViews rv, SharedPreferences prefs) {
        Intent add = new Intent(context, WaterWidgetProvider.class).setAction(ACTION_ADD_WATER);
        PendingIntent pi = PendingIntent.getBroadcast(
                context,
                601,
                add,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
        );
        rv.setOnClickPendingIntent(R.id.widget_quick_add, pi);
    }
}
