package ch.duartesantos.opengym;

public class MealsWidgetProvider extends BioPadWidgetBase {
    @Override protected String widgetKey() { return "meals"; }
    @Override protected String targetRoute() { return "/widget/meal"; }
}
