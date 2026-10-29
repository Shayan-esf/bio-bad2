/**
 * frontend/src/lib/vision/rep-counter-fsm.js
 * Finite State Machine (FSM) for rep counting, phase timing (tempo),
 * ROM validation, and automatic set completion.
 */

import { calculateAngle, calculateRomPct } from './biomechanics.js';

export const FSM_STATES = {
  IDLE: 'IDLE',
  READY: 'READY',
  ECCENTRIC: 'ECCENTRIC',
  INFLECTION: 'INFLECTION',
  CONCENTRIC: 'CONCENTRIC',
};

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
    this.eccentricStartTime = 0;
    this.inflectionTime = 0;
    this.currentRepFaults = new Set();

    // Inactivity / auto-complete tracking
    this.readySince = 0;
    this.lastMovementTime = Date.now();
    this.isSetCompleted = false;

    // Hysteresis threshold buffers
    this.thresholds = rule.thresholds || {
      readyAngle: 165,
      startEccentric: 150,
      fullRom: 85,
      parallelRom: 95,
      partialCutoff: 115,
      lockoutAngle: 165,
    };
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
   * Process a frame's joint angle and check for state transitions
   * @param {number} angle Measured joint angle
   * @param {Array<string>} activeFaults Any faults detected on this frame
   * @param {number} now Timestamp in ms
   */
  update(angle, activeFaults = [], now = Date.now()) {
    if (this.isSetCompleted) return;

    const t = this.thresholds;
    const isDecreasingMotion = t.readyAngle > t.fullRom; // e.g. Squat (170 -> 85)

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
        const hasStarted = isDecreasingMotion
          ? angle <= t.startEccentric
          : angle >= t.startEccentric;

        if (hasStarted) {
          this.eccentricStartTime = now;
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

        // Or starting to reverse direction before full ROM (partial rep)
        const isReversing = isDecreasingMotion
          ? (angle >= this.currentMinAngle + 12 && angle < t.startEccentric)
          : (angle <= this.currentMaxAngle - 12 && angle > t.startEccentric);

        if (reachedInflection || isReversing) {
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
      currentAngle: angle,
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
