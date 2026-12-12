package ch.duartesantos.opengym;

public class TodayWidgetProvider extends BioPadWidgetBase {
    @Override
    protected String widgetKey() { return "today"; }
    @Override
    protected String targetRoute() { return "/widget/today"; }
}
