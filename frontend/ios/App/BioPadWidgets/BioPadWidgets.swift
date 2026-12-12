import SwiftUI
import WidgetKit

struct BioPadEntry: TimelineEntry {
    let date: Date
    let key: String
    let imageLight: UIImage?
    let imageDark: UIImage?
    let glass: Bool
    let opacity: Double
}

struct BioPadProvider: TimelineProvider {
    let key: String
    static let suite = "group.ch.duartesantos.opengym.widgets"

    func placeholder(in context: Context) -> BioPadEntry {
        BioPadEntry(date: Date(), key: key, imageLight: nil, imageDark: nil, glass: false, opacity: 0.92)
    }

    func getSnapshot(in context: Context, completion: @escaping (BioPadEntry) -> Void) {
        completion(loadEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<BioPadEntry>) -> Void) {
        let entry = loadEntry()
        let next = Calendar.current.date(byAdding: .minute, value: 30, to: Date()) ?? Date()
        completion(Timeline(entries: [entry], policy: .after(next)))
    }

    private func loadEntry() -> BioPadEntry {
        let defaults = UserDefaults(suiteName: Self.suite)
        let glass = defaults?.bool(forKey: "glass") ?? false
        let opacity = defaults?.double(forKey: "opacity") ?? 0.92
        let container = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: Self.suite)
        let dir = container?.appendingPathComponent("biopad_widgets", isDirectory: true)
        let light = dir.flatMap { UIImage(contentsOfFile: $0.appendingPathComponent("\(key)_light.png").path) }
        let dark = dir.flatMap { UIImage(contentsOfFile: $0.appendingPathComponent("\(key)_dark.png").path) }
        return BioPadEntry(date: Date(), key: key, imageLight: light, imageDark: dark, glass: glass, opacity: opacity)
    }
}

struct BioPadImageWidgetView: View {
    @Environment(\.colorScheme) var scheme
    let entry: BioPadEntry
    let fallbackTitle: String

    var body: some View {
        let img = (scheme == .dark ? (entry.imageDark ?? entry.imageLight) : (entry.imageLight ?? entry.imageDark))
        ZStack {
            if let img {
                Image(uiImage: img)
                    .resizable()
                    .scaledToFit()
            } else {
                VStack(spacing: 6) {
                    Text("بیوپاد")
                        .font(.caption.bold())
                        .foregroundColor(Color(red: 0.08, green: 0.36, blue: 0.99))
                    Text(fallbackTitle)
                        .font(.footnote.weight(.semibold))
                        .foregroundColor(.secondary)
                }
            }
        }
        .containerBackground(for: .widget) {
            if ["today", "water", "fasting", "kcal", "meals"].contains(entry.key), img != nil {
                Color.clear
            } else if entry.glass {
                (scheme == .dark ? Color(red: 0.08, green: 0.09, blue: 0.13) : Color.white)
                    .opacity(max(0.35, min(1.0, entry.opacity)))
            } else {
                scheme == .dark ? Color(red: 0.08, green: 0.09, blue: 0.13) : Color(red: 0.96, green: 0.97, blue: 0.98)
            }
        }
    }
}

struct TodayWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "BioPadTodayWidget", provider: BioPadProvider(key: "today")) { entry in
            BioPadImageWidgetView(entry: entry, fallbackTitle: "تمرین امروز")
                .widgetURL(URL(string: "biopad://today"))
        }
        .configurationDisplayName("تمرین امروز بیوپاد")
        .description("عنوان جلسه و عضلات هدف")
        .supportedFamilies([.systemSmall])
    }
}

struct WeekWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "BioPadWeekWidget", provider: BioPadProvider(key: "week")) { entry in
            BioPadImageWidgetView(entry: entry, fallbackTitle: "برنامه هفته")
        }
        .configurationDisplayName("برنامه هفتگی بیوپاد")
        .description("روزهای تمرین‌شدهٔ هفته و هدف")
        .supportedFamilies([.systemMedium])
    }
}

struct StatsWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "BioPadStatsWidget", provider: BioPadProvider(key: "stats")) { entry in
            BioPadImageWidgetView(entry: entry, fallbackTitle: "آمار و استریک")
        }
        .configurationDisplayName("آمار و استریک بیوپاد")
        .description("تداوم روزانه و درصد هدف هفته")
        .supportedFamilies([.systemSmall])
    }
}

struct HeatmapWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "BioPadHeatmapWidget", provider: BioPadProvider(key: "heatmap")) { entry in
            BioPadImageWidgetView(entry: entry, fallbackTitle: "نقشه فعالیت")
        }
        .configurationDisplayName("نقشه فعالیت بیوپاد")
        .description("تقویم استمرار تمرینات")
        .supportedFamilies([.systemMedium])
    }
}

struct BodyWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "BioPadBodyWidget", provider: BioPadProvider(key: "body")) { entry in
            BioPadImageWidgetView(entry: entry, fallbackTitle: "نقشه بدن")
        }
        .configurationDisplayName("نقشه بدن بیوپاد")
        .description("شدت درگیری عضلات در ۷ روز اخیر")
        .supportedFamilies([.systemMedium])
    }
}

struct MusclesWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "BioPadMusclesWidget", provider: BioPadProvider(key: "muscles")) { entry in
            BioPadImageWidgetView(entry: entry, fallbackTitle: "ریکاوری عضلات")
        }
        .configurationDisplayName("ریکاوری عضلات بیوپاد")
        .description("وضعیت ریکاوری عضلات کلیدی")
        .supportedFamilies([.systemMedium])
    }
}

struct FastingWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "BioPadFastingWidget", provider: BioPadProvider(key: "fasting")) { entry in
            BioPadImageWidgetView(entry: entry, fallbackTitle: "فستینگ")
                .widgetURL(URL(string: "biopad://fasting"))
        }.configurationDisplayName("فستینگ بیوپاد").description("وضعیت و زمان پایان فست").supportedFamilies([.systemMedium])
    }
}

struct MealsWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "BioPadMealsWidget", provider: BioPadProvider(key: "meals")) { entry in
            BioPadImageWidgetView(entry: entry, fallbackTitle: "وعده‌های امروز")
                .widgetURL(URL(string: "biopad://meal"))
        }.configurationDisplayName("وعده‌های بیوپاد").description("وعده‌ها و کالری ثبت‌شده امروز").supportedFamilies([.systemMedium])
    }
}

@main
struct BioPadWidgetBundle: WidgetBundle {
    var body: some Widget {
        FastingWidget()
        MealsWidget()
        TodayWidget()
        WeekWidget()
        StatsWidget()
        HeatmapWidget()
        BodyWidget()
        MusclesWidget()
        WaterWidget()
        ProteinWidget()
        KcalWidget()
        if #available(iOS 16.2, *) {
            WorkoutLiveActivity()
        }
    }
}
