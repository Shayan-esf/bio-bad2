package ch.duartesantos.opengym;

public class MusclesWidgetProvider extends BioPadWidgetBase {
    @Override
    protected String widgetKey() { return "muscles"; }
    @Override
    protected String targetRoute() { return "/muscles"; }
}
