/**
 * Lazy loader and singleton cache for MediaPipe PoseLandmarker, plus camera error mapping.
 */

// MediaPipe is ~1 MB of JS, and most sessions never open the vision coach, so it is a
// lazy chunk rather than part of the initial bundle.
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

const LOCAL_WASM_PATH = 'models';
const LOCAL_MODEL_PATH = 'models/pose_landmarker_lite.task';

export function cameraError(err) {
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

export function resetPoseLandmarker({ forceCpu = false } = {}) {
  if (forceCpu) preferCpu = true;
  landmarkerPromise = null;
}

export function getPoseLandmarker() {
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
