import ActivityKit
import SwiftUI
import WidgetKit

@available(iOS 16.2, *)
struct WorkoutLiveActivity: Widget {
    private let brandBlue = Color(red: 21 / 255, green: 93 / 255, blue: 252 / 255)
    private let activeGreen = Color(red: 34 / 255, green: 197 / 255, blue: 94 / 255)
    private let pauseAmber = Color(red: 245 / 255, green: 158 / 255, blue: 11 / 255)

    var body: some WidgetConfiguration {
        ActivityConfiguration(for: WorkoutActivityAttributes.self) { context in
            let accent = context.state.paused ? pauseAmber : (context.state.restEnd != nil ? activeGreen : brandBlue)
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Text(context.state.title)
                        .font(.headline.bold())
                        .lineLimit(1)
                    Spacer()
                    if let restEnd = context.state.restEnd, !context.state.paused, restEnd > Date() {
                        Text(timerInterval: Date()...restEnd, countsDown: true)
                            .font(.headline.monospacedDigit().bold())
                            .foregroundColor(accent)
                    } else {
                        Text(context.state.chip)
                            .font(.subheadline.bold())
                            .foregroundColor(accent)
                    }
                }
                Text(context.state.detail)
                    .font(.caption)
                    .foregroundColor(.secondary)
                ProgressView(value: Double(context.state.progress), total: Double(max(1, context.state.totalSets)))
                    .tint(accent)
                if !context.state.next.isEmpty {
                    Text(context.state.next)
                        .font(.caption2)
                        .foregroundColor(.secondary)
                        .lineLimit(1)
                }
            }
            .padding(14)
            .activityBackgroundTint(Color(red: 0.08, green: 0.09, blue: 0.13))
            .activitySystemActionForegroundColor(.white)
        } dynamicIsland: { context in
            let accent = context.state.paused ? pauseAmber : (context.state.restEnd != nil ? activeGreen : brandBlue)
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    Text(context.state.title)
                        .font(.subheadline.bold())
                        .lineLimit(1)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    if let restEnd = context.state.restEnd, !context.state.paused, restEnd > Date() {
                        Text(timerInterval: Date()...restEnd, countsDown: true)
                            .font(.subheadline.monospacedDigit().bold())
                            .foregroundColor(accent)
                    } else {
                        Text(context.state.chip)
                            .font(.subheadline.bold())
                            .foregroundColor(accent)
                    }
                }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack(alignment: .leading, spacing: 6) {
                        Text(context.state.detail)
                            .font(.caption)
                            .foregroundColor(.secondary)
                        ProgressView(value: Double(context.state.progress), total: Double(max(1, context.state.totalSets)))
                            .tint(accent)
                    }
                }
            } compactLeading: {
                Image(systemName: "dumbbell.fill")
                    .foregroundColor(accent)
            } compactTrailing: {
                if let restEnd = context.state.restEnd, !context.state.paused, restEnd > Date() {
                    Text(timerInterval: Date()...restEnd, countsDown: true)
                        .font(.caption2.monospacedDigit().bold())
                        .foregroundColor(accent)
                } else {
                    Text(context.state.chip)
                        .font(.caption2.bold())
                        .foregroundColor(accent)
                }
            } minimal: {
                Image(systemName: "dumbbell.fill")
                    .foregroundColor(accent)
            }
        }
    }
}
