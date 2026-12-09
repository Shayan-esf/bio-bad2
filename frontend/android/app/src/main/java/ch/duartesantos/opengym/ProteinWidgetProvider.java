package ch.duartesantos.opengym;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class ProteinWidgetProvider extends BioPadWidgetBase {
    @Override
    protected String widgetKey() {
        return "protein";
    }

    @Override
    protected String targetRoute() {
        return "/nutrition";
    }

    @Override
    protected int layoutRes() {
        return R.layout.widget_vessel;
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent != null && ACTION_ADD_PROTEIN.equals(intent.getAction())) {
            hapticTick(context);
            appendPendingLog(context, "protein", 24);
            SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            int next = prefs.getInt("protein_g", 0) + 24;
            int goal = prefs.getInt("protein_goal_g", 140);
            prefs.edit().putInt("protein_g", next).apply();
            saveInstantVesselBitmaps(context, false, next, goal);
            refreshClass(context, ProteinWidgetProvider.class);
            return;
        }
        super.onReceive(context, intent);
    }

    @Override
    protected void onBindExtras(Context context, RemoteViews rv, SharedPreferences prefs) {
        Intent add = new Intent(context, ProteinWidgetProvider.class).setAction(ACTION_ADD_PROTEIN);
        PendingIntent pi = PendingIntent.getBroadcast(
                context,
                602,
                add,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
        );
        rv.setOnClickPendingIntent(R.id.widget_quick_add, pi);
    }
}
