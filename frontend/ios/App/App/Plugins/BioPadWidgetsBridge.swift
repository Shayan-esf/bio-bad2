import Foundation
import Capacitor
import WidgetKit

@objc(BioPadWidgetsPlugin)
public class BioPadWidgetsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BioPadWidgetsPlugin"
    public let jsName = "BioPadWidgets"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "sync", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "canPin", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pin", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "consumePending", returnType: CAPPluginReturnPromise),
    ]

    static let suiteName = "group.ch.duartesantos.opengym.widgets"

    @objc func sync(_ call: CAPPluginCall) {
        guard let defaults = UserDefaults(suiteName: Self.suiteName) else {
            call.resolve()
            return
        }
        defaults.set(call.getString("schedule") ?? "{}", forKey: "schedule")
        defaults.set(call.getString("snapshot") ?? "{}", forKey: "snapshot")
        defaults.set(call.getBool("glass") ?? false, forKey: "glass")
        defaults.set(call.getDouble("opacity") ?? 0.92, forKey: "opacity")
        defaults.set(call.getInt("waterMl") ?? 0, forKey: "water_ml")
        defaults.set(call.getInt("waterGoalMl") ?? 2500, forKey: "water_goal_ml")
        defaults.set(call.getInt("proteinG") ?? 0, forKey: "protein_g")
        defaults.set(call.getInt("proteinGoalG") ?? 140, forKey: "protein_goal_g")
        defaults.set(call.getString("day") ?? "", forKey: "day")
        defaults.set(call.getBool("isFa") ?? true, forKey: "is_fa")

        if let container = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: Self.suiteName) {
            let dir = container.appendingPathComponent("biopad_widgets", isDirectory: true)
            try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
            saveImages(dir: dir, map: call.getObject("imagesLight"), suffix: "light")
            saveImages(dir: dir, map: call.getObject("imagesDark"), suffix: "dark")
        }

        if #available(iOS 14.0, *) {
            WidgetCenter.shared.reloadAllTimelines()
        }
        call.resolve()
    }

    @objc func canPin(_ call: CAPPluginCall) {
        call.resolve(["supported": false])
    }

    @objc func pin(_ call: CAPPluginCall) {
        call.resolve(["requested": false, "reason": "ios_widget_gallery"])
    }

    @objc func consumePending(_ call: CAPPluginCall) {
        guard let defaults = UserDefaults(suiteName: Self.suiteName) else {
            call.resolve(["entries": []])
            return
        }
        let raw = defaults.string(forKey: "pending_nutrition_logs") ?? ""
        var entries: [[String: Any]] = []
        if !raw.isEmpty {
            for item in raw.split(separator: ";") {
                let parts = item.split(separator: ",")
                if parts.count == 3 {
                    entries.append([
                        "kind": String(parts[0]),
                        "day": String(parts[1]),
                        "amount": Int(parts[2]) ?? (parts[0] == "water" ? 250 : 24),
                    ])
                }
            }
            defaults.removeObject(forKey: "pending_nutrition_logs")
        }
        call.resolve(["entries": entries])
    }

    private func saveImages(dir: URL, map: JSObject?, suffix: String) {
        guard let map = map else { return }
        for (key, value) in map {
            guard let dataUrl = value as? String else { continue }
            let b64 = dataUrl.components(separatedBy: ",").last ?? dataUrl
            if let data = Data(base64Encoded: b64) {
                let out = dir.appendingPathComponent("\(key)_\(suffix).png")
                try? data.write(to: out, options: .atomic)
            }
        }
    }
}
