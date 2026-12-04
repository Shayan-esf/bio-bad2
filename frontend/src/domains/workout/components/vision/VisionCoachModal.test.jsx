// @vitest-environment happy-dom
import { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DEFAULT_RULES } from '@domains/workout/lib/vision/rules.js';
import VisionCoachModal from './VisionCoachModal.jsx';

let tracker;
vi.mock('@domains/workout/lib/vision/usePoseTracker.js', () => ({
  usePoseTracker: options => {
    tracker = options;
    return {
      videoRef: null,
      actualFacingMode: 'user',
      error: 'دسترسی دوربین ممکن نشد',
      poseData: { currentAngle: null, repCount: 0, romPct: 0, poseVisible: false, state: 'IDLE' },
      finishSet: vi.fn(),
    };
  },
}));
vi.mock('@domains/workout/lib/vision/voiceCoach.js', () => ({
  voiceCoach: { setEnabled: vi.fn(), announceSetFinished: vi.fn() },
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let host, root;
beforeEach(() => {
  vi.useFakeTimers();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

it('keeps the fullscreen coach open, skips recorded sets, and counts toward each new target', () => {
  const persist = vi.fn();
  const close = vi.fn();
  const summary = { completedReps: 6, averageRomPct: 92 };
  function Workout() {
    const [sets, setSets] = useState([{ r: 6 }, { r: 10, done: true }, { r: 8 }]);
    return <>
      <nav>برنامه</nav>
      <VisionCoachModal rule={DEFAULT_RULES.lateral_raise} exerciseName="نشر جانب"
        sets={sets} currentSetIdx={0} restSec={2} onClose={close}
        onCompleteSet={(row, i, options) => {
          persist(row, i, options);
          setSets(current => current.map((set, index) => index === i ? { ...set, done: true } : set));
        }} />
    </>;
  }
  act(() => root.render(<Workout />));
  const dialog = document.querySelector('dialog[open]');
  expect(dialog).not.toBeNull();
  expect(dialog.querySelector('nav')).toBeNull();
  expect(dialog.querySelector('button[disabled]')?.textContent).toContain('ثبت ست');
  expect(tracker.targetReps).toBe(6);

  act(() => {
    tracker.onSetFinished(summary);
    tracker.onSetFinished(summary);
  });
  expect(persist).not.toHaveBeenCalled();
  act(() => dialog.querySelector('button[aria-label="اضافه کردن یک تکرار"]').click());
  expect(tracker.enabled).toBe(false);
  expect(dialog.textContent).toContain('هدف 8 تکرار');
  act(() => vi.advanceTimersByTime(2000));
  expect(persist).toHaveBeenCalledExactlyOnceWith({ ...summary, correctedReps: 7 }, 0, { hasNext: true });
  expect(tracker.setIndex).toBe(2);
  expect(tracker.targetReps).toBe(8);
  expect(tracker.enabled).toBe(true);
  act(() => tracker.onSetFinished({ ...summary, completedReps: 8 }));
  expect(persist).toHaveBeenCalledTimes(1);
  act(() => dialog.dispatchEvent(new Event('cancel', { cancelable: true })));
  expect(persist).toHaveBeenLastCalledWith({ ...summary, completedReps: 8 }, 2, { hasNext: false });
  expect(close).toHaveBeenCalledOnce();
});
