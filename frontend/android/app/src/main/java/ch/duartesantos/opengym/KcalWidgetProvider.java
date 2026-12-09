package ch.duartesantos.opengym;

public class KcalWidgetProvider extends BioPadWidgetBase {
    @Override
    protected String widgetKey() { return "kcal"; }
    @Override
    protected String targetRoute() { return "/calorie-counter"; }
}
