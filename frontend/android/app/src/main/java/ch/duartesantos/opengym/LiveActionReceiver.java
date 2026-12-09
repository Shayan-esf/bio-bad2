package ch.duartesantos.opengym;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class LiveActionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        String id = intent.getStringExtra("id");
        if (id == null || id.isEmpty()) return;
        if ("open".equals(id)) {
            Intent open = new Intent(context, MainActivity.class);
            open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            open.putExtra(BioPadWidgetBase.OPEN_ROUTE_EXTRA, "/workout");
            context.startActivity(open);
            return;
        }
        LiveWorkoutPlugin.emitAction(id);
    }
}
