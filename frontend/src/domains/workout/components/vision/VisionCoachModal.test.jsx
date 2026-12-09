// @vitest-environment happy-dom
import { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DEFAULT_RULES, TIMED_RULES } from '@domains/workout/lib/vision/rules.js';
import VisionCoachModal from './VisionCoachModal.jsx';

let tracker;
let mockTrackerState = {
  videoRef: null,
  actualFacingMode: 'user',
  isCameraActive: false,
  error: 'دسترسی دوربین ممکن نشد',
  poseData: { currentAngle: null, repCount: 0, romPct: 0, poseVisible: false, state: 'IDLE', activeFaults: [] },
  finishSet: vi.fn(),
};
vi.mock('@domains/workout/lib/vision/usePoseTracker.js', () => ({
  usePoseTracker: options => {
    tracker = options;
    return mockTrackerState;
  },
}));
vi.mock('@domains/workout/lib/vision/voiceCoach.js', () => ({
  voiceCoach: { setEnabled: vi.fn(), announceSetFinished: vi.fn(), announceFullRom: vi.fn(), speak: vi.fn() },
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

it('renders the live reactive ROM gauge and toggleable PiP reference clip while camera is active', () => {
  mockTrackerState = {
    videoRef: null,
    actualFacingMode: 'user',
    isCameraActive: true,
    error: null,
    poseData: {
      landmarks: null,
      currentAngle: 88,
      repCount: 2,
      romPct: 92,
      poseVisible: true,
      state: 'INFLECTION',
      activeFaults: [],
    },
    finishSet: vi.fn(),
  };

  act(() => root.render(
    <VisionCoachModal
      rule={DEFAULT_RULES.squat}
      exerciseName="اسکات"
      referenceClip="0043.mp4"
      sets={[{ r: 8 }]}
      currentSetIdx={0}
      onCompleteSet={vi.fn()}
      onClose={vi.fn()}
    />,
  ));

  const gauge = document.querySelector('[data-testid="vision-rom-gauge"]');
  expect(gauge).not.toBeNull();
  expect(gauge.textContent).toContain('92%');
  expect(gauge.textContent).toContain('برگرد');

  const pip = document.querySelector('[data-testid="vision-pip-reference"]');
  expect(pip).not.toBeNull();
  expect(pip.querySelector('video')?.getAttribute('src')).toBe('exercise-media/clip/0043.mp4');

  act(() => pip.querySelector('button[aria-label="بستن ویدیو مرجع"]').click());
  expect(document.querySelector('[data-testid="vision-pip-reference"]')).toBeNull();
  expect(document.querySelector('button[aria-label="نمایش ویدیو مرجع"]')).not.toBeNull();
});

it('supports unilateral side sets (L -> R) and timed isometric holds', () => {
  const complete = vi.fn();
  mockTrackerState = {
    videoRef: null,
    actualFacingMode: 'user',
    isCameraActive: true,
    error: null,
    poseData: {
      landmarks: null,
      currentAngle: 120,
      repCount: 0,
      holdSec: 0,
      isHolding: false,
      romPct: 0,
      poseVisible: true,
      state: 'READY',
      activeFaults: [],
    },
    finishSet: vi.fn(),
  };

  act(() => root.render(
    <VisionCoachModal
      rule={DEFAULT_RULES.bicep_curl}
      exerciseName="جلوبازو تک‌دست"
      sets={[{ sides: { L: { r: 8, done: false }, R: { r: 8, done: false } } }]}
      currentSetIdx={0}
      onCompleteSet={complete}
      onClose={vi.fn()}
    />,
  ));

  expect(document.body.textContent).toContain('سمت چپ');
  expect(tracker.rule.lockedSide).toBe('left');

  act(() => {
    tracker.onSetFinished({ completedReps: 8, averageRomPct: 95 });
  });
  expect(complete).toHaveBeenCalledWith({ completedReps: 8, averageRomPct: 95 }, 0, { hasNext: true, side: 'L' });
  expect(document.body.textContent).toContain('سمت راست');
  expect(tracker.rule.lockedSide).toBe('right');

  // Timed isometric mode (plank)
  mockTrackerState.poseData = {
    ...mockTrackerState.poseData,
    currentAngle: 174,
    holdSec: 18,
    isHolding: true,
    romPct: 60,
    state: 'HOLDING',
  };

  act(() => root.render(
    <VisionCoachModal
      rule={TIMED_RULES.plank}
      exerciseName="پلانک"
      sets={[{ sec: 30 }]}
      currentSetIdx={0}
      onCompleteSet={vi.fn()}
      onClose={vi.fn()}
    />,
  ));

  expect(document.body.textContent).toContain('زمان (ثانیه)');
  expect(document.body.textContent).toContain('در حال نگه‌داری');
  expect(document.body.textContent).toContain('ثابت ✓');
});
