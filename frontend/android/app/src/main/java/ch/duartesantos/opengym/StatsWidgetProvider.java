package ch.duartesantos.opengym;

public class StatsWidgetProvider extends BioPadWidgetBase {
    @Override
    protected String widgetKey() { return "stats"; }
    @Override
    protected String targetRoute() { return "/stats"; }
}
