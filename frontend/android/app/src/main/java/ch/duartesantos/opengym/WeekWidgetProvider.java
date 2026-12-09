package ch.duartesantos.opengym;

public class WeekWidgetProvider extends BioPadWidgetBase {
    @Override
    protected String widgetKey() { return "week"; }
    @Override
    protected String targetRoute() { return "/plan"; }
}
