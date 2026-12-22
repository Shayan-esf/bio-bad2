/**
 * frontend/src/lib/vision/rep-counter-fsm.js
 * Finite State Machine (FSM) for rep counting, phase timing (tempo),
 * ROM validation, and automatic set completion.
 */

import { measureTempo, tempoCorrection, tempoPlan } from './VisionTempoEngine.js';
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
const MIN_REVERSAL_DEG = 5;
const DEFAULT_ACCEPT_ROM_PCT = 80;
const DEFAULT_MIN_LOWERING_SEC = 0.7;
const SLOWING_RATIO_THRESHOLD = 1.45;
const PAUSE_INTERVAL_MULTIPLIER = 1.8;
const MIN_PAUSE_MS = 3500;

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function classifyRepQuality(rep) {
  if (!rep) return 'unknown';
  if ((rep.faults?.length || 0) > 0) return 'fault';
  if (!rep.isFullRom || rep.isSlowing || rep.isFastReturn) return 'warn';
  return rep.isCleanHighRom ? 'perfect' : 'valid';
}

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
    this.onPauseChange = options.onPauseChange || (() => {});

    this.state = FSM_STATES.IDLE;
    this.repCount = 0;
    this.repsHistory = [];
    this.repQualities = [];
    this.partialReps = 0;
    this.attemptCue = null;
    this.motionStart = null;

    // Current rep tracking
    this.currentMinAngle = 180;
    this.currentMaxAngle = 0;
    this.eccentricStartTime = 0;
    this.inflectionTime = 0;
    this.concentricStartTime = 0;
    this.currentRepFaults = new Set();
    this.currentRepTrajectory = [];
    this.referenceProfile = options.referenceProfile || rule.referenceProfile || null;

    // Live pause & fatigue tracking
    this.lastRepCompletedAt = null;
    this.repIntervals = [];
    this.isMidSetPaused = false;
    this.pauseSec = 0;
    this.wasPausedBeforeCurrentRep = false;
    this.plan = tempoPlan(rule);
    this.minLoweringSec = rule.tempo?.minLoweringSec ?? rule.minLoweringSec ?? DEFAULT_MIN_LOWERING_SEC;
    this.acceptRomPct = options.acceptRomPct ?? rule.acceptRomPct ?? DEFAULT_ACCEPT_ROM_PCT;

    // Inactivity / auto-complete tracking
    this.isSetCompleted = false;
    this.adaptiveApplied = false;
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
    this.repQualities = [];
    this.partialReps = 0;
    this.attemptCue = null;
    this.motionStart = null;
    this.currentMinAngle = 180;
    this.currentMaxAngle = 0;
    this.concentricStartTime = 0;
    this.currentRepFaults.clear();
    this.currentRepTrajectory = [];
    this.isSetCompleted = false;
    this.adaptiveApplied = false;
    this.calibration = null;
    this.returnedToStart = true;
    this.lastRepCompletedAt = null;
    this.repIntervals = [];
    this.isMidSetPaused = false;
    this.pauseSec = 0;
    this.wasPausedBeforeCurrentRep = false;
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
    form = null,
  ) {
    if (this.isSetCompleted) return;

    // Never connect a movement before an occlusion to one after it.
    if (!poseVisible || !Number.isFinite(rawAngle)) {
      this.motionStart = null;
      this.attemptCue = null;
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
    this.liveRom = romPct;
    const readyTolerance = Math.min(12, Math.abs(t.startEccentric - t.readyAngle) / 2);
    const atStart = isDecreasingMotion
      ? angle >= Math.min(t.lockoutAngle ?? t.readyAngle, t.readyAngle - readyTolerance)
      : angle <= Math.max(t.lockoutAngle ?? t.readyAngle, t.readyAngle + readyTolerance);

    // Discard an abandoned attempt. A later return cannot finish it.
    if ([FSM_STATES.ECCENTRIC, FSM_STATES.INFLECTION, FSM_STATES.CONCENTRIC].includes(this.state) &&
        now - this.eccentricStartTime > Math.max(12000, this.plan.seconds.reduce((a, b) => a + b, 0) * 2500)) {
      this.setState(FSM_STATES.IDLE);
      this.motionStart = null;
    }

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

        if (romPct <= 6) this.motionStart = now;
        const hasStarted = this.returnedToStart && (isDecreasingMotion
          ? angle <= t.startEccentric
          : angle >= t.startEccentric);

        if (hasStarted) {
          this.attemptCue = null;
          this.eccentricStartTime = Math.max(now - 600, this.motionStart ?? now);
          this.motionStart = null;
          this.lastPeakSample = now;
          this.formScope = form?.scope ?? null;
          this.formSamples = 0;
          this.clearSamples = 0;
          this.inflectionTime = now;
          this.concentricStartTime = 0;
          this.currentMinAngle = angle;
          this.currentMaxAngle = angle;
          this.currentRepFaults.clear();
          this.currentRepTrajectory = [t.readyAngle];
          if (this.isMidSetPaused) {
            this.wasPausedBeforeCurrentRep = true;
            this.isMidSetPaused = false;
            this.pauseSec = 0;
            this.onPauseChange(false, { repCount: this.repCount, pauseSec: 0 });
          }
          this.setState(FSM_STATES.ECCENTRIC);
        }
        break;
      }

      case FSM_STATES.ECCENTRIC: {
        const newPeak = isDecreasingMotion ? angle < this.currentMinAngle : angle > this.currentMaxAngle;
        if (newPeak) this.inflectionTime = now;
        this.currentMinAngle = Math.min(this.currentMinAngle, angle);
        this.currentMaxAngle = Math.max(this.currentMaxAngle, angle);

        // Respect the exercise's minimum full range in either direction.
        const reachedInflection = this.reachedDepth(angle);

        // A small reversal mid-way is not a turn. Wait for depth, or for
        // a return to the start zone to reject a genuinely shallow attempt.
        const returned = this.reachedReturn(angle);
        if (reachedInflection) {
          this.lastPeakSample = now;
          this.setState(FSM_STATES.INFLECTION);
        } else if (returned) {
          this.tryCompleteRep(angle, now, patternValidation);
        }
        break;
      }

      case FSM_STATES.INFLECTION: {
        const newPeak = isDecreasingMotion ? angle < this.currentMinAngle : angle > this.currentMaxAngle;
        if (newPeak) this.inflectionTime = now;
        this.currentMinAngle = Math.min(this.currentMinAngle, angle);
        this.currentMaxAngle = Math.max(this.currentMaxAngle, angle);

        if (Math.abs(angle - (isDecreasingMotion ? this.currentMinAngle : this.currentMaxAngle)) <= 3) {
          this.lastPeakSample = now;
        }

        // Moving into concentric phase
        const startedReturn = isDecreasingMotion
          ? angle >= this.currentMinAngle + MIN_REVERSAL_DEG
          : angle <= this.currentMaxAngle - MIN_REVERSAL_DEG;

        if (startedReturn) {
          this.concentricStartTime = now;
          this.bestReturn = romPct;
          this.reversalSince = null;
          this.setState(FSM_STATES.CONCENTRIC);
        }
        break;
      }

    }

    // A second descent before lockout must not stitch two incomplete cycles together.
    if (this.state === FSM_STATES.CONCENTRIC) {
      this.bestReturn = Math.min(this.bestReturn, romPct);
      // A single jump between tracked limbs should not terminate the return.
      const reversing = this.bestReturn < 60 && romPct > this.bestReturn + 18;
      if (!reversing) this.reversalSince = null;
      else this.reversalSince ??= now;
      if (reversing && now - this.reversalSince >= 160) {
        this.partialReps++;
        this.attemptCue = 'Finish the return phase';
        this.attemptCueUntil = now + 2200;
        this.setState(FSM_STATES.IDLE);
      }
    }

    // Mid-set pause detection: athlete rested between reps while still in frame.
    if (this.repCount >= 1 && this.lastRepCompletedAt != null &&
        (this.state === FSM_STATES.READY || this.state === FSM_STATES.IDLE)) {
      const medIntervalSec = median(this.repIntervals) ?? 2.2;
      const pauseThresholdMs = Math.max(MIN_PAUSE_MS, medIntervalSec * PAUSE_INTERVAL_MULTIPLIER * 1000);
      const elapsedMs = now - this.lastRepCompletedAt;
      if (elapsedMs >= pauseThresholdMs) {
        const nextPauseSec = Math.floor(elapsedMs / 1000);
        const enteringPause = !this.isMidSetPaused;
        this.isMidSetPaused = true;
        this.pauseSec = nextPauseSec;
        if (enteringPause) {
          this.onPauseChange(true, { repCount: this.repCount, pauseSec: nextPauseSec });
        }
      }
    }

    // Record faults AFTER state transition so that frames where the rep starts
    // (READY→ECCENTRIC in one update) are attributed to the active ECCENTRIC phase
    const isActivePhase = this.state === FSM_STATES.ECCENTRIC ||
      this.state === FSM_STATES.INFLECTION ||
      this.state === FSM_STATES.CONCENTRIC;
    if (isActivePhase) {
      if (form?.scope !== this.formScope) this.formScope = null;
      this.formSamples++;
      if (!activeFaults.length) this.clearSamples++;
    }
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
      isPaused: this.isMidSetPaused,
      pauseSec: this.pauseSec,
      lastRep: this.repsHistory[this.repsHistory.length - 1] || null,
      repQualities: this.repQualities,
      tempo: measureTempo(this, now),
      attemptCue: now < this.attemptCueUntil ? this.attemptCue : null,
    });
  }

  reachedDepth(angle) {
    const t = this.thresholds;
    const depth = t.parallelRom ?? t.fullRom;
    const hitAngle = this.isDecreasingMotion ? angle <= depth : angle >= depth;
    const romPct = calculateRomPct(angle, t.readyAngle, t.fullRom);
    return hitAngle || romPct >= this.acceptRomPct;
  }

  reachedReturn(angle) {
    const t = this.thresholds;
    const effectiveLockout = t.lockoutAngle ?? t.readyAngle;
    const hitLockout = this.isDecreasingMotion
      ? angle >= effectiveLockout
      : angle <= effectiveLockout;
    const romPct = calculateRomPct(angle, t.readyAngle, t.fullRom);
    return hitLockout || romPct <= 100 - this.acceptRomPct;
  }

  tryCompleteRep(angle, now, patternValidation) {
    const t = this.thresholds;
    const isDecreasingMotion = this.isDecreasingMotion;
    this.currentMinAngle = Math.min(this.currentMinAngle, angle);
    this.currentMaxAngle = Math.max(this.currentMaxAngle, angle);

    const reachedLockout = this.reachedReturn(angle);

    if (reachedLockout) {
      const peakAngle = isDecreasingMotion ? this.currentMinAngle : this.currentMaxAngle;

      // Anti-ghost-rep guards: discard reps that are too fast or too small
      const totalSwing = this.currentMaxAngle - this.currentMinAngle;
      const eccentricMs = this.inflectionTime - this.eccentricStartTime;
      const isTooFast = eccentricMs < this.minEccentricMs || now - Math.max(this.inflectionTime, this.lastPeakSample) < 100;
      const isTooSmall = totalSwing < this.minAngleSwing;
      const isFullRom = this.state === FSM_STATES.CONCENTRIC && this.reachedDepth(peakAngle);
      if (!isTooSmall && !isTooFast && !isFullRom) {
        if (this.rule.faults?.incompleteLockout) this.onFault('incompleteLockout', this.rule.faults.incompleteLockout);
        this.partialReps++;
        this.attemptCue = this.rule.faults?.incompleteLockout?.cue || 'Partial range, complete the movement';
        this.attemptCueUntil = now + 2200;
      }

      if (isTooFast || isTooSmall || !isFullRom) {
        // Reset without crediting the attempt.
        this.currentRepFaults.clear();
        this.currentRepTrajectory = [];
        this.returnedToStart = true;
        this.setState(FSM_STATES.READY);
        return;
      }

      // Rep successfully completed!
      this.repCount++;

      const repRomPct = calculateRomPct(peakAngle, t.readyAngle, t.fullRom);
      // Compare rep angle curve against pre-extracted reference clip profile (if available)
      const refMatch = this.referenceProfile
        ? scoreRepAgainstReference(this.currentRepTrajectory, this.referenceProfile)
        : null;
      this.currentRepTrajectory = [];

      // A score is the share of observed samples without a confirmed fault for
      // one continuously visible criterion. Unknown views have no score.
      const formScore = this.formScope && this.formSamples >= 5
        ? Math.round(100 * this.clearSamples / this.formSamples) : null;
      const refOk = !refMatch || refMatch.similarity >= 72;
      const isCleanHighRom = formScore === 100 && this.currentRepFaults.size === 0 && refOk;
      const status = isCleanHighRom ? 'PERFECT' : 'VALID';
      const { actual } = measureTempo(this, now);
      const [firstSec, squeezeSec, lastSec] = actual;
      const loweringSec = this.plan.firstLower ? firstSec : lastSec;
      const workSec = this.plan.firstLower ? lastSec : firstSec;
      const eccentricSec = loweringSec;
      const concentricSec = workSec;
      const isFastReturn = loweringSec < this.minLoweringSec;

      const afterPause = this.wasPausedBeforeCurrentRep;
      this.wasPausedBeforeCurrentRep = false;
      if (this.lastRepCompletedAt != null && !afterPause) {
        const intervalSec = (now - this.lastRepCompletedAt) / 1000;
        if (intervalSec > 0.2) this.repIntervals.push(intervalSec);
      }
      this.lastRepCompletedAt = now;

      // Fatigue / velocity-loss detection: compare working phase time against reps 2-5 baseline.
      const baseSamples = this.repsHistory.slice(1, 5).map(r => r.workSec).filter(v => Number.isFinite(v) && v > 0);
      const baselineWorkSec = baseSamples.length >= 2 ? median(baseSamples) : null;
      const velocityLossPct = baselineWorkSec && workSec > baselineWorkSec
        ? Math.min(99, Math.round((1 - baselineWorkSec / workSec) * 100))
        : 0;
      const isSlowing = Boolean(!afterPause && baselineWorkSec && this.repCount >= 5 &&
        workSec >= baselineWorkSec * SLOWING_RATIO_THRESHOLD);

      const repData = {
        repIndex: this.repCount,
        repNumber: this.repCount,
        status,
        quality: isCleanHighRom ? 'CLEAN_HIGH_ROM' : 'STANDARD_ROM',
        formScore,
        formSamples: this.formSamples,
        clearSamples: this.clearSamples,
        romPct: repRomPct,
        isFullRom,
        formScope: formScore == null ? null : this.formScope,
        phaseSeconds: actual,
        tempoCue: tempoCorrection(this.plan, actual),
        isCleanHighRom,
        minAngle: this.currentMinAngle,
        maxAngle: this.currentMaxAngle,
        eccentricSec,
        concentricSec,
        workSec,
        loweringSec,
        squeezeSec,
        isFastReturn,
        isSlowing,
        velocityLossPct,
        afterPause,
        durationSec: Number((eccentricSec + squeezeSec + concentricSec).toFixed(1)),
        phaseDurations: {
          eccentric: Math.round(eccentricSec * 1000),
          concentric: Math.round(concentricSec * 1000),
          squeeze: Math.round(squeezeSec * 1000),
        },
        errors: Array.from(this.currentRepFaults),
        faults: Array.from(this.currentRepFaults),
        faultCue: this.rule.faults?.[this.currentRepFaults.values().next().value]?.cue,
        patternMatchScore: patternValidation?.score ?? 1.0,
        ...(refMatch ? { referenceSimilarity: refMatch.similarity, dtwErrorDeg: refMatch.dtwErrorDeg } : {}),
        timestamp: new Date().toISOString(),
      };

      this.repsHistory.push(repData);
      this.repQualities = [...this.repQualities, classifyRepQuality(repData)];
      // Safe adaptive calibration: after the first 2 clean full reps, gently adapt
      // the effective parallelRom threshold (capped at ±12°) to the athlete's real
      // range and camera tilt without ever allowing shallow half-reps to count.
      if (this.repCount === 2 && !this.adaptiveApplied) {
        const peaks = this.repsHistory.map(r => (isDecreasingMotion ? r.minAngle : r.maxAngle)).filter(Number.isFinite);
        if (peaks.length === 2) {
          const avgPeak = (peaks[0] + peaks[1]) / 2;
          const baseDepth = t.parallelRom ?? t.fullRom;
          const rawShift = avgPeak - baseDepth;
          const clampedShift = Math.max(-12, Math.min(12, Math.round(rawShift * 0.5)));
          this.thresholds = { ...this.thresholds, parallelRom: baseDepth + clampedShift };
          this.adaptiveApplied = true;
        }
      }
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
    const totalSqueeze = this.repsHistory.reduce((a, r) => a + (r.squeezeSec ?? 0), 0);
    const totalLowering = this.repsHistory.reduce((a, r) => a + (r.loweringSec ?? r.concentricSec), 0);
    const count = Math.max(1, this.repsHistory.length);
    const scope = this.repsHistory[0].formScope;
    const canScore = scope && this.repsHistory.every(r => r.formScope === scope && Number.isFinite(r.formScore));
    const formSamples = this.repsHistory.reduce((n, r) => n + r.formSamples, 0);
    const clearSamples = this.repsHistory.reduce((n, r) => n + r.clearSamples, 0);
    const perfectReps = this.repsHistory.filter(r => r.status === 'PERFECT' || r.isCleanHighRom).length;
    const validReps = this.repsHistory.filter(r => r.status === 'VALID' || r.status === 'PERFECT').length;
    const partialReps = this.partialReps;
    const slowingReps = this.repsHistory.filter(r => r.isSlowing).length;
    const fastReturnReps = this.repsHistory.filter(r => r.isFastReturn).length;

    const refScored = this.repsHistory.filter(r => typeof r.referenceSimilarity === 'number');
    const averageReferenceSimilarity = refScored.length
      ? Math.round(refScored.reduce((a, r) => a + r.referenceSimilarity, 0) / refScored.length)
      : null;

    const summary = {
      completedReps: this.repCount,
      validReps,
      perfectReps,
      partialReps,
      slowingReps,
      fastReturnReps,
      targetReps: this.targetReps,
      reps: this.repsHistory,
      averageRomPct: Math.round(this.repsHistory.reduce((a, r) => a + r.romPct, 0) / count),
      formScore: canScore ? Math.round(100 * clearSamples / formSamples) : null,
      formScope: canScore ? scope : null,
      ...(averageReferenceSimilarity != null ? { averageReferenceSimilarity } : {}),
      ...(this.referenceProfile?.calibrationConfidence ? { calibrationConfidence: this.referenceProfile.calibrationConfidence } : {}),
      adaptiveCalibrated: Boolean(this.adaptiveApplied),
      tempo: {
        avgEccentricSec: Number((totalEccentric / count).toFixed(1)),
        avgConcentricSec: Number((totalConcentric / count).toFixed(1)),
        avgSqueezeSec: Number((totalSqueeze / count).toFixed(1)),
        avgLoweringSec: Number((totalLowering / count).toFixed(1)),
      },
    };

    this.onSetFinished(summary);
  }
}
