/**
 * frontend/src/lib/vision/rep-counter-fsm.js
 * Finite State Machine (FSM) for rep counting, phase timing (tempo),
 * ROM validation, and automatic set completion.
 */

import { calculateRomPct, scoreRepAgainstReference } from './biomechanics.js';

export const FSM_STATES = {
  IDLE: 'IDLE',
  READY: 'READY',
  ECCENTRIC: 'ECCENTRIC',
  INFLECTION: 'INFLECTION',
  CONCENTRIC: 'CONCENTRIC',
  REJECTED: 'REJECTED',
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
    this.targetReps = options.targetReps ?? 10;
    this.onRepComplete = options.onRepComplete || (() => {});
    this.onFault = options.onFault || (() => {});
    this.onStateChange = options.onStateChange || (() => {});
    this.onSetFinished = options.onSetFinished || (() => {});
    this.onProgress = options.onProgress || (() => {});
    this.onTypeMismatch = options.onTypeMismatch || (() => {});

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
    this.currentRepTrajectory = [];
    this.referenceProfile = options.referenceProfile || rule.referenceProfile || null;

    // Inactivity / auto-complete tracking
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
    this.minEccentricMs = rule.minEccentricMs ?? 250;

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
    this.currentRepTrajectory = [];
    this.isSetCompleted = false;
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
   * @param {{ isMatch: boolean, score: number, reason?: string }} patternValidation
   * @param {boolean} poseVisible Whether athlete's required joints are currently tracked in frame
   */
  update(
    rawAngle,
    activeFaults = [],
    now = Date.now(),
    patternValidation = { isMatch: true, score: 1.0 },
    poseVisible = true,
  ) {
    if (this.isSetCompleted) return;

    // Never connect a movement before an occlusion to one after it.
    if (!poseVisible || !Number.isFinite(rawAngle)) {
      this.currentRepFaults.clear();
      this.currentRepTrajectory = [];
      this.returnedToStart = true;
      this.setState(FSM_STATES.IDLE);
      return;
    }

    // Type Mismatch validation: If movement does not match planned exercise signature,
    // transition to REJECTED and block rep counting.
    if (patternValidation && patternValidation.isMatch === false) {
      if (this.state !== FSM_STATES.REJECTED && this.state !== FSM_STATES.IDLE) {
        this.currentRepFaults.clear();
        this.currentRepTrajectory = [];
        this.returnedToStart = false;
        this.setState(FSM_STATES.REJECTED);
        this.onTypeMismatch(patternValidation);
      }
      this.onProgress({
        state: FSM_STATES.REJECTED,
        currentAngle: rawAngle,
        romPct: 0,
        repCount: this.repCount,
        targetReps: this.targetReps,
        patternMismatch: true,
        patternValidation,
      });
      return;
    }

    // `angle` is what the state machine reasons about (baseline-corrected); `rawAngle`
    // is what the athlete is shown, so the HUD never displays an invented number.
    const angle = this.calibrate(rawAngle);
    const t = this.thresholds;
    const isDecreasingMotion = this.isDecreasingMotion;
    // Calculate ROM progress percentage (0% at start, 100% at fullRom, overshoots clamped to 100%)
    const romPct = calculateRomPct(angle, t.readyAngle, t.fullRom);
    const readyTolerance = Math.min(12, Math.abs(t.startEccentric - t.readyAngle) / 2);
    const atStart = (isDecreasingMotion
      ? angle >= t.readyAngle - readyTolerance : angle <= t.readyAngle + readyTolerance) || romPct <= 22;

    // Recover from REJECTED when pattern matches again and user returns to start
    if (this.state === FSM_STATES.REJECTED) {
      if (atStart) {
        this.returnedToStart = true;
        this.setState(FSM_STATES.READY);
      } else {
        this.onProgress({
          state: FSM_STATES.REJECTED,
          currentAngle: rawAngle,
          romPct: 0,
          repCount: this.repCount,
          targetReps: this.targetReps,
          patternMismatch: false,
        });
        return;
      }
    }

    // State machine transitions — runs BEFORE fault recording so fault check
    // sees the post-transition state (faults in the READY→ECCENTRIC frame are
    // correctly attributed to the new ECCENTRIC phase, not the outgoing READY)
    switch (this.state) {
      case FSM_STATES.IDLE: {
        if (atStart) {
          this.setState(FSM_STATES.READY);
        }
        break;
      }

      case FSM_STATES.READY: {
        // Re-arm the counter only once the athlete is actually back at the start position.
        if (atStart) this.returnedToStart = true;

        const hasStarted = this.returnedToStart && (isDecreasingMotion
          ? angle <= t.startEccentric
          : angle >= t.startEccentric);

        if (hasStarted) {
          this.eccentricStartTime = now;
          this.inflectionTime = now;
          this.eccentricStartAngle = angle;
          this.currentMinAngle = angle;
          this.currentMaxAngle = angle;
          this.currentRepFaults.clear();
          this.currentRepTrajectory = [t.readyAngle];
          this.setState(FSM_STATES.ECCENTRIC);
        }
        break;
      }

      case FSM_STATES.ECCENTRIC: {
        const newPeak = isDecreasingMotion ? angle < this.currentMinAngle : angle > this.currentMaxAngle;
        if (newPeak) this.inflectionTime = now;
        this.currentMinAngle = Math.min(this.currentMinAngle, angle);
        this.currentMaxAngle = Math.max(this.currentMaxAngle, angle);

        // Check if reached inflection point (80% ROM target or rule parallelRom)
        const reachedInflection = romPct >= 80 || (isDecreasingMotion
          ? (angle <= t.fullRom || angle <= t.parallelRom)
          : (angle >= t.fullRom || angle >= t.parallelRom));

        // Or starting to reverse direction before full ROM (partial rep). Measured
        // against the ground travelled so far, so it also fires when the metric bottoms
        // out at the start position instead of passing it — the shape of a side bend.
        const travelled = Math.abs(angle - this.eccentricStartAngle);
        const reversal = Math.max(MIN_REVERSAL_DEG, travelled * REVERSAL_RATIO);
        const isReversing = isDecreasingMotion
          ? (angle >= this.currentMinAngle + reversal)
          : (angle <= this.currentMaxAngle - reversal);

        if (reachedInflection || isReversing) {
          this.setState(isReversing ? FSM_STATES.CONCENTRIC : FSM_STATES.INFLECTION);
        }
        break;
      }

      case FSM_STATES.INFLECTION: {
        const newPeak = isDecreasingMotion ? angle < this.currentMinAngle : angle > this.currentMaxAngle;
        if (newPeak) this.inflectionTime = now;
        this.currentMinAngle = Math.min(this.currentMinAngle, angle);
        this.currentMaxAngle = Math.max(this.currentMaxAngle, angle);

        // Moving into concentric phase
        const startedReturn = isDecreasingMotion
          ? angle >= this.currentMinAngle + MIN_REVERSAL_DEG
          : angle <= this.currentMaxAngle - MIN_REVERSAL_DEG;

        if (startedReturn) {
          this.setState(FSM_STATES.CONCENTRIC);
        }
        break;
      }

    }

    // Record faults AFTER state transition so that frames where the rep starts
    // (READY→ECCENTRIC in one update) are attributed to the active ECCENTRIC phase
    const isActivePhase = this.state === FSM_STATES.ECCENTRIC ||
      this.state === FSM_STATES.INFLECTION ||
      this.state === FSM_STATES.CONCENTRIC;
    if (isActivePhase && this.currentRepTrajectory.length < 240) {
      this.currentRepTrajectory.push(angle);
    }
    if (activeFaults.length > 0 && isActivePhase) {
      activeFaults.forEach(f => {
        if (!this.currentRepFaults.has(f)) {
          this.currentRepFaults.add(f);
          this.onFault(f, this.rule.faults?.[f]);
        }
      });
    }

    if (this.state === FSM_STATES.CONCENTRIC) this.tryCompleteRep(angle, now, patternValidation);

    this.onProgress({
      state: this.state,
      currentAngle: rawAngle,
      romPct,
      repCount: this.repCount,
      targetReps: this.targetReps,
    });
  }

  tryCompleteRep(angle, now, patternValidation) {
    const t = this.thresholds;
    const isDecreasingMotion = this.isDecreasingMotion;
    this.currentMinAngle = Math.min(this.currentMinAngle, angle);
    this.currentMaxAngle = Math.max(this.currentMaxAngle, angle);

    const totalSpan = Math.abs(t.readyAngle - t.fullRom);
    const returnMargin = Math.min(
      Math.max(10, Math.round(totalSpan * 0.28)),
      t.partialCutoff != null ? Math.round(Math.abs(t.readyAngle - t.partialCutoff) * 0.6) : Math.round(totalSpan * 0.28),
    );
    const effectiveLockout = isDecreasingMotion
      ? Math.min(t.lockoutAngle, t.readyAngle - returnMargin)
      : Math.max(t.lockoutAngle, t.readyAngle + returnMargin);
    const reachedLockout = isDecreasingMotion
      ? angle >= effectiveLockout
      : angle <= effectiveLockout;

    if (reachedLockout) {
      const peakAngle = isDecreasingMotion ? this.currentMinAngle : this.currentMaxAngle;
      const cutoff = t.partialCutoff;
      const reachedMinimumRange = cutoff == null || (isDecreasingMotion ? peakAngle <= cutoff : peakAngle >= cutoff);
      // Anti-ghost-rep guards: discard reps that are too fast or too small
      const totalSwing = this.currentMaxAngle - this.currentMinAngle;
      const eccentricMs = this.inflectionTime - this.eccentricStartTime;
      const isTooFast = eccentricMs < this.minEccentricMs || now - this.inflectionTime < 100;
      const isTooSmall = totalSwing < this.minAngleSwing || !reachedMinimumRange;

      if (isTooFast || isTooSmall) {
        // Ghost rep: reset back to READY without counting
        this.currentRepFaults.clear();
        this.currentRepTrajectory = [];
        this.returnedToStart = true;
        this.setState(FSM_STATES.READY);
        return;
      }

      // Rep successfully completed!
      this.repCount++;

      const repRomPct = calculateRomPct(peakAngle, t.readyAngle, t.fullRom);
      const isFullRom = repRomPct >= 80 || (isDecreasingMotion ? peakAngle <= t.parallelRom : peakAngle >= t.parallelRom);

      // Check rep-level lockout fault (e.g. shoulder_press incomplete lockout)
      if (!isFullRom && this.rule.faults?.incompleteLockout && !this.currentRepFaults.has('incompleteLockout')) {
        this.currentRepFaults.add('incompleteLockout');
        this.onFault('incompleteLockout', this.rule.faults.incompleteLockout);
      }

      // Compare rep angle curve against pre-extracted reference clip profile (if available)
      const refMatch = this.referenceProfile
        ? scoreRepAgainstReference(this.currentRepTrajectory, this.referenceProfile)
        : null;
      this.currentRepTrajectory = [];

      // Full rep at >= 80% ROM; partial below 80%
      const isPartial = !isFullRom;
      const refOk = !refMatch || refMatch.similarity >= 72;
      const isCleanHighRom = isFullRom && repRomPct >= 80 && this.currentRepFaults.size === 0 && refOk;
      const status = isPartial ? 'PARTIAL' : (isCleanHighRom ? 'PERFECT' : 'VALID');

      // Compute individual rep Form Score (0-100)
      let formScore = 100;
      if (repRomPct < 80) {
        formScore -= Math.round((80 - repRomPct) * 0.6);
      }
      if (refMatch && refMatch.similarity < 80) {
        formScore -= Math.min(18, Math.round((80 - refMatch.similarity) * 0.4));
      }
      formScore -= this.currentRepFaults.size * 8;
      if (isCleanHighRom) formScore = 100;
      formScore = Math.max(20, Math.min(100, formScore));

      const eccentricSec = Number(Math.max(0.1, (this.inflectionTime - this.eccentricStartTime) / 1000).toFixed(1));
      const concentricSec = Number(Math.max(0.1, (now - this.inflectionTime) / 1000).toFixed(1));

      const repData = {
        repIndex: this.repCount,
        repNumber: this.repCount,
        status,
        quality: isCleanHighRom ? 'CLEAN_HIGH_ROM' : (isPartial ? 'PARTIAL_ROM' : 'STANDARD_ROM'),
        formScore,
        romPct: repRomPct,
        isFullRom: !isPartial,
        isCleanHighRom,
        minAngle: this.currentMinAngle,
        maxAngle: this.currentMaxAngle,
        eccentricSec,
        concentricSec,
        durationSec: Number((eccentricSec + concentricSec).toFixed(1)),
        phaseDurations: {
          eccentric: Math.round(eccentricSec * 1000),
          concentric: Math.round(concentricSec * 1000),
        },
        errors: Array.from(this.currentRepFaults),
        faults: Array.from(this.currentRepFaults),
        patternMatchScore: patternValidation?.score ?? 1.0,
        ...(refMatch ? { referenceSimilarity: refMatch.similarity, dtwErrorDeg: refMatch.dtwErrorDeg } : {}),
        timestamp: new Date().toISOString(),
      };

      this.repsHistory.push(repData);
      this.onRepComplete(repData, this.repCount);

      // Return to READY state — immediately re-armed once the return zone is reached
      this.returnedToStart = true;
      this.setState(FSM_STATES.READY);

      // Check if target reps reached -> finish set
      if (this.targetReps > 0 && this.repCount >= this.targetReps) {
        this.finishSet();
      }
    }
  }

  finishSet() {
    if (this.isSetCompleted || this.repCount === 0) return;
    this.isSetCompleted = true;

    const totalEccentric = this.repsHistory.reduce((a, r) => a + r.eccentricSec, 0);
    const totalConcentric = this.repsHistory.reduce((a, r) => a + r.concentricSec, 0);
    const count = Math.max(1, this.repsHistory.length);
    const totalFormScore = this.repsHistory.reduce((a, r) => a + (r.formScore ?? 90), 0);
    const perfectReps = this.repsHistory.filter(r => r.status === 'PERFECT' || r.isCleanHighRom).length;
    const validReps = this.repsHistory.filter(r => r.status === 'VALID' || r.status === 'PERFECT').length;
    const partialReps = this.repsHistory.filter(r => r.status === 'PARTIAL').length;

    const refScored = this.repsHistory.filter(r => typeof r.referenceSimilarity === 'number');
    const averageReferenceSimilarity = refScored.length
      ? Math.round(refScored.reduce((a, r) => a + r.referenceSimilarity, 0) / refScored.length)
      : null;

    const summary = {
      completedReps: this.repCount,
      validReps,
      perfectReps,
      partialReps,
      targetReps: this.targetReps,
      reps: this.repsHistory,
      averageRomPct: Math.round(this.repsHistory.reduce((a, r) => a + r.romPct, 0) / count),
      formScore: Math.round(totalFormScore / count),
      ...(averageReferenceSimilarity != null ? { averageReferenceSimilarity } : {}),
      tempo: {
        avgEccentricSec: Number((totalEccentric / count).toFixed(1)),
        avgConcentricSec: Number((totalConcentric / count).toFixed(1)),
      },
    };

    this.onSetFinished(summary);
  }
}
