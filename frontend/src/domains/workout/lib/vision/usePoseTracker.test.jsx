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
function Camera({ facingMode = 'user' }) {
  tracker = usePoseTracker({ rule: DEFAULT_RULES.lateral_raise, facingMode });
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
  createModel.mockResolvedValue({ detectForVideo: vi.fn() });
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

it('reports denied permission and activates the camera after a successful retry', async () => {
  const stream = cameraStream('user');
  getUserMedia.mockRejectedValueOnce(new DOMException('Denied', 'NotAllowedError')).mockResolvedValue(stream);
  await act(async () => root.render(<Camera />));
  expect(tracker.error).toContain('اجازهٔ دوربین');
  expect(tracker.isCameraActive).toBe(false);
  await act(async () => tracker.startCamera());
  expect(tracker.error).toBeNull();
  expect(tracker.isCameraActive).toBe(true);
  await act(async () => stream.track.dispatchEvent(new Event('ended')));
  expect(tracker.error).toContain('قطع شد');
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
