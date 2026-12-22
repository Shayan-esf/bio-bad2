/* The built-in biomechanical rules: MediaPipe Pose's 33 landmarks, and the angles
   each exercise is read through.
 *
 * This file is data, and only data — no store, no cache, no matching. rules.js merges what is
 * here with whatever the admin saved and answers questions about it; everything a rule means
 * lives on these lines. */

/**
 * Standard MediaPipe Pose Landmark Indexes:
 * 11: left_shoulder, 12: right_shoulder
 * 13: left_elbow,    14: right_elbow
 * 15: left_wrist,    16: right_wrist
 * 23: left_hip,      24: right_hip
 * 25: left_knee,     26: right_knee
 * 27: left_ankle,    28: right_ankle
 */

import { LANDMARK_INDEXES } from './landmarks.js';
import { RULES_A } from './rules-a.js';
import { RULES_B } from './rules-b.js';
import { RULES_C } from './rules-c.js';

export { LANDMARK_INDEXES };
export const DEFAULT_RULES = { ...RULES_A, ...RULES_B, ...RULES_C };
