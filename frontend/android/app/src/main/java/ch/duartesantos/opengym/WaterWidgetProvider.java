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
            int amount = intent.getBooleanExtra("bottle", false) ? 500 : 250;
            appendPendingLog(context, "water", amount);
            SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            String day = todayStamp();
            int next = (day.equals(prefs.getString("water_day", prefs.getString("day", "")))
                    ? prefs.getInt("water_ml", 0) : 0) + amount;
            int goal = prefs.getInt("water_goal_ml", 2500);
            prefs.edit().putString("water_day", day).putInt("water_ml", next).apply();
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
        rv.setViewVisibility(R.id.widget_quick_add, android.view.View.GONE);
        rv.setViewVisibility(R.id.water_actions, android.view.View.VISIBLE);
        rv.setOnClickPendingIntent(R.id.water_glass, pi);
        rv.setOnClickPendingIntent(R.id.water_bottle, PendingIntent.getBroadcast(context, 603,
                add.putExtra("bottle", true), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
    }
}
