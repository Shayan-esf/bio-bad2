// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DEFAULT_RULES } from './rules.js';
import { usePoseTracker } from './usePoseTracker.js';

const { createModel } = vi.hoisted(() => ({ createModel: vi.fn() }));
vi.mock('@mediapipe/tasks-vision', () => ({
  FilesetResolver: { forVisionTasks: vi.fn() },
  PoseLandmarker: { createFromOptions: createModel },
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let host, root, tracker, getUserMedia;
const detect = vi.fn();
function Camera({ facingMode = 'user', rule = DEFAULT_RULES.lateral_raise }) {
  tracker = usePoseTracker({ rule, facingMode });
  return <video ref={tracker.videoRef} muted playsInline />;
}

function cameraStream(facingMode) {
  const track = Object.assign(new EventTarget(), { getSettings: () => ({ facingMode }), stop: vi.fn() });
  return Object.assign(new MediaStream(), { track, getTracks: () => [track], getVideoTracks: () => [track] });
}

beforeEach(() => {
  getUserMedia = vi.fn();
  vi.stubGlobal('isSecureContext', true);
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  detect.mockReset();
  createModel.mockResolvedValue({ detectForVideo: detect });
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('provides live landmarks without requiring an angle rule or counting reps', async () => {
  let frame;
  let now = 1000;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  vi.stubGlobal('requestAnimationFrame', callback => { frame = callback; return 1; });
  const landmarks = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0.1 }));
  landmarks[0] = { x: 0.5, y: 0.14, visibility: 0.95 };
  landmarks[11] = { x: 0.42, y: 0.28, visibility: 0.95 };
  landmarks[12] = { x: 0.58, y: 0.28, visibility: 0.95 };
  landmarks[13] = { x: 0.36, y: 0.44, visibility: 0.9 };
  landmarks[14] = { x: 0.64, y: 0.44, visibility: 0.9 };
  landmarks[23] = { x: 0.44, y: 0.56, visibility: 0.92 };
  landmarks[24] = { x: 0.56, y: 0.56, visibility: 0.92 };
  detect.mockImplementation(() => ({ landmarks: [landmarks] }));
  getUserMedia.mockResolvedValue(cameraStream('user'));
  await act(async () => root.render(<Camera rule={{ metric: 'overlay' }} />));
  const video = tracker.videoRef.current;
  Object.defineProperty(video, 'readyState', { value: 4 });
  Object.defineProperty(video, 'currentTime', { configurable: true, get: () => now / 1000 });
  act(() => frame());
  for (let step = 0; step < 12; step++) {
    now += 33;
    act(() => frame());
  }
  expect(tracker.poseData.poseVisible).toBe(true);
  expect(tracker.poseData.landmarks).toHaveLength(33);
  expect(tracker.poseData.currentAngle).toBeNull();
  expect(tracker.poseData.repCount).toBe(0);
});

it('reports denied permission and activates the camera after a successful retry', async () => {
  const stream = cameraStream('user');
  getUserMedia.mockRejectedValueOnce(new DOMException('Denied', 'NotAllowedError')).mockResolvedValue(stream);
  await act(async () => root.render(<Camera />));
  expect(tracker.error).toContain('permission');
  expect(tracker.isCameraActive).toBe(false);
  await act(async () => tracker.startCamera());
  expect(tracker.error).toBeNull();
  expect(tracker.isCameraActive).toBe(true);
  await act(async () => stream.track.dispatchEvent(new Event('ended')));
  expect(tracker.error).toContain('lost');
  expect(stream.track.stop).toHaveBeenCalledOnce();
});

it('releases a superseded permission request when the user switches cameras', async () => {
  let resolveFirst;
  const oldStream = cameraStream('user');
  const newStream = cameraStream('environment');
  getUserMedia
    .mockImplementationOnce(() => new Promise(resolve => { resolveFirst = resolve; }))
    .mockResolvedValueOnce(newStream);

  await act(async () => root.render(<Camera />));
  expect(tracker.isCameraStarting).toBe(true);
  await act(async () => root.render(<Camera facingMode="environment" />));
  await act(async () => resolveFirst(oldStream));
  expect(oldStream.track.stop).toHaveBeenCalledOnce();
  expect(newStream.track.stop).not.toHaveBeenCalled();
  expect(tracker.actualFacingMode).toBe('environment');
  expect(tracker.videoRef.current.srcObject).toBe(newStream);
});

it('tracks complete curl cycles at a bounded frame rate and cancels video callbacks on unmount', async () => {
  let frame;
  let now = 1000;
  let elbow = 165;
  const cancel = vi.fn();
  const arm = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0 }));
  for (const [i, x, y] of [[0, .5, .12], [11, .38, .25], [12, .62, .25], [13, .38, .45],
    [14, .62, .45], [23, .4, .58], [24, .6, .58]]) arm[i] = { x, y, visibility: .96 };
  detect.mockImplementation(() => {
    const rad = elbow * Math.PI / 180;
    arm[15] = { x: .38 - .18 * Math.sin(rad), y: .45 - .18 * Math.cos(rad), visibility: .95 };
    return { landmarks: [arm] };
  });
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  getUserMedia.mockImplementation(async () => {
    const video = host.querySelector('video');
    Object.defineProperties(video, {
      readyState: { value: 4 }, videoWidth: { value: 480 }, videoHeight: { value: 480 },
      requestVideoFrameCallback: { value: callback => { frame = callback; return 42; } },
      cancelVideoFrameCallback: { value: cancel },
    });
    return cameraStream('user');
  });
  await act(async () => root.render(<Camera rule={DEFAULT_RULES.bicep_curl} />));
  const feed = (angle, ms) => {
    elbow = angle;
    for (let i = 0; i < ms; i += 20) {
      now += 20;
      act(() => frame(now, { mediaTime: now / 1000 }));
    }
  };
  feed(165, 900);
  expect(tracker.poseData.state).toBe('READY');
  expect(detect.mock.calls.length).toBeLessThanOrEqual(18);
  feed(111, 500);
  feed(55, 550);
  feed(165, 1000);
  expect(tracker.poseData.repCount).toBe(1);
  feed(110, 550);
  feed(165, 550);
  expect(tracker.poseData.repCount).toBe(1);
  expect(tracker.poseData.attemptCue).toContain('Partial');
  act(() => tracker.stopCamera());
  expect(cancel).toHaveBeenCalledWith(42);
});
