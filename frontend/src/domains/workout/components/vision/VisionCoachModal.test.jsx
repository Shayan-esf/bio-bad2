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
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

async function withRecording(run) {
  const previous = mockTrackerState;
  const start = vi.fn();
  vi.stubGlobal('MediaRecorder', class {
    static isTypeSupported() { return true; }
    start = start;
    stop() {
      this.ondataavailable({ data: new Blob(['video'], { type: 'video/mp4' }) });
      this.onstop();
    }
  });
  const canvas = HTMLCanvasElement.prototype;
  const capture = Object.getOwnPropertyDescriptor(canvas, 'captureStream');
  Object.defineProperty(canvas, 'captureStream', { value: vi.fn(), configurable: true });
  const videoRef = { current: null };
  mockTrackerState = {
    ...previous, error: null, isCameraActive: true, videoRef,
    poseData: { ...previous.poseData, poseVisible: true, state: 'READY' },
  };
  try {
    const click = text => act(() => {
      const button = [...document.querySelectorAll('button')].find(node => node.textContent.includes(text));
      button.click();
    });
    const renderCoach = props => {
      act(() => root.render(<VisionCoachModal sets={[{ r: 5 }, { r: 4 }]} restSec={1} currentSetIdx={0} {...props} />));
      Object.defineProperty(videoRef.current, 'srcObject', { value: { active: true }, configurable: true });
    };
    await run({ renderCoach, click, start });
  } finally {
    mockTrackerState = previous;
    if (capture) Object.defineProperty(canvas, 'captureStream', capture);
    else delete canvas.captureStream;
  }
}

it('records only after countdown, holds the final pulse and keeps corrections when previewing', async () => {
  await withRecording(async ({ renderCoach, click, start }) => {
    renderCoach({ rule: DEFAULT_RULES.bicep_curl, exercise: { primaries: ['biceps'] }, exerciseName: 'جلو بازو' });
    click('ضبط این ست');
    expect(start).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(3000));
    expect(start).toHaveBeenCalledOnce();
    await act(async () => tracker.onSetFinished({ completedReps: 5 }));
    expect(document.body.textContent).toContain('ست 1 کامل شد');
    act(() => vi.advanceTimersByTime(500));
    act(() => document.querySelector('[aria-label="اضافه کردن یک تکرار"]').click());
    click('دیدن کلیپ');
    act(() => vi.advanceTimersByTime(2000));
    expect(document.body.textContent).toContain('ست 1 · 6 تکرار');
    expect(tracker.enabled).toBe(false);
    click('بازگشت');
    act(() => vi.advanceTimersByTime(300));
    expect(tracker.enabled).toBe(true);
    expect(start).toHaveBeenCalledOnce();
  });
});

it('offers a shareable clip without a counter or a synthetic set completion', async () => {
  await withRecording(async ({ renderCoach, click, start }) => {
    const save = vi.fn();
    renderCoach({ rule: null, exercise: { tg: 'calves' }, exerciseName: 'کشش ساق', onCompleteSet: save });
    expect(tracker.rule.metric).toBe('overlay');
    expect(document.body.textContent).not.toContain('شمارش تصویری در دسترس نیست');
    expect(document.querySelector('[role="progressbar"]')).toBeNull();
    click('شروع ضبط');
    act(() => vi.advanceTimersByTime(3000));
    expect(start).toHaveBeenCalledOnce();
    expect(tracker.countingEnabled).toBe(false);
    act(() => vi.advanceTimersByTime(5000));
    await act(async () => document.querySelector('button[aria-pressed="true"]').click());
    expect(document.body.textContent).toContain('ساخت ویدیو');
    expect(document.body.textContent).toContain('مدت کلیپ');
    expect(document.body.textContent).toContain('کارت عضلات بدون فیلم');
    expect(document.querySelector('input[type="checkbox"]').checked).toBe(true);
    expect(tracker.enabled).toBe(false);
    click('بازگشت');
    expect(tracker.enabled).toBe(true);
    act(() => document.querySelector('dialog').dispatchEvent(new Event('cancel', { cancelable: true })));
    expect(save).not.toHaveBeenCalled();
  });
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
  expect(dialog.querySelector('footer [role="progressbar"]')).toBeNull();
  expect(dialog.querySelector('header [role="progressbar"]')).toBeNull();
  expect(dialog.querySelector('header button[aria-label="تعویض دوربین"]')).toBeNull();
  expect(dialog.textContent).toContain('ست 1 از 3');
  expect(tracker.targetReps).toBe(6);

  act(() => {
    tracker.onSetFinished(summary);
    tracker.onSetFinished(summary);
  });
  expect(persist).toHaveBeenCalledExactlyOnceWith(summary, 0, { hasNext: true });
  act(() => dialog.querySelector('button[aria-label="اضافه کردن یک تکرار"]').click());
  expect(persist).toHaveBeenLastCalledWith({ ...summary, correctedReps: 7 }, 0, { hasNext: true, updateOnly: true });
  expect(tracker.enabled).toBe(false);
  expect(dialog.textContent).toContain('هدف 8 تکرار');
  act(() => vi.advanceTimersByTime(2000));
  expect(tracker.setIndex).toBe(2);
  expect(tracker.targetReps).toBe(8);
  expect(dialog.textContent).toContain('ست 3 از 3');
  expect(dialog.querySelector('header [role="progressbar"]')).toBeNull();
  expect(tracker.enabled).toBe(true);
  act(() => tracker.onSetFinished({ ...summary, completedReps: 8 }));
  expect(persist).toHaveBeenLastCalledWith({ ...summary, completedReps: 8 }, 2, { hasNext: false });
  act(() => dialog.dispatchEvent(new Event('cancel', { cancelable: true })));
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
  expect(pip.getAttribute('data-expanded')).toBe('false');

  act(() => pip.querySelector('button[aria-label="بزرگ کردن ویدیو مرجع"]').click());
  expect(pip.getAttribute('data-expanded')).toBe('true');

  act(() => pip.querySelector('button[aria-label="کوچک کردن ویدیو مرجع"]').click());
  expect(pip.getAttribute('data-expanded')).toBe('false');
});

it('shows bilateral symmetry meter, secondary muscle toggle, and hands-free gesture progress cue', () => {
  mockTrackerState = {
    videoRef: null,
    actualFacingMode: 'user',
    isCameraActive: true,
    error: null,
    poseData: {
      landmarks: null,
      currentAngle: 62,
      repCount: 4,
      romPct: 68,
      poseVisible: true,
      state: 'ECCENTRIC',
      activeFaults: [],
      symmetry: { leftAngle: 44, rightAngle: 78, diffDeg: -34, balance: -0.7, status: 'left_low', hint: 'سمت چپ کمی پایین‌تر است.' },
      gesture: { active: true, side: 'R', point: { x: 0.6, y: 0.14 }, progress: 0.5, label: 'ثبت ست' },
    },
    finishSet: vi.fn(),
  };

  act(() => root.render(
    <VisionCoachModal
      rule={DEFAULT_RULES.bicep_curl}
      exercise={{ primaries: ['biceps'], secondaries: ['forearm'] }}
      exerciseName="جلو بازو هالتر"
      sets={[{ r: 10 }]}
      currentSetIdx={0}
      onCompleteSet={vi.fn()}
      onClose={vi.fn()}
    />,
  ));

  const sym = document.querySelector('[data-testid="vision-symmetry-meter"]');
  expect(sym).not.toBeNull();
  expect(sym.textContent).toContain('چپ');
  expect(sym.textContent).toContain('راست');

  const secBtn = document.querySelector('[data-testid="vision-secondary-toggle"]');
  expect(secBtn).toBeNull();

  expect(document.body.textContent).toContain('دست را ثابت نگه دار · ثبت ست (50٪)');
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

  expect(document.querySelector('header [role="progressbar"]')).toBeNull();
  expect(document.querySelector('footer [role="progressbar"]')).toBeNull();
  expect(document.body.textContent).toContain('زمان (ثانیه)');
  expect(document.body.textContent).toContain('ثابت ✓');
});

it('renders live phase strip, tempo chip, and mid-set pause pill without header progressbar or swap button', () => {
  mockTrackerState = {
    videoRef: null,
    actualFacingMode: 'user',
    isCameraActive: true,
    error: null,
    poseData: {
      landmarks: null,
      currentAngle: 158,
      repCount: 3,
      romPct: 90,
      poseVisible: true,
      state: 'INFLECTION',
      activeFaults: [],
      repQualities: ['perfect', 'warn', 'fault'],
      lastRep: { workSec: 1.2, loweringSec: 0.5, squeezeSec: 0.4, isFastReturn: true, isSlowing: true },
      isPaused: false,
      pauseSec: 0,
      anchorX: 0.5,
      anchorDrift: 0.02,
      speedMps: 0.38,
      speedDir: 'up',
      paceStatus: 'fast_drop',
      phaseElapsedSec: 1.2,
      idealLowerSec: 2.0,
      waveSamples: [
        { rom: 10, speed: 0.25, dir: 'up', fast: false },
        { rom: 85, speed: 0.42, dir: 'up', fast: false },
        { rom: 40, speed: 0.95, dir: 'down', fast: true },
      ],
    },
    finishSet: vi.fn(),
  };

  act(() => root.render(
    <VisionCoachModal
      rule={DEFAULT_RULES.shoulder_press}
      exerciseName="پرس سرشانه نظامی ایستاده هالتر"
      sets={[{ r: 15 }]}
      currentSetIdx={0}
      onCompleteSet={vi.fn()}
      onClose={vi.fn()}
    />,
  ));

  expect(document.querySelector('header [role="progressbar"]')).toBeNull();
  expect(document.querySelector('header button[aria-label="تعویض دوربین"]')).toBeNull();

  const tempoWave = document.querySelector('[data-testid="vision-tempo-wave"]');
  expect(tempoWave).not.toBeNull();
  expect(tempoWave.textContent).toContain('آروم‌تر پایین بیار!');
  expect(document.querySelector('[data-testid="vision-phase-timer"]')?.textContent).toContain('1.2/2.0s');
  expect(document.querySelector('[data-testid="vision-pace-puck"]')).not.toBeNull();

  // The extra top-right control cluster (fit toggle, record) is gone for normal counted sets
  expect(document.querySelector('[data-testid="vision-fit-toggle"]')).toBeNull();
  expect(document.querySelector('video.object-cover')).not.toBeNull();
  // Extra cluttered phase strip & tempo chip are removed from footer
  expect(document.querySelector('[data-testid="vision-phase-strip"]')).toBeNull();
  expect(document.querySelector('[data-testid="vision-tempo-chip"]')).toBeNull();

  // Switch to mid-set pause state -> shown cleanly inside the tempo bar card
  mockTrackerState.poseData = {
    ...mockTrackerState.poseData,
    state: 'READY',
    paceStatus: 'idle',
    isPaused: true,
    pauseSec: 5,
    repQualities: ['perfect', 'perfect', 'perfect'],
  };
  act(() => root.render(
    <VisionCoachModal
      rule={DEFAULT_RULES.shoulder_press}
      exerciseName="پرس سرشانه نظامی ایستاده هالتر"
      sets={[{ r: 15 }]}
      currentSetIdx={0}
      onCompleteSet={vi.fn()}
      onClose={vi.fn()}
    />,
  ));

  expect(document.querySelector('[data-testid="vision-tempo-wave"]')?.textContent).toContain('مکث وسط ست · 5ث');
  expect(document.querySelector('[data-testid="vision-streak-badge"]')?.textContent).toContain('3× عالی');

  // Finish set -> verify post-set score, tempo, and single actionable tip in VisionSetReview
  act(() => {
    tracker.onSetFinished({
      completedReps: 12,
      formScore: 91,
      fastReturnReps: 3,
      slowingReps: 2,
      partialReps: 0,
      tempo: { avgEccentricSec: 1.1, avgLoweringSec: 1.4 },
    });
  });
  expect(document.querySelector('[data-testid="vision-set-metrics"]')?.textContent).toContain('نمره فرم: 91/100');
  expect(document.querySelector('[data-testid="vision-set-metrics"]')?.textContent).toContain('↑1.1s · ↓1.4s');
  expect(document.querySelector('[data-testid="vision-set-tip"]')?.textContent).toContain('3 تکرار سریع پایین اومد');
});
