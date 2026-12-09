import ActivityKit
import Capacitor
import Foundation

@objc(LiveActivityPlugin)
public class LiveActivityPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "LiveActivityPlugin"
    public let jsName = "LiveActivity"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "end", returnType: CAPPluginReturnPromise),
    ]

    @objc func update(_ call: CAPPluginCall) {
        guard #available(iOS 16.2, *) else {
            call.resolve()
            return
        }
        guard ActivityAuthorizationInfo().areActivitiesEnabled else {
            call.resolve()
            return
        }

        let startedMs = call.getDouble("startedAt") ?? (Date().timeIntervalSince1970 * 1000)
        let restEndMs = call.getDouble("restEnd") ?? 0
        let resting = call.getBool("resting") ?? false

        let state = WorkoutActivityAttributes.ContentState(
            title: call.getString("title") ?? "BioPad",
            detail: call.getString("detail") ?? "",
            next: call.getString("next") ?? "",
            chip: call.getString("chip") ?? "",
            progress: call.getInt("progress") ?? 0,
            totalSets: max(1, call.getInt("totalSets") ?? 1),
            restEnd: (resting && restEndMs > 0) ? Date(timeIntervalSince1970: restEndMs / 1000) : nil,
            restLabel: call.getString("restLabel") ?? "استراحت",
            paused: call.getBool("paused") ?? false,
            isFa: call.getBool("isFa") ?? true
        )

        Task {
            if let current = Activity<WorkoutActivityAttributes>.activities.first {
                await current.update(ActivityContent(state: state, staleDate: nil))
            } else {
                let attrs = WorkoutActivityAttributes(startedAt: Date(timeIntervalSince1970: startedMs / 1000))
                _ = try? Activity<WorkoutActivityAttributes>.request(
                    attributes: attrs,
                    content: ActivityContent(state: state, staleDate: nil),
                    pushType: nil
                )
            }
            call.resolve()
        }
    }

    @objc func end(_ call: CAPPluginCall) {
        guard #available(iOS 16.2, *) else {
            call.resolve()
            return
        }
        Task {
            for act in Activity<WorkoutActivityAttributes>.activities {
                await act.end(nil, dismissalPolicy: .immediate)
            }
            call.resolve()
        }
    }
}
