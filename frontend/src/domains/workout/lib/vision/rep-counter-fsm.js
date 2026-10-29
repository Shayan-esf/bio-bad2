/**
 * frontend/src/lib/vision/rep-counter-fsm.js
 * Finite State Machine (FSM) for rep counting, phase timing (tempo),
 * ROM validation, and automatic set completion.
 */

import { calculateRomPct } from './biomechanics.js';

export const FSM_STATES = {
  IDLE: 'IDLE',
  READY: 'READY',
  ECCENTRIC: 'ECCENTRIC',
  INFLECTION: 'INFLECTION',
  CONCENTRIC: 'CONCENTRIC',
};

// A calibrated metric is only allowed to shift by this much: enough for a phone propped at
// an angle, not enough to turn "leaning on the rack" into full ROM.
const MAX_CALIBRATION_OFFSET = 25;
// Degrees a rep must retreat from its own peak before the turn-around is believed: a fixed
// 12° would never fire on a metric that bottoms out at 0 (a side bend returns to upright, it
// does not overshoot it), while a percentage keeps shallow reps detectable.
const MIN_REVERSAL_DEG = 5;
const REVERSAL_RATIO = 0.35;

export class RepCounterFSM {
  constructor(rule, options = {}) {
    this.rule = rule;
    this.targetReps = options.targetReps || 10;
    this.onRepComplete = options.onRepComplete || (() => {});
    this.onFault = options.onFault || (() => {});
    this.onStateChange = options.onStateChange || (() => {});
    this.onSetFinished = options.onSetFinished || (() => {});
    this.onProgress = options.onProgress || (() => {});

    this.state = FSM_STATES.IDLE;
    this.repCount = 0;
    this.repsHistory = [];

    // Current rep tracking
    this.currentMinAngle = 180;
    this.currentMaxAngle = 0;
    this.eccentricStartAngle = 180;
    this.eccentricStartTime = 0;
    this.inflectionTime = 0;
    this.currentRepFaults = new Set();

    // Inactivity / auto-complete tracking
    this.readySince = 0;
    this.lastMovementTime = Date.now();
    this.isSetCompleted = false;
    // A rep may only begin from the start position. Without this, the tail of the return
    // that ended the last rep is itself past the "moved off the start" line and starts a
    // phantom rep — the athlete sees the counter jump while doing nothing.
    this.returnedToStart = true;

    // Hysteresis threshold buffers
    this.thresholds = rule.thresholds || {
      readyAngle: 165,
      startEccentric: 150,
      fullRom: 85,
      parallelRom: 95,
      partialCutoff: 115,
      lockoutAngle: 165,
    };

    // Which way the measured angle travels during the working phase. Every rule so far is
    // "ready 170 → full 85" (squat, curl, press) except the trunk-tilt rules, where 0° is
    // upright and the number grows as the athlete bends, so the comparisons flip.
    this.isDecreasingMotion = this.thresholds.readyAngle > this.thresholds.fullRom;

    // Anti-ghost-rep guards:
    // Rep must swing at least this many degrees total (eccentric + concentric combined)
    this.minAngleSwing = rule.minAngleSwing ?? 25;
    // Rep eccentric phase must last at least this many ms (prevents noise-triggered reps)
    this.minEccentricMs = rule.minEccentricMs ?? 400;

    // Cameras are not plumb. Metrics measured against the image (trunk tilt) opt into
    // learning the athlete's own neutral instead of trusting the rule's nominal angle.
    this.calibrated = !!rule.calibrated;
    this.calibration = null;
  }

  reset() {
    this.state = FSM_STATES.IDLE;
    this.repCount = 0;
    this.repsHistory = [];
    this.currentMinAngle = 180;
    this.currentMaxAngle = 0;
    this.currentRepFaults.clear();
    this.isSetCompleted = false;
    this.readySince = 0;
    this.calibration = null;
    this.returnedToStart = true;
  }

  setState(nextState) {
    if (this.state !== nextState) {
      this.state = nextState;
      this.onStateChange(nextState, {
        repCount: this.repCount,
        isSetCompleted: this.isSetCompleted,
      });
    }
  }

  /**
   * Learn the athlete's neutral so a tilted phone does not read as a permanent bend.
   * Only ever runs while the FSM sits in the start position, so a rep cannot drag the
   * baseline with it. Before the first rep the *most neutral* reading seen wins (a bend
   * only ever moves away from upright, so the running min is the true baseline); after
   * that it drifts slowly with posture.
   * @param {number} rawAngle
   * @returns {number} angle expressed on the rule's nominal scale
   */
  calibrate(rawAngle) {
    if (!this.calibrated) return rawAngle;
    const nominal = this.thresholds.readyAngle;

    if (this.calibration == null) {
      this.calibration = rawAngle;
    } else if (this.state === FSM_STATES.IDLE || this.state === FSM_STATES.READY) {
      if (this.repCount === 0) {
        this.calibration = this.isDecreasingMotion
          ? Math.max(this.calibration, rawAngle)
          : Math.min(this.calibration, rawAngle);
      } else {
        this.calibration += (rawAngle - this.calibration) * 0.02;
      }
    }

    const offset = Math.max(
      -MAX_CALIBRATION_OFFSET,
      Math.min(MAX_CALIBRATION_OFFSET, this.calibration - nominal),
    );
    return rawAngle - offset;
  }

  /**
   * Process a frame's joint angle and check for state transitions
   * @param {number} rawAngle Measured joint angle / torso tilt, as read from the camera
   * @param {Array<string>} activeFaults Any faults detected on this frame
   * @param {number} now Timestamp in ms
   */
  update(rawAngle, activeFaults = [], now = Date.now()) {
    if (this.isSetCompleted) return;

    // `angle` is what the state machine reasons about (baseline-corrected); `rawAngle`
    // is what the athlete is shown, so the HUD never displays an invented number.
    const angle = this.calibrate(rawAngle);
    const t = this.thresholds;
    const isDecreasingMotion = this.isDecreasingMotion;

    // Calculate ROM progress percentage
    const romPct = calculateRomPct(angle, t.readyAngle, t.fullRom);

    // State machine transitions — runs BEFORE fault recording so fault check
    // sees the post-transition state (faults in the READY→ECCENTRIC frame are
    // correctly attributed to the new ECCENTRIC phase, not the outgoing READY)
    switch (this.state) {
      case FSM_STATES.IDLE: {
        const isReady = isDecreasingMotion
          ? angle >= t.readyAngle - 8
          : angle <= t.readyAngle + 8;

        if (isReady) {
          this.readySince = now;
          this.setState(FSM_STATES.READY);
        }
        break;
      }

      case FSM_STATES.READY: {
        // Re-arm the counter only once the athlete is actually back at the start position.
        if (Math.abs(angle - t.readyAngle) <= 4) this.returnedToStart = true;

        const hasStarted = this.returnedToStart && (isDecreasingMotion
          ? angle <= t.startEccentric
          : angle >= t.startEccentric);

        if (hasStarted) {
          this.eccentricStartTime = now;
          this.eccentricStartAngle = angle;
          this.currentMinAngle = angle;
          this.currentMaxAngle = angle;
          this.currentRepFaults.clear();
          this.setState(FSM_STATES.ECCENTRIC);
        } else {
          // Check if user has stayed in READY position after completing at least 1 rep
          // If 3.5 seconds pass without another rep, automatically finish set
          if (this.repCount > 0 && (now - this.readySince) >= 3500) {
            this.finishSet();
          }
        }
        break;
      }

      case FSM_STATES.ECCENTRIC: {
        this.currentMinAngle = Math.min(this.currentMinAngle, angle);
        this.currentMaxAngle = Math.max(this.currentMaxAngle, angle);

        // Check if reached inflection point (peak ROM)
        const reachedInflection = isDecreasingMotion
          ? (angle <= t.fullRom || angle <= t.parallelRom)
          : (angle >= t.fullRom || angle >= t.parallelRom);

        // Or starting to reverse direction before full ROM (partial rep). Measured
        // against the ground travelled so far, so it also fires when the metric bottoms
        // out at the start position instead of passing it — the shape of a side bend.
        const travelled = Math.abs(angle - this.eccentricStartAngle);
        const reversal = Math.max(MIN_REVERSAL_DEG, travelled * REVERSAL_RATIO);
        const isReversing = isDecreasingMotion
          ? (angle >= this.currentMinAngle + reversal)
          : (angle <= this.currentMaxAngle - reversal);

        if (reachedInflection || isReversing) {
          // A reverse that never cleared the start threshold is still a rep worth
          // scoring (it is what "partial" means) — the swing guard below decides.
          this.inflectionTime = now;
          this.setState(FSM_STATES.INFLECTION);
        }
        break;
      }

      case FSM_STATES.INFLECTION: {
        this.currentMinAngle = Math.min(this.currentMinAngle, angle);
        this.currentMaxAngle = Math.max(this.currentMaxAngle, angle);

        // Moving into concentric phase
        const startedReturn = isDecreasingMotion
          ? angle >= this.currentMinAngle + 8
          : angle <= this.currentMaxAngle - 8;

        if (startedReturn) {
          this.setState(FSM_STATES.CONCENTRIC);
        }
        break;
      }

      case FSM_STATES.CONCENTRIC: {
        this.currentMinAngle = Math.min(this.currentMinAngle, angle);
        this.currentMaxAngle = Math.max(this.currentMaxAngle, angle);

        const reachedLockout = isDecreasingMotion
          ? angle >= t.lockoutAngle - 8
          : angle <= t.lockoutAngle + 8;

        if (reachedLockout) {
          // Anti-ghost-rep guards: discard reps that are too fast or too small
          const totalSwing = this.currentMaxAngle - this.currentMinAngle;
          const eccentricMs = this.inflectionTime - this.eccentricStartTime;
          const isTooFast = eccentricMs < this.minEccentricMs;
          const isTooSmall = totalSwing < this.minAngleSwing;

          if (isTooFast || isTooSmall) {
            // Ghost rep: reset back to READY without counting
            this.readySince = now;
            this.currentRepFaults.clear();
            this.returnedToStart = false;
            this.setState(FSM_STATES.READY);
            break;
          }

          // Rep successfully completed!
          this.repCount++;

          const peakAngle = isDecreasingMotion ? this.currentMinAngle : this.currentMaxAngle;
          const repRomPct = calculateRomPct(peakAngle, t.readyAngle, t.fullRom);
          const isFullRom = isDecreasingMotion ? peakAngle <= t.parallelRom : peakAngle >= t.parallelRom;

          const eccentricSec = Number(Math.max(0.1, (this.inflectionTime - this.eccentricStartTime) / 1000).toFixed(1));
          const concentricSec = Number(Math.max(0.1, (now - this.inflectionTime) / 1000).toFixed(1));

          const repData = {
            repNumber: this.repCount,
            romPct: repRomPct,
            isFullRom,
            minAngle: this.currentMinAngle,
            maxAngle: this.currentMaxAngle,
            eccentricSec,
            concentricSec,
            durationSec: Number((eccentricSec + concentricSec).toFixed(1)),
            faults: Array.from(this.currentRepFaults),
          };

          this.repsHistory.push(repData);
          this.onRepComplete(repData, this.repCount);

          // Return to READY state
          this.readySince = now;
          this.returnedToStart = false;
          this.setState(FSM_STATES.READY);

          // Check if target reps reached -> finish set
          if (this.targetReps > 0 && this.repCount >= this.targetReps) {
            this.finishSet();
          }
        }
        break;
      }
    }

    // Record faults AFTER state transition so that frames where the rep starts
    // (READY→ECCENTRIC in one update) are attributed to the active ECCENTRIC phase
    const isActivePhase = this.state === FSM_STATES.ECCENTRIC ||
      this.state === FSM_STATES.INFLECTION ||
      this.state === FSM_STATES.CONCENTRIC;
    if (activeFaults.length > 0 && isActivePhase) {
      activeFaults.forEach(f => {
        if (!this.currentRepFaults.has(f)) {
          this.currentRepFaults.add(f);
          this.onFault(f, this.rule.faults?.[f]);
        }
      });
    }

    this.onProgress({
      state: this.state,
      currentAngle: rawAngle,
      romPct,
      repCount: this.repCount,
      targetReps: this.targetReps,
    });
  }

  finishSet() {
    if (this.isSetCompleted) return;
    this.isSetCompleted = true;

    const totalEccentric = this.repsHistory.reduce((a, r) => a + r.eccentricSec, 0);
    const totalConcentric = this.repsHistory.reduce((a, r) => a + r.concentricSec, 0);
    const count = Math.max(1, this.repsHistory.length);

    const summary = {
      completedReps: this.repCount,
      targetReps: this.targetReps,
      reps: this.repsHistory,
      averageRomPct: Math.round(this.repsHistory.reduce((a, r) => a + r.romPct, 0) / count),
      tempo: {
        avgEccentricSec: Number((totalEccentric / count).toFixed(1)),
        avgConcentricSec: Number((totalConcentric / count).toFixed(1)),
      },
    };

    this.onSetFinished(summary);
  }
}
