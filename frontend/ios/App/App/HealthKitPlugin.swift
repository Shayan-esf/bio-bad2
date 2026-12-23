import Foundation
import Capacitor
import HealthKit
import UIKit

class BioPadBridgeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(PrintPlugin())
        bridge?.registerPluginInstance(HealthKitPlugin())
        bridge?.registerPluginInstance(BioPadWidgetsPlugin())
        bridge?.registerPluginInstance(LiveActivityPlugin())
    }
}

/**
 * HealthKitPlugin for BioPad iOS shell.
 * Provides bidirectional sync with Apple HealthKit (vitals, sleep analysis, and workouts).
 */
@objc(HealthKitPlugin)
public class HealthKitPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "HealthKitPlugin"
    public let jsName = "HealthKit"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestPermissions", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "readDailyAggregates", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "readVitals", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "readSleep", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "readProfile", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "readWorkoutHistory", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "writeWorkout", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openSettings", returnType: CAPPluginReturnPromise)
    ]
    private let healthStore = HKHealthStore()

    // Supported quantity types
    private let stepCountType = HKQuantityType.quantityType(forIdentifier: .stepCount)!
    private let activeEnergyType = HKQuantityType.quantityType(forIdentifier: .activeEnergyBurned)!
    private let basalEnergyType = HKQuantityType.quantityType(forIdentifier: .basalEnergyBurned)!
    private let exerciseTimeType = HKQuantityType.quantityType(forIdentifier: .appleExerciseTime)!
    private let distanceType = HKQuantityType.quantityType(forIdentifier: .distanceWalkingRunning)!
    private let bodyMassType = HKQuantityType.quantityType(forIdentifier: .bodyMass)!
    private let heightType = HKQuantityType.quantityType(forIdentifier: .height)!
    private let dateOfBirthType = HKCharacteristicType.characteristicType(forIdentifier: .dateOfBirth)!
    private let biologicalSexType = HKCharacteristicType.characteristicType(forIdentifier: .biologicalSex)!
    private let sleepType = HKCategoryType.categoryType(forIdentifier: .sleepAnalysis)!
    private let workoutType = HKObjectType.workoutType()

    @objc func status(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else {
            call.resolve([
                "available": false,
                "granted": false
            ])
            return
        }

        // Check write authorization for workouts
        let writeStatus = healthStore.authorizationStatus(for: workoutType)
        let isGranted = writeStatus == .sharingAuthorized

        call.resolve([
            "available": true,
            "granted": isGranted,
            "skinTemperatureSupported": vitalTypes["skinTemperature"] != nil
        ])
    }

    @objc func requestPermissions(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else {
            call.reject("HealthKit not available on this device")
            return
        }

        var readTypes: Set<HKObjectType> = [
            stepCountType, activeEnergyType, basalEnergyType, distanceType, exerciseTimeType,
            heightType, dateOfBirthType, biologicalSexType, sleepType, workoutType
        ]
        for spec in vitalTypes.values {
            if let type = HKObjectType.quantityType(forIdentifier: spec.0) { readTypes.insert(type) }
        }
        for identifier in [HKQuantityTypeIdentifier.bloodPressureSystolic, .bloodPressureDiastolic] {
            if let type = HKObjectType.quantityType(forIdentifier: identifier) { readTypes.insert(type) }
        }
        if let flow = HKObjectType.categoryType(forIdentifier: .menstrualFlow) { readTypes.insert(flow) }

        let writeTypes: Set<HKSampleType> = [
            workoutType
        ]

        healthStore.requestAuthorization(toShare: writeTypes, read: readTypes) { success, error in
            if let error = error {
                call.reject("Authorization request failed: \(error.localizedDescription)")
                return
            }
            call.resolve([
                "granted": success
            ])
        }
    }

    @objc func readDailyAggregates(_ call: CAPPluginCall) {
        let (start, end) = parseDates(call)
        let predicate = HKQuery.predicateForSamples(withStart: start, end: end, options: [])
        let group = DispatchGroup()
        var result: [String: Any] = [:]
        let quantities: [(String, HKQuantityType, HKUnit)] = [
            ("steps", stepCountType, .count()), ("distanceMeters", distanceType, .meter()),
            ("activeCalories", activeEnergyType, .kilocalorie()),
            ("basalCalories", basalEnergyType, .kilocalorie()),
            ("activeMinutes", exerciseTimeType, .minute())
        ]

        for (key, type, unit) in quantities {
            group.enter()
            querySum(quantityType: type, unit: unit, predicate: predicate) { value in
                DispatchQueue.main.async {
                    if let value = value { result[key] = value }
                    group.leave()
                }
            }
        }

        if call.getBool("includeHourlySteps") == true {
            group.enter()
            let anchor = Calendar.current.dateInterval(of: .hour, for: start)?.start ?? start
            let query = HKStatisticsCollectionQuery(quantityType: stepCountType,
                quantitySamplePredicate: predicate, options: .cumulativeSum,
                anchorDate: anchor, intervalComponents: DateComponents(hour: 1))
            query.initialResultsHandler = { _, collection, _ in
                var rows: [[String: Any]] = []
                collection?.enumerateStatistics(from: start, to: end) { bucket, _ in
                    if let quantity = bucket.sumQuantity(), bucket.startDate < end {
                        rows.append(["time": bucket.startDate.timeIntervalSince1970 * 1000,
                                     "steps": quantity.doubleValue(for: .count())])
                    }
                }
                let hourlySteps = rows
                DispatchQueue.main.async {
                    result["hourlySteps"] = hourlySteps
                    group.leave()
                }
            }
            healthStore.execute(query)
        }

        group.notify(queue: .main) {
            if let basal = result["basalCalories"] as? Double {
                result["totalCalories"] = basal + ((result["activeCalories"] as? Double) ?? 0)
            }
            call.resolve(result)
        }
    }

    private var vitalTypes: [String: (HKQuantityTypeIdentifier, HKUnit, String)] {
        let bpm = HKUnit.count().unitDivided(by: .minute())
        let kg = HKUnit.gramUnit(with: .kilo)
        let oxygenUptake = HKUnit.literUnit(with: .milli).unitDivided(by: kg.unitMultiplied(by: .minute()))
        let glucose = HKUnit.gramUnit(with: .milli).unitDivided(by: .literUnit(with: .deci))
        var types: [String: (HKQuantityTypeIdentifier, HKUnit, String)] = [
            "heartRate": (.heartRate, bpm, "bpm"),
            "restingHeartRate": (.restingHeartRate, bpm, "bpm"),
            "hrv": (.heartRateVariabilitySDNN, .secondUnit(with: .milli), "sdnn"),
            "oxygenSaturation": (.oxygenSaturation, .percent(), "percentage"),
            "weight": (.bodyMass, kg, "kg"),
            "bodyFat": (.bodyFatPercentage, .percent(), "percentage"),
            "leanBodyMass": (.leanBodyMass, kg, "kg"),
            "respiratoryRate": (.respiratoryRate, bpm, "rate"),
            "vo2Max": (.vo2Max, oxygenUptake, "vo2"),
            "bloodGlucose": (.bloodGlucose, glucose, "glucose")
        ]
        if #available(iOS 16.0, *) {
            types["skinTemperature"] = (.appleSleepingWristTemperature, .degreeCelsius(), "celsius")
        }
        return types
    }

    @objc func readVitals(_ call: CAPPluginCall) {
        let (start, end) = parseDates(call)
        let fields = Set(call.getArray("fields", String.self) ?? Array(vitalTypes.keys) + ["bloodPressure"])
        let predicate = HKQuery.predicateForSamples(withStart: start, end: end, options: .strictEndDate)
        let group = DispatchGroup()
        var records: [String: [[String: Any]]] = [:]
        let timestamp: (Date) -> Double = { $0.timeIntervalSince1970 * 1000 }

        func read(_ field: String, _ type: HKSampleType, _ map: @escaping (HKSample) -> [String: Any]?) {
            group.enter()
            let sort = NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: true)
            healthStore.execute(HKSampleQuery(sampleType: type, predicate: predicate,
                                             limit: HKObjectQueryNoLimit, sortDescriptors: [sort]) { _, samples, _ in
                let rows = (samples ?? []).compactMap { sample -> [String: Any]? in
                    guard var row = map(sample) else { return nil }
                    row["originName"] = sample.sourceRevision.source.name
                    return row
                }
                DispatchQueue.main.async {
                    records[field] = rows
                    group.leave()
                }
            })
        }

        for (field, spec) in vitalTypes where fields.contains(field) {
            guard let type = HKObjectType.quantityType(forIdentifier: spec.0) else { continue }
            read(field, type) { sample in
                guard let quantity = (sample as? HKQuantitySample)?.quantity else { return nil }
                let value = quantity.doubleValue(for: spec.1)
                return ["time": timestamp(sample.endDate), spec.2: spec.2 == "percentage" ? value * 100 : value]
            }
        }

        if fields.contains("bloodPressure"),
           let type = HKObjectType.correlationType(forIdentifier: .bloodPressure),
           let systolic = HKObjectType.quantityType(forIdentifier: .bloodPressureSystolic),
           let diastolic = HKObjectType.quantityType(forIdentifier: .bloodPressureDiastolic) {
            read("bloodPressure", type) { sample in
                guard let correlation = sample as? HKCorrelation,
                      let upper = correlation.objects(for: systolic).first as? HKQuantitySample,
                      let lower = correlation.objects(for: diastolic).first as? HKQuantitySample else { return nil }
                return ["time": timestamp(sample.endDate),
                        "systolic": upper.quantity.doubleValue(for: .millimeterOfMercury()),
                        "diastolic": lower.quantity.doubleValue(for: .millimeterOfMercury())]
            }
        }

        if fields.contains("menstruation"), let type = HKObjectType.categoryType(forIdentifier: .menstrualFlow) {
            read("menstruation", type) { sample in
                guard let flow = (sample as? HKCategorySample)?.value else { return nil }
                return ["start": timestamp(sample.startDate), "end": timestamp(sample.endDate), "flow": flow]
            }
        }

        group.notify(queue: .main) { call.resolve(records) }
    }

    @objc func readSleep(_ call: CAPPluginCall) {
        let (startDate, endDate) = parseDates(call)
        let predicate = HKQuery.predicateForSamples(withStart: startDate, end: endDate, options: [])
        let sortDescriptor = NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: true)

        let query = HKSampleQuery(sampleType: sleepType, predicate: predicate, limit: HKObjectQueryNoLimit, sortDescriptors: [sortDescriptor]) { _, samples, error in
            if let error = error {
                call.reject("Sleep query failed: \(error.localizedDescription)")
                return
            }

            let isoFormatter = ISO8601DateFormatter()
            var results: [[String: Any]] = []

            for s in (samples as? [HKCategorySample]) ?? [] {
                results.append([
                    "startDate": isoFormatter.string(from: s.startDate),
                    "endDate": isoFormatter.string(from: s.endDate),
                    "value": s.value,
                    "originName": s.sourceRevision.source.name
                ])
            }

            call.resolve(["samples": results])
        }

        healthStore.execute(query)
    }

    @objc func writeWorkout(_ call: CAPPluginCall) {
        guard let startDateStr = call.getString("startDate"),
              let endDateStr = call.getString("endDate"),
              let activityTypeName = call.getString("activityType") else {
            call.reject("Missing required workout parameters")
            return
        }

        guard let startDate = parseISODate(startDateStr),
              let endDate = parseISODate(endDateStr), endDate > startDate else {
            call.reject("Invalid date format")
            return
        }

        let activityType = parseActivityType(activityTypeName)
        let duration = call.getDouble("durationSeconds") ?? endDate.timeIntervalSince(startDate)

        var metadata: [String: Any] = [
            HKMetadataKeyIndoorWorkout: true
        ]
        if let id = call.getString("id") {
            metadata[HKMetadataKeySyncIdentifier] = id
            metadata[HKMetadataKeySyncVersion] = 1
        }
        if let title = call.getString("title") {
            metadata["HKWorkoutTitle"] = title
        }
        if let notes = call.getString("notes") {
            metadata["HKWorkoutNotes"] = notes
        }

        let workout = HKWorkout(
            activityType: activityType,
            start: startDate,
            end: endDate,
            duration: duration,
            totalEnergyBurned: nil,
            totalDistance: nil,
            device: nil,
            metadata: metadata
        )

        healthStore.save(workout) { success, error in
            if let error = error {
                call.reject("Failed to save workout: \(error.localizedDescription)")
                return
            }
            call.resolve([
                "ok": success,
                "id": call.getString("id") ?? UUID().uuidString
            ])
        }
    }

    @objc func readWorkoutHistory(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else {
            call.reject("HealthKit not available on this device")
            return
        }

        let now = Date()
        let thirtyDaysAgo = Calendar.current.date(byAdding: .day, value: -30, to: now) ?? now.addingTimeInterval(-30 * 86400)

        let dispatchGroup = DispatchGroup()
        var earliestWorkoutDate: Date?
        var totalWorkoutsCount = 0
        var recent30DaysCount = 0

        // 1. Earliest workout query (ascending by startDate)
        dispatchGroup.enter()
        let ascSort = NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: true)
        let earliestQuery = HKSampleQuery(sampleType: workoutType, predicate: nil, limit: 1, sortDescriptors: [ascSort]) { _, samples, _ in
            if let first = samples?.first as? HKWorkout {
                earliestWorkoutDate = first.startDate
            }
            dispatchGroup.leave()
        }
        healthStore.execute(earliestQuery)

        // 2. Total count of workouts
        dispatchGroup.enter()
        let totalCountQuery = HKSampleQuery(sampleType: workoutType, predicate: nil, limit: HKObjectQueryNoLimit, sortDescriptors: nil) { _, samples, _ in
            totalWorkoutsCount = samples?.count ?? 0
            dispatchGroup.leave()
        }
        healthStore.execute(totalCountQuery)

        // 3. Workouts in last 30 days
        dispatchGroup.enter()
        let recentPredicate = HKQuery.predicateForSamples(withStart: thirtyDaysAgo, end: now, options: .strictStartDate)
        let recentQuery = HKSampleQuery(sampleType: workoutType, predicate: recentPredicate, limit: HKObjectQueryNoLimit, sortDescriptors: nil) { _, samples, _ in
            recent30DaysCount = samples?.count ?? 0
            dispatchGroup.leave()
        }
        healthStore.execute(recentQuery)

        dispatchGroup.notify(queue: .main) {
            let isoFormatter = ISO8601DateFormatter()
            var res: [String: Any] = [
                "totalWorkouts": totalWorkoutsCount,
                "recentWorkouts30Days": recent30DaysCount
            ]

            var experienceYearsRange = "under_1y"
            var inferredFitnessLevel = "beginner"

            if let earliest = earliestWorkoutDate {
                res["earliestWorkoutDate"] = isoFormatter.string(from: earliest)
                let years = Calendar.current.dateComponents([.year], from: earliest, to: now).year ?? 0
                if years >= 4 {
                    experienceYearsRange = "over_4y"
                } else if years >= 2 {
                    experienceYearsRange = "2_to_4y"
                } else if years >= 1 {
                    experienceYearsRange = "1_to_2y"
                }
            }

            if totalWorkoutsCount >= 150 || recent30DaysCount >= 12 {
                inferredFitnessLevel = "advanced"
            } else if totalWorkoutsCount >= 30 || recent30DaysCount >= 6 {
                inferredFitnessLevel = "intermediate"
            }

            let avgWeekly = Double(recent30DaysCount) / 4.3
            let workoutDaysPerWeek = max(2, min(6, Int(round(avgWeekly))))

            res["experienceYearsRange"] = experienceYearsRange
            res["inferredFitnessLevel"] = inferredFitnessLevel
            res["inferredWorkoutDaysPerWeek"] = workoutDaysPerWeek

            call.resolve(res)
        }
    }

    @objc func readProfile(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else {
            call.reject("HealthKit not available on this device")
            return
        }

        var result: [String: Any] = [:]

        // 1. Biological Sex
        if let bioSex = try? healthStore.biologicalSex() {
            switch bioSex.biologicalSex {
            case .female:
                result["biologicalSex"] = "female"
            case .male:
                result["biologicalSex"] = "male"
            case .other:
                result["biologicalSex"] = "other"
            default:
                break
            }
        }

        // 2. Date of Birth & Age
        if #available(iOS 10.0, *) {
            if let dobComponents = try? healthStore.dateOfBirthComponents(),
               let dob = Calendar.current.date(from: dobComponents) {
                let isoFormatter = DateFormatter()
                isoFormatter.dateFormat = "yyyy-MM-dd"
                result["birthDate"] = isoFormatter.string(from: dob)

                let ageComponents = Calendar.current.dateComponents([.year], from: dob, to: Date())
                if let age = ageComponents.year {
                    result["age"] = age
                }
            }
        } else {
            if let dob = try? healthStore.dateOfBirth() {
                let isoFormatter = DateFormatter()
                isoFormatter.dateFormat = "yyyy-MM-dd"
                result["birthDate"] = isoFormatter.string(from: dob)

                let ageComponents = Calendar.current.dateComponents([.year], from: dob, to: Date())
                if let age = ageComponents.year {
                    result["age"] = age
                }
            }
        }

        // 3. Most recent Height (cm) & Weight (kg)
        let dispatchGroup = DispatchGroup()
        var heightCm: Double?
        var weightKg: Double?

        dispatchGroup.enter()
        queryMostRecent(sampleType: heightType, predicate: nil) { sample in
            if let q = (sample as? HKQuantitySample)?.quantity {
                heightCm = q.doubleValue(for: HKUnit.meterUnit(with: .centi))
            }
            dispatchGroup.leave()
        }

        dispatchGroup.enter()
        queryMostRecent(sampleType: bodyMassType, predicate: nil) { sample in
            if let q = (sample as? HKQuantitySample)?.quantity {
                weightKg = q.doubleValue(for: .gramUnit(with: .kilo))
            }
            dispatchGroup.leave()
        }

        dispatchGroup.notify(queue: .main) {
            if let h = heightCm { result["heightCm"] = round(h * 10) / 10 }
            if let w = weightKg { result["weightKg"] = round(w * 10) / 10 }
            call.resolve(result)
        }
    }

    @objc func openSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let url = URL(string: UIApplication.openSettingsURLString) {
                if UIApplication.shared.canOpenURL(url) {
                    UIApplication.shared.open(url, options: [:], completionHandler: nil)
                }
            }
        }
        call.resolve()
    }

    // Helper functions
    private func parseISODate(_ value: String) -> Date? {
        let formatter = ISO8601DateFormatter()
        formatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        if let date = formatter.date(from: value) { return date }
        formatter.formatOptions = [.withInternetDateTime]
        return formatter.date(from: value)
    }

    private func parseDates(_ call: CAPPluginCall) -> (Date, Date) {
        let now = Date()
        let oneDayAgo = now.addingTimeInterval(-86400)

        let start = call.getString("startDate").flatMap { parseISODate($0) } ?? oneDayAgo
        let end = call.getString("endDate").flatMap { parseISODate($0) } ?? now
        return (start, end)
    }

    private func querySum(quantityType: HKQuantityType, unit: HKUnit, predicate: NSPredicate, completion: @escaping (Double?) -> Void) {
        let query = HKStatisticsQuery(quantityType: quantityType, quantitySamplePredicate: predicate, options: .cumulativeSum) { _, statistics, _ in
            let sum = statistics?.sumQuantity()?.doubleValue(for: unit)
            completion(sum)
        }
        healthStore.execute(query)
    }

    private func queryMostRecent(sampleType: HKSampleType, predicate: NSPredicate? = nil, completion: @escaping (HKSample?) -> Void) {
        let sortDescriptor = NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: false)
        let query = HKSampleQuery(sampleType: sampleType, predicate: predicate, limit: 1, sortDescriptors: [sortDescriptor]) { _, samples, _ in
            completion(samples?.first)
        }
        healthStore.execute(query)
    }

    private func parseActivityType(_ name: String) -> HKWorkoutActivityType {
        switch name {
        case "traditionalStrengthTraining": return .traditionalStrengthTraining
        case "functionalStrengthTraining": return .functionalStrengthTraining
        case "running": return .running
        case "cycling": return .cycling
        case "walking": return .walking
        case "stairClimbing": return .stairClimbing
        case "elliptical": return .elliptical
        case "swimming": return .swimming
        case "rowing": return .rowing
        case "highIntensityIntervalTraining": return .highIntensityIntervalTraining
        case "yoga": return .yoga
        case "pilates": return .pilates
        case "flexibility": return .flexibility
        default: return .other
        }
    }
}
