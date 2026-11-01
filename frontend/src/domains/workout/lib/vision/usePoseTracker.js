/**
 * frontend/src/lib/vision/usePoseTracker.js
 * React hook for live camera stream, MediaPipe PoseLandmarker inference,
 * landmark smoothing, angle evaluation, and rep counting FSM.
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import {
  LandmarkSmoother,
  calculateAngle,
  calculateTrunkTilt,
  checkKneeValgus,
  checkElbowFlare,
  checkExcessiveLean,
  checkExcessiveSideBend,
  extractFrameFeatures,
  MovementPatternValidator,
} from './biomechanics.js';
import { RepCounterFSM, FSM_STATES } from './rep-counter-fsm.js';

// MediaPipe is ~1 MB of JS, and most sessions never open the vision coach, so it is a
// lazy chunk rather than part of the initial bundle. Vite rewrites this specifier at
// build time, so the chunk ships with the app and resolves offline.
let tasksVisionPromise = null;
function loadTasksVision() {
  if (!tasksVisionPromise) tasksVisionPromise = import('@mediapipe/tasks-vision');
  return tasksVisionPromise;
}

// Wasm runtime and model weights, served from the app's own static assets so pose
// tracking needs no backend and no network. `base: './'` in vite.config.js means these
// resolve relative to the document, which is also what makes them work under Capacitor.
const LOCAL_WASM_PATH = 'models';
const LOCAL_MODEL_PATH = 'models/pose_landmarker_lite.task';

// Trouble-shooting fallbacks, used only when the local mirror is absent (a dev checkout
// that never ran scripts/download-pose-models.mjs). Version pinned to the installed
// package so the wasm runtime always matches the JS that loads it.
const MEDIAPIPE_VERSION = '0.10.35';
const CDN_WASM_PATH = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`;
const CDN_MODEL_PATH = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

let cachedLandmarker = null;

// A landmark whose visibility MediaPipe reports below this is treated as off-screen.
const MIN_LANDMARK_VISIBILITY = 0.4;
const isLandmarkVisible = p => !!p && (p.visibility == null || p.visibility >= MIN_LANDMARK_VISIBILITY);

// FilesetResolver.forVisionTasks() only builds URLs — it never fetches, so a missing
// local asset surfaces later inside createFromOptions as an opaque failure. Probe the
// assets explicitly to decide between the local mirror and the CDN.
async function existsLocally(url) {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    return res.ok;
  } catch {
    return false;
  }
}

async function getPoseLandmarker() {
  if (cachedLandmarker) return cachedLandmarker;

  const [hasLocalWasm, hasLocalModel] = await Promise.all([
    existsLocally(`${LOCAL_WASM_PATH}/vision_wasm_internal.js`),
    existsLocally(LOCAL_MODEL_PATH),
  ]);

  if (!hasLocalWasm) {
    console.warn('[usePoseTracker] Local wasm mirror missing, using CDN. Run `node scripts/download-pose-models.mjs` for offline support.');
  }
  if (!hasLocalModel) {
    console.warn('[usePoseTracker] Local model missing, using CDN. Run `node scripts/download-pose-models.mjs` for offline support.');
  }

  const wasmPath = hasLocalWasm ? LOCAL_WASM_PATH : CDN_WASM_PATH;
  const modelPath = hasLocalModel ? LOCAL_MODEL_PATH : CDN_MODEL_PATH;

  const { FilesetResolver, PoseLandmarker } = await loadTasksVision();
  const vision = await FilesetResolver.forVisionTasks(wasmPath);

  const options = {
    runningMode: 'VIDEO',
    numPoses: 1,
    minPoseDetectionConfidence: 0.5,
    minPosePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  };

  try {
    cachedLandmarker = await PoseLandmarker.createFromOptions(vision, {
      ...options,
      baseOptions: { modelAssetPath: modelPath, delegate: 'GPU' },
    });
  } catch (err) {
    // GPU delegate is unavailable on some browsers/drivers, and headless GPUs are
    // frequently blocklisted. The CPU delegate runs the identical graph, slower.
    console.warn('[usePoseTracker] GPU delegate failed, retrying on CPU:', err);
    cachedLandmarker = await PoseLandmarker.createFromOptions(vision, {
      ...options,
      baseOptions: { modelAssetPath: modelPath, delegate: 'CPU' },
    });
  }

  return cachedLandmarker;
}

export function usePoseTracker({
  rule,
  targetReps = 10,
  facingMode = 'user',
  onRepComplete,
  onFault,
  onTypeMismatch,
  onSetFinished,
  enabled = true,
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const landmarkerRef = useRef(null);
  const fsmRef = useRef(null);
  const smootherRef = useRef(new LandmarkSmoother());
  const validatorRef = useRef(null);
  const prevFeaturesRef = useRef(null);
  const animFrameId = useRef(null);

  const [isModelLoading, setIsModelLoading] = useState(true);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [error, setError] = useState(null);

  // Real-time telemetry state for UI
  const [poseData, setPoseData] = useState({
    landmarks: null,
    currentAngle: 180,
    romPct: 0,
    repCount: 0,
    state: FSM_STATES.IDLE,
    fps: 0,
    activeFaults: [],
    patternMismatch: false,
    patternValidation: null,
    // False when the joints this rule needs are not on screen. Without it, a plant or a
    // shadow that the model mistakes for a body quietly feeds garbage angles to the FSM
    // and the athlete sees "0 reps" with nothing explaining why.
    poseVisible: false,
  });

  // Latest callbacks, so the FSM is never rebuilt just because the parent re-rendered.
  // VisionCoachModal re-renders on every frame (setPoseData), which would otherwise give
  // these handlers a fresh identity 30x/second and reset repCount to 0 mid-set.
  const callbacksRef = useRef({ onRepComplete, onFault, onTypeMismatch, onSetFinished });
  useEffect(() => {
    callbacksRef.current = { onRepComplete, onFault, onTypeMismatch, onSetFinished };
  }, [onRepComplete, onFault, onTypeMismatch, onSetFinished]);

  // Initialize or re-create FSM and PatternValidator when rule or targetReps change
  useEffect(() => {
    if (!rule) return;
    validatorRef.current = new MovementPatternValidator(rule.patternSignature);
    prevFeaturesRef.current = null;

    fsmRef.current = new RepCounterFSM(rule, {
      targetReps,
      onRepComplete: (rep, count) => {
        callbacksRef.current.onRepComplete?.(rep, count);
      },
      onFault: (faultId, faultMeta) => {
        callbacksRef.current.onFault?.(faultId, faultMeta);
      },
      onTypeMismatch: validation => {
        callbacksRef.current.onTypeMismatch?.(validation);
      },
      onSetFinished: summary => {
        callbacksRef.current.onSetFinished?.(summary);
      },
      onProgress: p => {
        setPoseData(prev => ({
          ...prev,
          currentAngle: p.currentAngle,
          romPct: p.romPct,
          repCount: p.repCount,
          state: p.state,
          patternMismatch: Boolean(p.patternMismatch),
          patternValidation: p.patternValidation || prev.patternValidation,
        }));
      },
    });
    setPoseData(prev => ({ ...prev, repCount: 0, romPct: 0, state: FSM_STATES.IDLE, patternMismatch: false }));
  }, [rule, targetReps]);

  // Load PoseLandmarker model once
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setIsModelLoading(true);
        const lm = await getPoseLandmarker();
        if (mounted) {
          landmarkerRef.current = lm;
          setIsModelLoading(false);
        }
      } catch (err) {
        console.error('[usePoseTracker] Error initializing PoseLandmarker:', err);
        if (mounted) {
          setError('خطا در بارگذاری مدل هوش مصنوعی بینایی');
          setIsModelLoading(false);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Stop camera stream
  const stopCamera = useCallback(() => {
    if (animFrameId.current) {
      cancelAnimationFrame(animFrameId.current);
      animFrameId.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(tr => tr.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  }, []);

  // Start camera stream and inference loop
  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('دوربین در این مرورگر پشتیبانی نمی‌شود');
      return;
    }

    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 30 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsCameraActive(true);
      }
    } catch (err) {
      console.error('[usePoseTracker] getUserMedia error:', err);
      setError(err.name === 'NotAllowedError' ? 'دسترسی به دوربین مسدود شده است' : 'دوربین در دسترس نیست');
      setIsCameraActive(false);
    }
  }, [facingMode]);

  // Inference loop
  useEffect(() => {
    if (!isCameraActive || !enabled) return;

    let lastVideoTime = -1;
    let frameCount = 0;
    let fpsLastSample = performance.now();
    let currentFps = 30;

    const renderLoop = () => {
      const video = videoRef.current;
      const landmarker = landmarkerRef.current;

      if (video && landmarker && video.readyState >= 2) {
        if (video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime;
          const now = performance.now();

          // Measure FPS
          frameCount++;
          if (now - fpsLastSample >= 1000) {
            currentFps = Math.round((frameCount * 1000) / (now - fpsLastSample));
            frameCount = 0;
            fpsLastSample = now;
          }

          // Run inference
          const result = landmarker.detectForVideo(video, now);
          const rawLandmarks = result.landmarks?.[0];

          if (rawLandmarks && rule) {
            // Smooth landmarks to eliminate video jitter
            const smoothed = smootherRef.current.smooth(rawLandmarks, now);

            // Which quantity this movement is made of. A side bend leans the whole trunk,
            // so it is measured as torso tilt; everything else is a joint angle.
            const usesTrunkTilt = rule.metric === 'trunkTilt';
            let angle = 0;
            let poseVisible = false;
            let tilt = null;

            if (usesTrunkTilt) {
              tilt = calculateTrunkTilt(smoothed);
              poseVisible = tilt.confidence >= 0.5;
              angle = tilt.tilt;
            } else {
              // Compute joint angle based on exercise rule
              const side = 'left'; // default side
              const joints = rule.angleJoints?.[side] || [23, 25, 27];
              poseVisible = joints.every(idx => isLandmarkVisible(smoothed[idx]));
              if (poseVisible) {
                angle = calculateAngle(smoothed[joints[0]], smoothed[joints[1]], smoothed[joints[2]], true);
              }
            }

            // Check faults — only meaningful on a pose we can actually see.
            const detectedFaults = [];
            if (poseVisible) {
              if (usesTrunkTilt) {
                if (checkExcessiveSideBend(tilt?.tilt, rule.maxTilt ?? 50)) {
                  detectedFaults.push('excessiveSideBend');
                }
              } else if (rule.id === 'squat') {
                if (checkKneeValgus(smoothed[23], smoothed[25], smoothed[27], smoothed[24], smoothed[26], smoothed[28])) {
                  detectedFaults.push('kneeValgus');
                }
                if (checkExcessiveLean(smoothed[11], smoothed[23])) {
                  detectedFaults.push('excessiveForwardLean');
                }
              } else if (rule.id === 'bench_press') {
                if (checkElbowFlare(smoothed[23], smoothed[11], smoothed[13])) {
                  detectedFaults.push('elbowFlaring');
                }
              }
            }

            // Extract features and validate movement pattern against planned exercise
            let patternValidation = { isMatch: true, score: 1.0 };
            if (poseVisible) {
              const features = extractFrameFeatures(smoothed, prevFeaturesRef.current, now);
              prevFeaturesRef.current = features;
              if (validatorRef.current) {
                patternValidation = validatorRef.current.recordFrame(features, now);
              }
            }

            // Update FSM with pattern validation and pose visibility
            if (fsmRef.current) {
              fsmRef.current.update(angle, detectedFaults, now, patternValidation, poseVisible);
            }

            setPoseData(prev => ({
              ...prev,
              landmarks: smoothed,
              fps: currentFps,
              activeFaults: detectedFaults,
              poseVisible,
              patternMismatch: !patternValidation.isMatch,
              patternValidation,
            }));
          }
        }
      }

      animFrameId.current = requestAnimationFrame(renderLoop);
    };

    animFrameId.current = requestAnimationFrame(renderLoop);

    return () => {
      if (animFrameId.current) {
        cancelAnimationFrame(animFrameId.current);
        animFrameId.current = null;
      }
    };
  }, [isCameraActive, enabled, rule]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    videoRef,
    isModelLoading,
    isCameraActive,
    error,
    poseData,
    startCamera,
    stopCamera,
    resetRepCounter: () => fsmRef.current?.reset(),
  };
}
