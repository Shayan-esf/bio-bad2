import Foundation
import Capacitor
import HealthKit

/**
 * HealthKitPlugin for BioPad iOS shell.
 * Provides bidirectional sync with Apple HealthKit (vitals, sleep analysis, and workouts).
 */
@objc(HealthKitPlugin)
public class HealthKitPlugin: CAPPlugin {
    private let healthStore = HKHealthStore()

    // Supported quantity types
    private let stepCountType = HKQuantityType.quantityType(forIdentifier: .stepCount)!
    private let activeEnergyType = HKQuantityType.quantityType(forIdentifier: .activeEnergyBurned)!
    private let distanceType = HKQuantityType.quantityType(forIdentifier: .distanceWalkingRunning)!
    private let heartRateType = HKQuantityType.quantityType(forIdentifier: .heartRate)!
    private let restingHeartRateType = HKQuantityType.quantityType(forIdentifier: .restingHeartRate)!
    private let hrvType = HKQuantityType.quantityType(forIdentifier: .heartRateVariabilitySDNN)!
    private let oxygenSatType = HKQuantityType.quantityType(forIdentifier: .oxygenSaturation)!
    private let bodyMassType = HKQuantityType.quantityType(forIdentifier: .bodyMass)!
    private let bodyFatType = HKQuantityType.quantityType(forIdentifier: .bodyFatPercentage)!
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
            "granted": isGranted
        ])
    }

    @objc func requestPermissions(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else {
            call.reject("HealthKit not available on this device")
            return
        }

        let readTypes: Set<HKObjectType> = [
            stepCountType,
            activeEnergyType,
            distanceType,
            heartRateType,
            restingHeartRateType,
            hrvType,
            oxygenSatType,
            bodyMassType,
            bodyFatType,
            heightType,
            dateOfBirthType,
            biologicalSexType,
            sleepType,
            workoutType
        ]

        let writeTypes: Set<HKSampleType> = [
            workoutType,
            bodyMassType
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
        let (startDate, endDate) = parseDates(call)
        let predicate = HKQuery.predicateForSamples(withStart: startDate, end: endDate, options: .strictStartDate)

        let dispatchGroup = DispatchGroup()
        var steps: Double = 0
        var activeCalories: Double = 0
        var distance: Double = 0

        // 1. Steps
        dispatchGroup.enter()
        querySum(quantityType: stepCountType, unit: .count(), predicate: predicate) { value in
            steps = value
            dispatchGroup.leave()
        }

        // 2. Calories (kcal)
        dispatchGroup.enter()
        querySum(quantityType: activeEnergyType, unit: .kilocalorie(), predicate: predicate) { value in
            activeCalories = value
            dispatchGroup.leave()
        }

        // 3. Distance (meters)
        dispatchGroup.enter()
        querySum(quantityType: distanceType, unit: .meter(), predicate: predicate) { value in
            distance = value
            dispatchGroup.leave()
        }

        dispatchGroup.notify(queue: .main) {
            call.resolve([
                "steps": steps,
                "activeCalories": activeCalories,
                "totalCalories": activeCalories,
                "distanceMeters": distance
            ])
        }
    }

    @objc func readVitals(_ call: CAPPluginCall) {
        let (startDate, endDate) = parseDates(call)
        let predicate = HKQuery.predicateForSamples(withStart: startDate, end: endDate, options: .strictEndDate)

        let dispatchGroup = DispatchGroup()
        var restingHR: Double?
        var hrvRmssd: Double?
        var spo2: Double?
        var weightKg: Double?
        var bodyFat: Double?

        // Resting Heart Rate
        dispatchGroup.enter()
        queryMostRecent(sampleType: restingHeartRateType, predicate: predicate) { sample in
            if let q = (sample as? HKQuantitySample)?.quantity {
                restingHR = q.doubleValue(for: HKUnit.count().unitDivided(by: .minute()))
            }
            dispatchGroup.leave()
        }

        // HRV SDNN
        dispatchGroup.enter()
        queryMostRecent(sampleType: hrvType, predicate: predicate) { sample in
            if let q = (sample as? HKQuantitySample)?.quantity {
                hrvRmssd = q.doubleValue(for: HKUnit.secondUnit(with: .milli))
            }
            dispatchGroup.leave()
        }

        // Oxygen Saturation
        dispatchGroup.enter()
        queryMostRecent(sampleType: oxygenSatType, predicate: predicate) { sample in
            if let q = (sample as? HKQuantitySample)?.quantity {
                spo2 = q.doubleValue(for: .percent()) * 100.0
            }
            dispatchGroup.leave()
        }

        // Body Mass (kg)
        dispatchGroup.enter()
        queryMostRecent(sampleType: bodyMassType, predicate: predicate) { sample in
            if let q = (sample as? HKQuantitySample)?.quantity {
                weightKg = q.doubleValue(for: .gramUnit(with: .kilo))
            }
            dispatchGroup.leave()
        }

        // Body Fat Percentage
        dispatchGroup.enter()
        queryMostRecent(sampleType: bodyFatType, predicate: predicate) { sample in
            if let q = (sample as? HKQuantitySample)?.quantity {
                bodyFat = q.doubleValue(for: .percent()) * 100.0
            }
            dispatchGroup.leave()
        }

        dispatchGroup.notify(queue: .main) {
            var res: [String: Any] = [:]
            if let v = restingHR { res["restingHeartRate"] = v }
            if let v = hrvRmssd { res["hrvRmssd"] = v }
            if let v = spo2 { res["oxygenSaturation"] = v }
            if let v = weightKg { res["weightKg"] = v }
            if let v = bodyFat { res["bodyFatPercent"] = v }
            call.resolve(res)
        }
    }

    @objc func readSleep(_ call: CAPPluginCall) {
        let (startDate, endDate) = parseDates(call)
        let predicate = HKQuery.predicateForSamples(withStart: startDate, end: endDate, options: .strictEndDate)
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
                    "value": s.value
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

        let isoFormatter = ISO8601DateFormatter()
        guard let startDate = isoFormatter.date(from: startDateStr),
              let endDate = isoFormatter.date(from: endDateStr) else {
            call.reject("Invalid date format")
            return
        }

        let activityType = parseActivityType(activityTypeName)
        let duration = call.getDouble("durationSeconds") ?? endDate.timeIntervalSince(startDate)

        var metadata: [String: Any] = [
            HKMetadataKeyIndoorWorkout: true
        ]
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
    private func parseDates(_ call: CAPPluginCall) -> (Date, Date) {
        let isoFormatter = ISO8601DateFormatter()
        let now = Date()
        let oneDayAgo = now.addingTimeInterval(-86400)

        let start = call.getString("startDate").flatMap { isoFormatter.date(from: $0) } ?? oneDayAgo
        let end = call.getString("endDate").flatMap { isoFormatter.date(from: $0) } ?? now
        return (start, end)
    }

    private func querySum(quantityType: HKQuantityType, unit: HKUnit, predicate: NSPredicate, completion: @escaping (Double) -> Void) {
        let query = HKStatisticsQuery(quantityType: quantityType, quantitySamplePredicate: predicate, options: .cumulativeSum) { _, statistics, _ in
            let sum = statistics?.sumQuantity()?.doubleValue(for: unit) ?? 0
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
