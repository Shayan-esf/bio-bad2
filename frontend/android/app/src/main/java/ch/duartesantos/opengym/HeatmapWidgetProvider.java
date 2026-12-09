package ch.duartesantos.opengym;

public class HeatmapWidgetProvider extends BioPadWidgetBase {
    @Override
    protected String widgetKey() { return "heatmap"; }
    @Override
    protected String targetRoute() { return "/stats"; }
}
