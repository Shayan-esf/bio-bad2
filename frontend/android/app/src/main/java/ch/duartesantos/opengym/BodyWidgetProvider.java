package ch.duartesantos.opengym;

public class BodyWidgetProvider extends BioPadWidgetBase {
    @Override
    protected String widgetKey() { return "body"; }
    @Override
    protected String targetRoute() { return "/muscles"; }
}
