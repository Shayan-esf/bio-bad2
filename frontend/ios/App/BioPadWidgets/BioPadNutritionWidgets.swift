import AppIntents
import SwiftUI
import WidgetKit

@available(iOS 17.0, *)
struct QuickAddNutritionIntent: AppIntent {
    static var title: LocalizedStringResource = "ثبت سریع تغذیه بیوپاد"

    @Parameter(title: "Kind")
    var kind: String

    @Parameter(title: "Amount")
    var amount: Int

    init() {
        self.kind = "water"
        self.amount = 250
    }

    init(kind: String, amount: Int) {
        self.kind = kind
        self.amount = amount
    }

    func perform() async throws -> some IntentResult {
        if let defaults = UserDefaults(suiteName: BioPadProvider.suite) {
            let df = DateFormatter()
            df.dateFormat = "yyyy-MM-dd"
            let day = df.string(from: Date())
            let prev = defaults.string(forKey: "pending_nutrition_logs") ?? ""
            let entry = "\(kind),\(day),\(amount)"
            defaults.set(prev.isEmpty ? entry : "\(prev);\(entry)", forKey: "pending_nutrition_logs")
            if kind == "water" {
                defaults.set(defaults.integer(forKey: "water_ml") + amount, forKey: "water_ml")
            } else {
                defaults.set(defaults.integer(forKey: "protein_g") + amount, forKey: "protein_g")
            }
        }
        WidgetCenter.shared.reloadAllTimelines()
        return .result()
    }
}

struct WaterWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "BioPadWaterWidget", provider: BioPadProvider(key: "water")) { entry in
            ZStack(alignment: .bottom) {
                BioPadImageWidgetView(entry: entry, fallbackTitle: "آب روزانه")
                if #available(iOS 17.0, *) {
                    GeometryReader { geo in
                        HStack(spacing: 0) {
                            Button(intent: QuickAddNutritionIntent(kind: "water", amount: 500)) {
                                Color.clear.frame(width: geo.size.width * 0.44, height: 44).contentShape(Rectangle())
                            }.accessibilityLabel("ثبت بطری ۵۰۰ میلی‌لیتر")
                            Button(intent: QuickAddNutritionIntent(kind: "water", amount: 250)) {
                                Color.clear.frame(width: geo.size.width * 0.56, height: 44).contentShape(Rectangle())
                            }.accessibilityLabel("ثبت لیوان ۲۵۰ میلی‌لیتر")
                        }
                        .environment(\.layoutDirection, .leftToRight)
                        .buttonStyle(.plain)
                    }.frame(height: 44)
                }
            }
        }
        .configurationDisplayName("آب روزانه بیوپاد")
        .description("ثبت لیوان ۲۵۰ یا بطری ۵۰۰ میلی‌لیتری")
        .supportedFamilies([.systemMedium])
    }
}

struct ProteinWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "BioPadProteinWidget", provider: BioPadProvider(key: "protein")) { entry in
            ZStack(alignment: .bottom) {
                BioPadImageWidgetView(entry: entry, fallbackTitle: "پروتئین")
                if #available(iOS 17.0, *) {
                    Button(intent: QuickAddNutritionIntent(kind: "protein", amount: 24)) {
                        Color.clear.frame(height: 36)
                    }
                    .buttonStyle(.plain)
                }
            }
        }
        .configurationDisplayName("پروتئین بیوپاد")
        .description("ثبت سریع ۲۴ گرم پروتئین از هوم‌اسکرین")
        .supportedFamilies([.systemSmall])
    }
}

struct KcalWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "BioPadKcalWidget", provider: BioPadProvider(key: "kcal")) { entry in
            BioPadImageWidgetView(entry: entry, fallbackTitle: "کالری و ماکرو")
                .widgetURL(URL(string: "biopad://calories"))
        }
        .configurationDisplayName("کالری و ماکرو بیوپاد")
        .description("پیگیری کالری، پروتئین، کرب و چربی")
        .supportedFamilies([.systemMedium])
    }
}
