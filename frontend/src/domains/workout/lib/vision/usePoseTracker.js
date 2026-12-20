/**
 * frontend/src/lib/vision/usePoseTracker.js
 * React hook for live camera stream, MediaPipe PoseLandmarker inference,
 * landmark smoothing, angle evaluation, and rep counting FSM.
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import {
  LandmarkSmoother,
  calculateAngle,
  calculateLateralRaiseAngle,
  calculateTrunkTilt,
  detectUserOrientation,
  MovementPatternValidator,
  isPlausibleHumanPose,
  evaluateSymmetry,
  detectRaisedSingleHand,
  getDistanceFramingHint,
} from './biomechanics.js';
import { analyzeForm, patternAngles, uprightDuringFloorExercise, visiblePoint as isLandmarkVisible } from './VisionFormAnalyzer.js';
import { RepCounterFSM, FSM_STATES } from './rep-counter-fsm.js';

// MediaPipe is ~1 MB of JS, and most sessions never open the vision coach, so it is a
// lazy chunk rather than part of the initial bundle. Vite rewrites this specifier at
// build time, so the chunk ships with the app and resolves offline.
let tasksVisionPromise = null;
function loadTasksVision() {
  if (!tasksVisionPromise) {
    tasksVisionPromise = import('@mediapipe/tasks-vision').catch(error => {
      tasksVisionPromise = null;
      throw error;
    });
  }
  return tasksVisionPromise;
}

// Wasm runtime and model weights, served from the app's own static assets so pose
// tracking needs no backend and no network. `base: './'` in vite.config.js means these
// resolve relative to the document, which is also what makes them work under Capacitor.
const LOCAL_WASM_PATH = 'models';
const LOCAL_MODEL_PATH = 'models/pose_landmarker_lite.task';

// Brief tracking blinks (< 250 ms) shouldn't discard a rep already in progress.
const POSE_LOST_GRACE_MS = 250;
// Require a plausible human pose to persist before locking on, rejecting single-frame object ghosts.
const HUMAN_CONFIRM_MS = 300;
// A posture fault must persist across multiple consecutive frames (~180 ms) before firing.
const FAULT_CONFIRM_MS = 180;
// Bilateral imbalance must persist before surfacing a coaching cue.
const SYMMETRY_CONFIRM_MS = 450;
// Hold one hand steadily overhead for 1.6s (after reps pause) to finish set hands-free.
const GESTURE_HOLD_MS = 1600;
const GESTURE_POST_REP_COOLDOWN_MS = 1200;
const GESTURE_MAX_DRIFT = 0.095;
const UI_INTERVAL_MS = 80;

function cameraError(err) {
  switch (err?.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Camera permission was denied. Enable camera access in your site or app settings.';
    case 'NotFoundError':
      return 'No camera was found. Check your camera connection if using an external one.';
    case 'NotReadableError':
    case 'AbortError':
      return 'Could not open the camera. Close any other apps using the camera.';
    default:
      return 'Could not start the camera. Please try again.';
  }
}

let landmarkerPromise;
let preferCpu = false;
function getPoseLandmarker() {
  landmarkerPromise ??= createLandmarker(LOCAL_WASM_PATH, LOCAL_MODEL_PATH)
    .catch(error => {
      landmarkerPromise = null;
      throw error;
    });
  return landmarkerPromise;
}

async function createLandmarker(wasmPath, modelPath) {
  const { FilesetResolver, PoseLandmarker } = await loadTasksVision();
  const vision = await FilesetResolver.forVisionTasks(wasmPath);
  const options = {
    runningMode: 'VIDEO',
    numPoses: 1,
    minPoseDetectionConfidence: 0.72,
    minPosePresenceConfidence: 0.72,
    minTrackingConfidence: 0.65,
  };
  const create = delegate => PoseLandmarker.createFromOptions(vision, {
    ...options,
    baseOptions: { modelAssetPath: modelPath, delegate },
  });

  // Avoid the cost of GPU readback when the browser only offers software WebGL.
  if (!preferCpu && typeof WebGL2RenderingContext !== 'undefined') {
    const probe = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    preferCpu = !probe;
    probe?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  if (preferCpu) return create('CPU');
  try {
    return await create('GPU');
  } catch (err) {
    // GPU delegate is unavailable on some browsers/drivers, and headless GPUs are
    // frequently blocklisted. The CPU delegate runs the identical graph, slower.
    console.warn('[usePoseTracker] GPU delegate failed, retrying on CPU:', err);
    return create('CPU');
  }
}

export function usePoseTracker({
  rule,
  targetReps = 10,
  countingEnabled = true,
  handsFreeEnabled = true,
  athleteProfile = null,
  facingMode = 'user',
  onRepComplete,
  onFault,
  onTypeMismatch,
  onPauseChange,
  onSetFinished,
  enabled = true,
  setIndex,
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const requestId = useRef(0);
  const sideRef = useRef(null);
  const landmarkerRef = useRef(null);
  const fsmRef = useRef(null);
  const smootherRef = useRef(new LandmarkSmoother());
  const worldSmootherRef = useRef(new LandmarkSmoother());
  const validatorRef = useRef(null);
  const progressRef = useRef(null);
  const cancelLoop = useRef(null);
  const holdRef = useRef({ ms: 0, totalMs: 0, lastTick: null, completed: false, lastAngle: null });
  const anchorXRef = useRef(null);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [isCameraStarting, setIsCameraStarting] = useState(false);
  const [actualFacingMode, setActualFacingMode] = useState(facingMode);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [error, setError] = useState(null);

  // Real-time telemetry state for UI
  const [poseData, setPoseData] = useState({
    landmarks: null,
    currentAngle: null,
    romPct: 0,
    repCount: 0,
    holdSec: 0,
    isHolding: false,
    state: FSM_STATES.IDLE,
    fps: 0,
    activeFaults: [],
    patternMismatch: false,
    patternValidation: null,
    orientation: null,
    orientationHint: null,
    symmetry: null,
    gesture: null,
    isPaused: false,
    pauseSec: 0,
    lastRep: null,
    repQualities: [],
    anchorX: null,
    anchorDrift: 0,
    tempo: null,
    form: null,
    attemptCue: null,
    // False when the joints this rule needs are not on screen. Without it, a plant or a
    // shadow that the model mistakes for a body quietly feeds garbage angles to the FSM
    // and the athlete sees "0 reps" with nothing explaining why.
    poseVisible: false,
  });

  const lastRepAtRef = useRef(0);
  // Latest callbacks, so the FSM is never rebuilt just because the parent re-rendered.
  const callbacksRef = useRef({ onRepComplete, onFault, onTypeMismatch, onPauseChange, onSetFinished, countingEnabled, handsFreeEnabled, athleteProfile });
  useEffect(() => {
    callbacksRef.current = { onRepComplete, onFault, onTypeMismatch, onPauseChange, onSetFinished, countingEnabled, handsFreeEnabled, athleteProfile };
  }, [onRepComplete, onFault, onTypeMismatch, onPauseChange, onSetFinished, countingEnabled, handsFreeEnabled, athleteProfile]);

  // Initialize or re-create FSM and PatternValidator when rule or targetReps change
  useEffect(() => {
    if (!rule || rule.metric === 'overlay') {
      fsmRef.current = null;
      validatorRef.current = null;
      return;
    }
    sideRef.current = null;
    anchorXRef.current = null;
    smootherRef.current.reset();
    worldSmootherRef.current.reset();
    validatorRef.current = new MovementPatternValidator(rule.patternSignature);
    progressRef.current = null;
    holdRef.current = { ms: 0, totalMs: 0, lastTick: null, completed: false, lastAngle: null };

    if (rule.metric === 'isometricHold') {
      fsmRef.current = null;
      setPoseData(prev => ({
        ...prev, landmarks: null, poseVisible: false, currentAngle: null, repCount: 0,
        tempo: null, form: null, attemptCue: null, activeFaults: [], gesture: null, symmetry: null,
        holdSec: 0, isHolding: false, romPct: 0, state: FSM_STATES.IDLE, patternMismatch: false, patternValidation: null,
        isPaused: false, pauseSec: 0, lastRep: null, repQualities: [], anchorX: null, anchorDrift: 0,
      }));
      return;
    }

    fsmRef.current = new RepCounterFSM(rule, {
      targetReps,
      onRepComplete: (rep, count) => {
        lastRepAtRef.current = performance.now();
        callbacksRef.current.onRepComplete?.(rep, count);
      },
      onFault: (faultId, faultMeta) => {
        callbacksRef.current.onFault?.(faultId, faultMeta);
      },
      onTypeMismatch: validation => {
        callbacksRef.current.onTypeMismatch?.(validation);
      },
      onPauseChange: (paused, info) => {
        callbacksRef.current.onPauseChange?.(paused, info);
      },
      onSetFinished: summary => {
        callbacksRef.current.onSetFinished?.(summary);
      },
      onProgress: p => { progressRef.current = p; },
    });
    setPoseData(prev => ({
      ...prev, landmarks: null, poseVisible: false, currentAngle: null, repCount: 0, holdSec: 0, isHolding: false,
      romPct: 0, state: FSM_STATES.IDLE, patternMismatch: false, patternValidation: null,
      isPaused: false, pauseSec: 0, lastRep: null, repQualities: [], anchorX: null, anchorDrift: 0,
      tempo: null, form: null, attemptCue: null, activeFaults: [], gesture: null, symmetry: null,
    }));
  }, [rule, targetReps, setIndex]);

  const stopCamera = useCallback(() => {
    requestId.current++;
    cancelLoop.current?.();
    const session = streamRef.current;
    streamRef.current = null;
    if (session) {
      session.video.srcObject = null;
      session.stream.getTracks().forEach(track => track.stop());
    }
    fsmRef.current?.update(null, [], performance.now(), null, false);
    smootherRef.current.reset();
    worldSmootherRef.current.reset();
    validatorRef.current?.reset();
    progressRef.current = null;
    sideRef.current = null;
    holdRef.current.lastTick = null;
    anchorXRef.current = null;
    setIsCameraStarting(false);
    setIsModelLoading(false);
    setIsCameraActive(false);
    setPoseData(prev => ({
      ...prev, landmarks: null, poseVisible: false, currentAngle: null, romPct: 0,
      fps: 0, state: FSM_STATES.IDLE, activeFaults: [], tempo: null, form: null, attemptCue: null, patternMismatch: false, patternValidation: null,
      symmetry: null, gesture: null,
    }));
  }, []);

  const startCamera = useCallback(async () => {
    if (!enabled || !rule) return;
    stopCamera();
    setError(null);
    if (!window.isSecureContext) {
      setError('Camera access requires HTTPS or localhost.');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('This browser does not support camera access.');
      return;
    }

    const id = requestId.current;
    const video = videoRef.current;
    if (!video) return;
    setIsCameraStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facingMode }, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } },
        audio: false,
      });
      if (id !== requestId.current || videoRef.current !== video) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }

      streamRef.current = { stream, video };
      const track = stream.getVideoTracks()[0];
      setActualFacingMode(track?.getSettings?.().facingMode || facingMode);
      track?.addEventListener('ended', () => {
        if (id !== requestId.current) return;
        stopCamera();
        setError('Camera connection was lost. Please try again.');
      }, { once: true });
      video.srcObject = stream;
      await video.play();
      if (id !== requestId.current) return;
    } catch (err) {
      if (id !== requestId.current) return;
      stopCamera();
      setError(cameraError(err));
      return;
    }

    setIsCameraStarting(false);
    setIsModelLoading(true);
    try {
      const model = await getPoseLandmarker();
      if (id !== requestId.current) return;
      landmarkerRef.current = model;
      setIsModelLoading(false);
      setIsCameraActive(true);
    } catch (err) {
      if (id !== requestId.current) return;
      console.warn('[usePoseTracker] Model initialization failed:', err);
      stopCamera();
      setError('Could not load the pose detection model. Please try again.');
    }
  }, [enabled, facingMode, rule, stopCamera]);

  useEffect(() => {
    startCamera();
    return stopCamera;
  }, [startCamera, stopCamera]);

  const finishSet = useCallback(() => {
    if (rule?.metric === 'isometricHold') {
      const h = holdRef.current;
      const completedSec = Math.max(1, Math.round(h.ms / 1000));
      if (h.completed || h.ms < 500) return;
      h.completed = true;
      const stability = h.totalMs > 0 ? Math.round((h.ms / h.totalMs) * 100) : 100;
      const formScore = stability;
      callbacksRef.current.onSetFinished?.({
        isTimed: true,
        completedSec,
        completedReps: completedSec,
        targetSec: targetReps,
        targetReps,
        validReps: 1,
        partialReps: 0,
        averageRomPct: stability,
        formScore,
        reps: [],
      });
      return;
    }
    fsmRef.current?.finishSet();
  }, [rule, targetReps]);
  const finishSetRef = useRef(finishSet);
  useEffect(() => { finishSetRef.current = finishSet; }, [finishSet]);

  // Inference loop
  useEffect(() => {
    if (!isCameraActive || !enabled) return;

    const source = videoRef.current;
    const useVideoClock = typeof source?.requestVideoFrameCallback === 'function' &&
      typeof source?.cancelVideoFrameCallback === 'function';
    let frameId;
    let cancelled = false;
    let lastVideoTime = -1;
    let lastUiAt = -Infinity;
    let inferenceInterval = 50;
    let lastState;
    const publish = (next, now) => {
      if (next.state === lastState && now - lastUiAt < UI_INTERVAL_MS) return;
      lastUiAt = now;
      lastState = next.state;
      setPoseData(prev => ({ ...prev, ...next }));
    };
    let frameCount = 0;
    let fpsLastSample = performance.now();
    let currentFps = 0;
    let lastInferenceAt = performance.now();
    let stalled = false;
    let angleSamples = [];
    let sampledSide = null;
    let poseLostSince = null;
    let humanSince = null;
    let humanConfirmed = false;
    let asymStatus = 'balanced';
    let asymSince = null;
    let gestureHold = null; // { side, startAt, anchor }
    let gestureTriggered = false;
    const faultSince = new Map();

    const clearTracking = (now) => {
      lastState = undefined;
      angleSamples = [];
      sampledSide = null;
      poseLostSince = null;
      humanSince = null;
      humanConfirmed = false;
      asymStatus = 'balanced';
      asymSince = null;
      gestureHold = null;
      faultSince.clear();
      fsmRef.current?.update(null, [], now, null, false);
      smootherRef.current.reset();
      worldSmootherRef.current.reset();
      validatorRef.current?.reset();
      progressRef.current = null;
      anchorXRef.current = null;
      sideRef.current = null;
      holdRef.current.lastTick = null;
    };

    const checkStall = () => {
      if (performance.now() - lastInferenceAt > 600 && !stalled) {
        stalled = true;
        clearTracking(performance.now());
        setPoseData(prev => ({
          ...prev, landmarks: null, poseVisible: false, currentAngle: null, romPct: 0, fps: 0, gesture: null, symmetry: null,
          state: FSM_STATES.IDLE, activeFaults: [], tempo: null, form: null, attemptCue: null, patternMismatch: false, patternValidation: null,
        }));
      }
    };
    const schedule = () => {
      if (cancelled) return;
      frameId = useVideoClock ? source.requestVideoFrameCallback(renderLoop) : requestAnimationFrame(renderLoop);
    };
    const renderLoop = (_, metadata) => {
      if (cancelled) return;
      const video = videoRef.current;
      const landmarker = landmarkerRef.current;
      if (video && landmarker && video.readyState >= 2) {
        const mediaTime = metadata?.mediaTime ?? video.currentTime;
        const now = performance.now();
        if (mediaTime !== lastVideoTime && (lastVideoTime < 0 || now - lastInferenceAt >= inferenceInterval - 2)) {
          lastVideoTime = mediaTime;

          // Measure FPS
          frameCount++;
          if (now - fpsLastSample >= 1000) {
            currentFps = Math.round((frameCount * 1000) / (now - fpsLastSample));
            frameCount = 0;
            fpsLastSample = now;
          }

          // Run inference
          if (!stalled && now - lastInferenceAt > 500) clearTracking(now);
          lastInferenceAt = now;
          stalled = false;
          let result;
          try {
            result = landmarker.detectForVideo(video, now);
            // Bound inference to ~10–20 Hz and leave slow devices time to paint.
            const budget = Math.min(100, Math.max(50, (performance.now() - now) * 2));
            inferenceInterval += (budget - inferenceInterval) * 0.2;
          } catch (err) {
            console.warn('[usePoseTracker] Pose inference failed:', err);
            preferCpu = true;
            landmarkerPromise = null;
            landmarkerRef.current = null;
            try { landmarker.close(); } catch { /* The failed delegate may already be disposed. */ }
            stopCamera();
            setError('Pose processing stopped. Please try again.');
            return;
          }
          const candidateLandmarks = result.landmarks?.[0];
          const isHumanFrame = Boolean(candidateLandmarks && isPlausibleHumanPose(candidateLandmarks, callbacksRef.current.athleteProfile));
          if (isHumanFrame) {
            if (humanSince == null) humanSince = now;
            if (!humanConfirmed && now - humanSince >= HUMAN_CONFIRM_MS) {
              humanConfirmed = true;
            }
          } else if (!humanConfirmed) {
            humanSince = null;
          }
          const rawLandmarks = isHumanFrame && humanConfirmed ? candidateLandmarks : null;
          if (!rawLandmarks) {
            faultSince.clear();
            gestureHold = null;
            if (isHumanFrame) {
              // Still in the initial human-confirmation window; don't let pose-lost grace
              // fire clearTracking() and wipe humanSince before HUMAN_CONFIRM_MS elapses.
              poseLostSince = null;
            } else if (humanConfirmed) {
              if (poseLostSince == null) poseLostSince = now;
              if (now - poseLostSince >= POSE_LOST_GRACE_MS) {
                clearTracking(now);
                setPoseData(prev => ({
                  ...prev, landmarks: null, poseVisible: false, currentAngle: null, romPct: 0, fps: currentFps,
                  state: FSM_STATES.IDLE, activeFaults: [], tempo: null, form: null, attemptCue: null, patternMismatch: false, patternValidation: null, orientationHint: null,
                  symmetry: null, gesture: null,
                }));
              }
            }
          } else if (rule.metric === 'overlay') {
            poseLostSince = null;
            const landmarks = smootherRef.current.smooth(rawLandmarks, now);
            publish({
              landmarks, poseVisible: true, fps: currentFps, currentAngle: null,
              activeJoints: [], activeFaults: [], patternMismatch: false, state: 'READY', romPct: 0,
            }, now);
          } else {
            const smoothed = smootherRef.current.smooth(rawLandmarks, now);
            const world = result.worldLandmarks?.[0];
            const aspect = video.videoWidth / video.videoHeight || 1;
            const geometry = world?.length === rawLandmarks.length && world.every(p => Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z))
              ? worldSmootherRef.current.smooth(world, now)
              : smoothed.map(point => ({ ...point, x: point.x * aspect, z: 0 }));
            const usesTrunkTilt = rule.metric === 'trunkTilt';
            const tilt = usesTrunkTilt ? calculateTrunkTilt(smoothed.map(p => ({ ...p, x: p.x * aspect }))) : null;
            const jointsFor = side => rule.angleJoints?.[side];
            const isLateralRaise = rule.id === 'lateral_raise';
            const oppositeShoulder = side => side === 'left' ? 12 : 11;
            const visible = side => jointsFor(side)?.every(i => isLandmarkVisible(rawLandmarks[i])) &&
              (!isLateralRaise || isLandmarkVisible(rawLandmarks[oppositeShoulder(side)]));
            const confidence = side => Math.min(...jointsFor(side).map(i => rawLandmarks[i].visibility ?? 1));
            const measured = {};
            const angleFor = side => {
              if (side in measured) return measured[side];
              const [a, joint, b] = jointsFor(side).map(i => geometry[i]);
              measured[side] = isLateralRaise ? calculateLateralRaiseAngle(a, joint, geometry[oppositeShoulder(side)], b)
                : calculateAngle(a, joint, b, true);
              return measured[side];
            };
            const fsm = fsmRef.current;
            const lockedSide = rule.lockedSide === 'left' || rule.lockedSide === 'right' ? rule.lockedSide : null;
            const visibleSides = usesTrunkTilt
              ? []
              : (lockedSide ? [lockedSide] : ['left', 'right']).filter(visible);
            if (!usesTrunkTilt && (!sideRef.current || !visible(sideRef.current) || (lockedSide && sideRef.current !== lockedSide))) {
              sideRef.current = [...visibleSides].sort((a, b) => confidence(b) - confidence(a))[0] ?? null;
            }
            if (isLateralRaise && !lockedSide && fsm?.state === FSM_STATES.READY && fsm.returnedToStart) {
              const leading = [...visibleSides].sort((a, b) => angleFor(b) - angleFor(a))[0];
              if (leading && angleFor(leading) >= rule.thresholds.startEccentric) sideRef.current = leading;
            }
            const orientation = detectUserOrientation(smoothed, aspect);
            const profile = orientation.startsWith('side') && !rule.alternating && !isLateralRaise;
            if (profile && visibleSides.length === 2) {
              const near = orientation === 'side_left' ? 'left' : 'right';
              const far = near === 'left' ? 'right' : 'left';
              sideRef.current = confidence(near) >= confidence(far) - 0.1 ? near : far;
            }
            const side = sideRef.current;
            const validLandmarks = usesTrunkTilt
              ? tilt.confidence >= 0.5 && [11, 12, 23, 24].every(i => isLandmarkVisible(rawLandmarks[i]))
              : Boolean(side && visible(side));
            let measuredAngle = null;
            let activeSide = side;
            let bilateralAngles = null;
            if (validLandmarks) {
              if (usesTrunkTilt) {
                measuredAngle = tilt.tilt;
              } else if (!profile && !lockedSide && (rule.bilateral || rule.alternating || isLateralRaise) && visibleSides.length === 2) {
                const wL = confidence('left');
                const wR = confidence('right');
                const aL = angleFor('left');
                const aR = angleFor('right');
                if (!rule.alternating) bilateralAngles = [aL, aR];
                const isDecreasing = (rule.thresholds?.readyAngle ?? 165) > (rule.thresholds?.fullRom ?? 85);
                // For alternating / single-limb exercises (or when one limb clearly leads while the
                // other rests), track the active limb instead of averaging it with the resting limb.
                if (!rule.alternating && !isLateralRaise && Math.abs(aL - aR) >= 22) {
                  measuredAngle = angleFor(side);
                } else if (rule.alternating || Math.abs(aL - aR) >= 22) {
                  const leftLeads = isDecreasing ? aL <= aR : aL >= aR;
                  activeSide = leftLeads ? 'left' : 'right';
                  measuredAngle = leftLeads ? aL : aR;
                } else {
                  measuredAngle = Math.round((aL * wL + aR * wR) / Math.max(0.01, wL + wR));
                }
              } else {
                measuredAngle = angleFor(side);
              }
            }
            const poseVisible = Number.isFinite(measuredAngle);
            if (!poseVisible) {
              faultSince.clear();
              gestureHold = null;
              if (poseLostSince == null) poseLostSince = now;
              if (now - poseLostSince >= POSE_LOST_GRACE_MS) {
                clearTracking(now);
                setPoseData(prev => ({
                  ...prev, landmarks: smoothed, poseVisible: false, currentAngle: null, romPct: 0, fps: currentFps,
                  state: FSM_STATES.IDLE, activeFaults: [], tempo: null, form: null, attemptCue: null, patternMismatch: false, patternValidation: null, orientationHint: null,
                  symmetry: null, gesture: null,
                }));
              }
            } else {
              poseLostSince = null;
              const activeKey = !profile && (rule.bilateral || rule.alternating) && visibleSides.length === 2 ? 'both' : activeSide;
              if (sampledSide !== activeKey) {
                angleSamples = [];
                sampledSide = activeKey;
              }
              angleSamples = [...angleSamples.slice(-2), measuredAngle];
              // A single bad landmark frame should not become the peak of a rep.
              const angle = angleSamples.length === 3 && (currentFps === 0 || currentFps >= 9)
                ? [...angleSamples].sort((a, b) => a - b)[1] : measuredAngle;

              // Check user orientation and height-calibrated camera distance against rule preference
              let orientationHint = getDistanceFramingHint(rawLandmarks, callbacksRef.current.athleteProfile);
              if (!orientationHint) {
                if (rule.preferredOrientation === 'front' && orientation.startsWith('side')) {
                  orientationHint = 'Face the camera for better accuracy.';
                } else if (rule.preferredOrientation === 'side' && orientation === 'front') {
                  orientationHint = 'Turn slightly sideways for better accuracy.';
                }
              }

              const upright = uprightDuringFloorExercise(rule, rawLandmarks, activeSide, aspect);
              if (upright) orientationHint = rule.framingHint;
              const form = analyzeForm({
                rule, raw: rawLandmarks, image: smoothed, geometry, orientation, side: activeSide,
                angle, tilt: tilt?.tilt,
              });
              const rawFaults = callbacksRef.current.countingEnabled ? form.faults : [];

              // Debounce faults so single-frame landmark jitter never triggers false alerts.
              const rawSet = new Set(rawFaults);
              for (const key of Array.from(faultSince.keys())) {
                if (!rawSet.has(key)) faultSince.delete(key);
              }
              const detectedFaults = [];
              for (const faultId of rawFaults) {
                if (!faultSince.has(faultId)) faultSince.set(faultId, now);
                if (now - faultSince.get(faultId) >= FAULT_CONFIRM_MS) {
                  detectedFaults.push(faultId);
                }
              }

              // Live bilateral symmetry balance (debounced so single-frame noise never nags)
              let symmetry = null;
              if (bilateralAngles && orientation === 'front' && confidence('left') >= 0.75 && confidence('right') >= 0.75) {
                const rawSym = evaluateSymmetry(bilateralAngles[0], bilateralAngles[1], rule);
                if (rawSym.status !== 'balanced') {
                  if (asymStatus !== rawSym.status) {
                    asymStatus = rawSym.status;
                    asymSince = now;
                  }
                  const confirmed = asymSince != null && now - asymSince >= SYMMETRY_CONFIRM_MS;
                  symmetry = confirmed
                    ? rawSym
                    : { ...rawSym, status: 'balanced', hint: null };
                } else {
                  asymStatus = 'balanced';
                  asymSince = null;
                  symmetry = rawSym;
                }
              } else {
                asymStatus = 'balanced';
                asymSince = null;
              }

              // Hands-free finish gesture: hold one hand high overhead & still for 1.6s after >=1 rep
              let gesture = null;
              const completedCount = rule.metric === 'isometricHold'
                ? Math.floor(holdRef.current.ms / 1000)
                : (fsmRef.current?.repCount || 0);
              const canUseGesture = callbacksRef.current.handsFreeEnabled &&
                callbacksRef.current.countingEnabled &&
                !gestureTriggered &&
                completedCount >= 1 &&
                (now - lastRepAtRef.current >= GESTURE_POST_REP_COOLDOWN_MS);
              if (canUseGesture) {
                const detected = detectRaisedSingleHand(rawLandmarks);
                if (detected) {
                  if (!gestureHold || gestureHold.side !== detected.side) {
                    gestureHold = { side: detected.side, startAt: now, anchor: detected.point };
                  } else {
                    const drift = Math.hypot(detected.point.x - gestureHold.anchor.x, detected.point.y - gestureHold.anchor.y);
                    if (drift > GESTURE_MAX_DRIFT) {
                      gestureHold = { side: detected.side, startAt: now, anchor: detected.point };
                    }
                  }
                  const progress = Math.min(1, (now - gestureHold.startAt) / GESTURE_HOLD_MS);
                  gesture = {
                    active: true,
                    side: detected.side,
                    point: smoothed[detected.side === 'L' ? 15 : 16] || detected.point,
                    progress,
                    label: 'Log set',
                  };
                  if (progress >= 1) {
                    gestureTriggered = true;
                    gestureHold = null;
                    finishSetRef.current?.();
                  }
                } else {
                  gestureHold = null;
                }
              } else {
                gestureHold = null;
              }

              // Timed / isometric hold evaluation (plank, side plank, wall sit, dead hang)
              if (rule.metric === 'isometricHold') {
                const minA = rule.thresholds?.minAngle ?? 145;
                const maxA = rule.thresholds?.maxAngle ?? 185;
                const isHolding = !upright && angle >= minA && angle <= maxA;
                const h = holdRef.current;
                const activeCounting = callbacksRef.current.countingEnabled && !h.completed;
                if (activeCounting && h.lastTick != null) {
                  const dt = Math.min(250, Math.max(0, now - h.lastTick));
                  h.totalMs += dt;
                  if (isHolding) h.ms += dt;
                }
                h.lastTick = activeCounting ? now : null;
                const holdSec = Math.floor(h.ms / 1000);
                const holdPct = targetReps > 0 ? Math.min(100, Math.round((holdSec / targetReps) * 100)) : (isHolding ? 100 : 0);
                const holdFaults = activeCounting && !isHolding ? ['formBreak'] : [];

                if (activeCounting && targetReps > 0 && h.ms >= targetReps * 1000 && !h.completed) {
                  h.completed = true;
                  const stability = h.totalMs > 0 ? Math.round((h.ms / h.totalMs) * 100) : 100;
                  callbacksRef.current.onSetFinished?.({
                    isTimed: true,
                    completedSec: targetReps,
                    completedReps: targetReps,
                    targetSec: targetReps,
                    targetReps,
                    validReps: 1,
                    partialReps: 0,
                    averageRomPct: stability,
                    formScore: stability,
                    reps: [],
                  });
                }

                publish({
                  landmarks: smoothed,
                  activeJoints: activeSide ? jointsFor(activeSide) : null,
                  currentAngle: angle,
                  romPct: holdPct,
                  holdSec,
                  isHolding,
                  state: !activeCounting ? FSM_STATES.IDLE : (isHolding ? 'HOLDING' : 'PAUSED'),
                  fps: currentFps,
                  activeFaults: holdFaults,
                  poseVisible: true,
                  orientation,
                  orientationHint,
                  symmetry,
                  gesture,
                  patternMismatch: false,
                  patternValidation: { isMatch: true, score: 1 },
                }, now);
              } else {
                const counting = callbacksRef.current.countingEnabled;
                const fsm = fsmRef.current;
                let patternValidation = { isMatch: true };
                if (upright) {
                  patternValidation = { isMatch: false, reason: 'upright' };
                } else if (counting && validatorRef.current) {
                  const angles = patternAngles(rule, angle, rawLandmarks, geometry);
                  patternValidation = validatorRef.current.recordFrame({ angles }, now);
                }
                if (!counting) {
                  validatorRef.current?.reset();
                  progressRef.current = null;
                }
                fsm?.update(angle, detectedFaults, now, patternValidation, counting, form);
                const progress = progressRef.current;

                // Reference vertical alignment line: lock onto the key landmark when the set arms.
                let anchorX = anchorXRef.current;
                let anchorDrift = 0;
                if (counting && rule.id === 'bicep_curl') {
                  const activeIdx = activeSide ? jointsFor(activeSide)?.[1] : null;
                  const anchorPt = activeIdx != null ? smoothed[activeIdx] : null;
                  if (anchorPt && Number.isFinite(anchorPt.x)) {
                    if (anchorXRef.current == null || (fsmRef.current?.repCount === 0 && fsmRef.current?.state === FSM_STATES.READY)) {
                      anchorXRef.current = anchorXRef.current == null
                        ? anchorPt.x
                        : anchorXRef.current + (anchorPt.x - anchorXRef.current) * 0.15;
                    }
                    anchorX = anchorXRef.current;
                    anchorDrift = Math.abs(anchorPt.x - anchorX);
                  }
                } else {
                  anchorXRef.current = null;
                  anchorX = null;
                }

                publish({
                  landmarks: smoothed,
                  activeJoints: activeSide ? jointsFor(activeSide) : null,
                  currentAngle: angle,
                  ...progress,
                  romPct: progress?.romPct ?? 0,
                  state: progress?.state ?? FSM_STATES.IDLE,
                  tempo: progress?.tempo ?? null,
                  attemptCue: progress?.attemptCue ?? null,
                  form,
                  fps: currentFps,
                  activeFaults: detectedFaults,
                  poseVisible: true,
                  orientation,
                  orientationHint,
                  symmetry,
                  gesture,
                  anchorX,
                  anchorDrift,
                  patternMismatch: !patternValidation.isMatch,
                  patternValidation,
                }, now);
              }
            }
          }
        }
      }
      schedule();
    };

    const watchdog = setInterval(checkStall, 250);
    cancelLoop.current = () => {
      cancelled = true;
      clearInterval(watchdog);
      if (useVideoClock) source.cancelVideoFrameCallback(frameId);
      else cancelAnimationFrame(frameId);
    };
    schedule();
    return cancelLoop.current;
  }, [isCameraActive, enabled, rule, setIndex, stopCamera, targetReps]);

  return {
    videoRef,
    isModelLoading,
    isCameraStarting,
    actualFacingMode,
    isCameraActive,
    error,
    poseData,
    startCamera,
    stopCamera,
    finishSet,
  };
}
