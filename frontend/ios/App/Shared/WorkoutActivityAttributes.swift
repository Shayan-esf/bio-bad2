import ActivityKit
import Foundation

@available(iOS 16.2, *)
public struct WorkoutActivityAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        public var title: String
        public var detail: String
        public var next: String
        public var chip: String
        public var progress: Int
        public var totalSets: Int
        public var restEnd: Date?
        public var restLabel: String
        public var paused: Bool
        public var isFa: Bool

        public init(
            title: String,
            detail: String,
            next: String,
            chip: String,
            progress: Int,
            totalSets: Int,
            restEnd: Date?,
            restLabel: String,
            paused: Bool,
            isFa: Bool
        ) {
            self.title = title
            self.detail = detail
            self.next = next
            self.chip = chip
            self.progress = progress
            self.totalSets = totalSets
            self.restEnd = restEnd
            self.restLabel = restLabel
            self.paused = paused
            self.isFa = isFa
        }
    }

    public var startedAt: Date

    public init(startedAt: Date) {
        self.startedAt = startedAt
    }
}
