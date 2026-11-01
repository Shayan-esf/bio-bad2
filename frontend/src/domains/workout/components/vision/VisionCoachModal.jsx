/**
 * frontend/src/components/vision/VisionCoachModal.jsx
 * Full-screen AI Vision Coach: live camera, pose skeleton, ROM gauge,
 * rep counter, FSM phase indicator, rest timer, and multi-set flow.
 * Styled entirely with Tailwind utility classes (no separate CSS file).
 *
 * Colours are written twice — once for the pearl-light app theme and once behind the
 * `dark:` variant, which index.css re-anchors to `[data-theme="dark"]` rather than to the
 * OS preference. A half-styled modal is the most visible kind: it used to be a hard-coded
 * slate-950 sheet that stayed black on the light canvas.
 *
 * The layout is three stacked bands — chrome, viewfinder, telemetry — so the athlete's eyes
 * never have to leave the camera frame to read a number. Nothing here animates on the
 * inference tick beyond the numbers themselves: this component re-renders ~30×/second, so
 * the polish is gradients, hairlines and one accent per band rather than effects.
 */

import { useEffect, useState, useMemo, useRef, useCallback, useId } from 'react';
import { usePoseTracker } from '../../lib/vision/usePoseTracker.js';
import { voiceCoach } from '../../lib/vision/voiceCoach.js';
import PoseCanvas from './PoseCanvas.jsx';
import Icon from '@shared/ui/Icon.jsx';
import { Button } from '@shared/ui/controls.jsx';
import { t } from '@shared/lib/i18n/i18n.js';

// FSM phase → wording + the tint of its pill. Emoji are gone: they render differently on
// every platform and cannot take a theme colour, so the state is a dot + tint instead.
const PHASE_META = {
  IDLE:       { label: 'آماده‌سازی',      chip: 'bg-slate-500/10 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300', dot: 'bg-slate-400' },
  READY:      { label: 'آماده‌ای',        chip: 'bg-emerald-500/[0.12] text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300', dot: 'bg-emerald-500' },
  ECCENTRIC:  { label: 'فاز پایین رفتن', chip: 'bg-sky-500/[0.12] text-sky-700 dark:bg-sky-500/15 dark:text-sky-300', dot: 'bg-sky-500' },
  INFLECTION: { label: 'نقطه اوج',        chip: 'bg-amber-500/[0.12] text-amber-700 dark:bg-amber-500/15 dark:text-amber-300', dot: 'bg-amber-500' },
  CONCENTRIC: { label: 'فاز بالا آمدن',  chip: 'bg-orange-500/[0.12] text-orange-700 dark:bg-orange-500/15 dark:text-orange-300', dot: 'bg-orange-500' },
  REJECTED:   { label: 'مغایرت با برنامه', chip: 'bg-rose-500/[0.15] text-rose-700 dark:bg-rose-500/20 dark:text-rose-300', dot: 'bg-rose-500' },
};

// A side bend has no "lowering" and "pressing" — it folds and unfolds at the waist.
const TRUNK_PHASE_LABEL = {
  ECCENTRIC: 'خم شدن به پهلو',
  INFLECTION: 'انتهای دامنه',
  CONCENTRIC: 'برگشت به حالت اولیه',
};

// Default rest seconds if none specified in target
const DEFAULT_REST_SEC = 90;

// Shared chrome, so the three screens cannot drift apart again.
const OVERLAY = 'fixed inset-0 z-[9999] flex items-center justify-center bg-white/80 dark:bg-black/88 backdrop-blur-[10px]';
const CARD = 'relative w-full max-w-sm overflow-hidden rounded-[28px] p-6 text-slate-900 dark:text-white ' +
  'bg-white/92 dark:bg-slate-900/85 backdrop-blur-2xl ' +
  'border border-black/[0.06] dark:border-white/10 shadow-2xl shadow-slate-900/10 dark:shadow-black/50';
const ICON_BTN = 'w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-all ' +
  'bg-black/[0.04] border-black/[0.07] text-slate-600 hover:bg-black/[0.07] hover:scale-105 ' +
  'dark:bg-white/[0.06] dark:border-white/[0.1] dark:text-slate-200 dark:hover:bg-white/[0.12]';
const TILE = 'flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 ' +
  'bg-slate-50 border border-black/[0.04] dark:bg-white/[0.04] dark:border-white/[0.06]';

export default function VisionCoachModal({
  rule,
  exerciseName = '',
  targetReps = 10,
  // Multi-set props
  currentSetIdx = 0,
  totalSets = 3,
  restSec = DEFAULT_REST_SEC,
  onCompleteSet,   // (summary, setIdx) => void — called when one set finishes
  onClose,
}) {
  const [facingMode, setFacingMode] = useState('user');
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  // Cue pill state
  const [latestCue, setLatestCue] = useState(null);
  const cueTimerRef = useRef(null);

  // Rep flash: 'full' | 'partial' | null
  const [repFlash, setRepFlash] = useState(null);

  // Rest-timer state
  const [phase, setPhase] = useState('workout'); // 'workout' | 'rest' | 'done'
  const [restRemaining, setRestRemaining] = useState(restSec);
  const [currentSet, setCurrentSet] = useState(currentSetIdx);
  const [showGuide, setShowGuide] = useState(false);
  const restIntervalRef = useRef(null);

  // Summary of the set just finished (shown during rest and on the finish card)
  const [lastSummary, setLastSummary] = useState(null);

  // Unique gradient ids: two modals (or a re-mount) must not fight over one <defs> entry.
  const romGradId = useId().replace(/:/g, '');
  const restGradId = useId().replace(/:/g, '');

  // ── voice ─────────────────────────────────────────────────────────
  useEffect(() => { voiceCoach.setEnabled(voiceEnabled); }, [voiceEnabled]);

  // ── cleanup ───────────────────────────────────────────────────────
  useEffect(() => () => {
    if (cueTimerRef.current) clearTimeout(cueTimerRef.current);
    if (restIntervalRef.current) clearInterval(restIntervalRef.current);
  }, []);

  // ── cue helper ────────────────────────────────────────────────────
  const showCue = useCallback((text, type) => {
    setLatestCue({ text, type });
    if (cueTimerRef.current) clearTimeout(cueTimerRef.current);
    cueTimerRef.current = setTimeout(() => setLatestCue(null), 2500);
  }, []);

  // ── rest countdown ────────────────────────────────────────────────
  const startRest = useCallback((summary) => {
    setLastSummary(summary);
    setPhase('rest');
    setRestRemaining(restSec);
    restIntervalRef.current = setInterval(() => {
      setRestRemaining(prev => {
        if (prev <= 1) {
          clearInterval(restIntervalRef.current);
          setPhase('workout');
          setCurrentSet(s => s + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [restSec]);

  const skipRest = useCallback(() => {
    clearInterval(restIntervalRef.current);
    setPhase('workout');
    setCurrentSet(s => s + 1);
  }, []);

  // ── rep handlers ──────────────────────────────────────────────────
  const handleRepComplete = useCallback((repData, count) => {
    const isClean = repData.isCleanHighRom || repData.status === 'PERFECT';
    const isPartial = repData.status === 'PARTIAL' || !repData.isFullRom;

    voiceCoach.announceRep(count, isClean);

    if (isClean) {
      setRepFlash('full');
      showCue('تکرار بی‌نقص با دامنه کامل! 🔥', 'success');
    } else if (isPartial) {
      setRepFlash('partial');
      voiceCoach.announcePartialRep();
      showCue('تکرار ناقص (دامنه ناکافی) ⚠️', 'warning');
    } else {
      setRepFlash('full');
      showCue('دامنه کامل شد! ✓', 'success');
    }
    setTimeout(() => setRepFlash(null), 600);
  }, [showCue]);

  const handleFault = useCallback((faultId, faultMeta) => {
    const cue = faultMeta?.cueFa || 'فرم را اصلاح کنید';
    voiceCoach.announceFault(cue);
    showCue(cue, 'error');
  }, [showCue]);

  const handleTypeMismatch = useCallback((validation) => {
    voiceCoach.announceTypeMismatch(exerciseName);
    showCue(`مغایرت حرکت! لطفاً ${exerciseName || 'حرکت برنامه‌ریزی‌شده'} را اجرا کنید`, 'error');
  }, [exerciseName, showCue]);

  const handleSetFinished = useCallback((summary) => {
    voiceCoach.announceSetFinished(summary.completedReps);
    setLastSummary(summary);
    const isLastSet = currentSet >= totalSets - 1;
    if (isLastSet) {
      setPhase('done');
      onCompleteSet?.(summary, currentSet);
    } else {
      onCompleteSet?.(summary, currentSet);
      startRest(summary);
    }
  }, [currentSet, totalSets, onCompleteSet, startRest]);

  // Manual "ثبت ست" — defined after usePoseTracker below
  const poseDataRef = useRef(null);
  const handleManualComplete = useCallback(() => {
    const pd = poseDataRef.current;
    handleSetFinished({
      completedReps: pd?.repCount ?? 0,
      targetReps,
      averageRomPct: pd?.romPct ?? 0,
      tempo: { avgEccentricSec: 2.0, avgConcentricSec: 1.0 },
      reps: [],
    });
  }, [handleSetFinished, targetReps]);

  const {
    videoRef,
    isModelLoading,
    isCameraActive,
    error,
    poseData,
    startCamera,
    stopCamera,
    resetRepCounter,
  } = usePoseTracker({
    rule,
    targetReps,
    facingMode,
    onRepComplete: handleRepComplete,
    onFault: handleFault,
    onTypeMismatch: handleTypeMismatch,
    onSetFinished: handleSetFinished,
    enabled: phase === 'workout',
  });

  useEffect(() => { startCamera(); return () => stopCamera(); }, [startCamera, stopCamera]);

  // Keep poseDataRef in sync so handleManualComplete can read latest values
  useEffect(() => { poseDataRef.current = poseData; }, [poseData]);

  // Reset FSM when set advances
  useEffect(() => { resetRepCounter?.(); }, [currentSet]); // eslint-disable-line

  const toggleCamera = () => { stopCamera(); setFacingMode(m => m === 'user' ? 'environment' : 'user'); };

  const focus = rule?.focus || 'joint';
  const activeJoints = useMemo(() => {
    if (focus === 'trunk') return [23, 11, 23]; // unused in trunk mode, kept for the canvas fallback
    return rule?.angleJoints?.left || [23, 25, 27];
  }, [rule, focus]);

  const angleLabel = rule?.angleLabel || t('زاویه مفصل');
  const phase_meta = PHASE_META[poseData?.state] || PHASE_META.IDLE;
  const phaseLabel = (focus === 'trunk' && TRUNK_PHASE_LABEL[poseData?.state]) || phase_meta.label;

  const repPct = Math.min(100, Math.round(((poseData.repCount || 0) / Math.max(1, targetReps)) * 100));

  // ── REST SCREEN ───────────────────────────────────────────────────
  if (phase === 'rest') {
    const pct = Math.round((restRemaining / restSec) * 100);
    const circumference = 2 * Math.PI * 54;
    return (
      <div className={OVERLAY}>
        <div className={CARD} role="dialog" aria-modal="true">
          {/* Ambient light, so the card reads as glass over the app rather than a slab */}
          <div className="pointer-events-none absolute -top-24 -right-16 w-52 h-52 rounded-full bg-sky-400/25 dark:bg-sky-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 w-52 h-52 rounded-full bg-emerald-400/20 dark:bg-emerald-500/15 blur-3xl" />

          <div className="relative flex flex-col items-center gap-5">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold
              bg-emerald-500/[0.12] text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              <Icon name="checkCircle" size={13} />
              ست {currentSet + 1} از {totalSets} ثبت شد
            </span>

            <div className="text-center">
              <h2 className="text-[22px] font-black tracking-tight">استراحت</h2>
              <p className="mt-0.5 text-[12.5px] text-slate-500 dark:text-slate-400">
                ست بعدی: {currentSet + 2} از {totalSets} · هدف {targetReps} تکرار
              </p>
            </div>

            {/* Circular countdown */}
            <div className="relative flex items-center justify-center">
              <svg width="132" height="132" className="-rotate-90 drop-shadow-[0_0_18px_rgba(56,189,248,0.30)]">
                <defs>
                  <linearGradient id={restGradId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
                <circle cx="66" cy="66" r="54" fill="none"
                  className="stroke-slate-900/[0.07] dark:stroke-white/[0.08]" strokeWidth="9" />
                <circle
                  cx="66" cy="66" r="54"
                  fill="none"
                  stroke={`url(#${restGradId})`}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - pct / 100)}
                  style={{ transition: 'stroke-dashoffset 0.9s linear' }}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-[44px] font-black leading-none tabular-nums">{restRemaining}</span>
                <span className="mt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">ثانیه</span>
              </div>
            </div>

            {/* Last set summary */}
            {lastSummary && (
              <div className="grid w-full grid-cols-2 gap-2">
                <div className="rounded-2xl bg-slate-50 border border-black/[0.04] dark:bg-white/[0.04] dark:border-white/[0.06] px-3 py-2 text-center">
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">تکرار</div>
                  <div className="text-[19px] font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                    {lastSummary.completedReps}
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-black/[0.04] dark:bg-white/[0.04] dark:border-white/[0.06] px-3 py-2 text-center">
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">دامنه حرکت</div>
                  <div className="text-[19px] font-black tabular-nums text-sky-600 dark:text-sky-400">
                    {lastSummary.averageRomPct}%
                  </div>
                </div>
              </div>
            )}

            <div className="flex w-full gap-2.5">
              <button
                onClick={skipRest}
                className="flex-1 h-12 rounded-2xl text-white text-[14px] font-black
                  bg-gradient-to-l from-sky-600 via-sky-500 to-cyan-400
                  shadow-lg shadow-sky-500/25 hover:brightness-105 active:scale-[0.99] transition
                  inline-flex items-center justify-center gap-2"
              >
                شروع ست بعدی
                <Icon name="arrowLeft" size={17} />
              </button>
              <button
                onClick={() => { clearInterval(restIntervalRef.current); onClose?.(); }}
                className="h-12 rounded-2xl px-4 text-[13px] font-bold transition
                  bg-black/[0.05] text-slate-600 hover:bg-black/[0.08]
                  dark:bg-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.14]"
              >
                خروج
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── DONE SCREEN ───────────────────────────────────────────────────
  if (phase === 'done') {
    return (
      <div className={OVERLAY}>
        <div className={CARD} role="dialog" aria-modal="true">
          <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full bg-emerald-400/25 dark:bg-emerald-500/20 blur-3xl" />

          <div className="relative flex flex-col items-center gap-5 text-center">
            <div className="grid place-items-center w-16 h-16 rounded-[22px] text-white
              bg-gradient-to-br from-emerald-500 to-teal-400 shadow-xl shadow-emerald-500/30
              animate-[popIn_0.45s_cubic-bezier(.34,1.56,.64,1)]">
              <Icon name="trophy" size={30} />
            </div>

            <div>
              <h2 className="text-[23px] font-black tracking-tight">تمرین تموم شد!</h2>
              <p className="mt-1 text-[12.5px] text-slate-500 dark:text-slate-400">
                همه {totalSets} ست با موفقیت ثبت شد
              </p>
            </div>

            {lastSummary && (
              <div className="grid w-full grid-cols-2 gap-2">
                <div className="rounded-2xl bg-slate-50 border border-black/[0.04] dark:bg-white/[0.04] dark:border-white/[0.06] px-3 py-2.5">
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">تکرار ست آخر</div>
                  <div className="text-[20px] font-black tabular-nums">{lastSummary.completedReps}</div>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-black/[0.04] dark:bg-white/[0.04] dark:border-white/[0.06] px-3 py-2.5">
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">میانگین دامنه</div>
                  <div className="text-[20px] font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                    {lastSummary.averageRomPct}%
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={onClose}
              className="w-full h-12 rounded-2xl text-white text-[14px] font-black
                bg-gradient-to-l from-emerald-600 to-teal-400
                shadow-lg shadow-emerald-500/25 hover:brightness-105 active:scale-[0.99] transition"
            >
              بستن
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── MAIN WORKOUT SCREEN ───────────────────────────────────────────
  return (
    <div className={OVERLAY} role="dialog" aria-modal="true">
      <div className="relative flex flex-col w-full max-w-[540px] h-[100dvh] sm:h-[92vh] sm:rounded-[26px]
        sm:border border-black/[0.06] dark:border-white/10
        bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-50 overflow-hidden
        sm:shadow-[0_32px_80px_-20px_rgba(15,23,42,0.35)] dark:sm:shadow-[0_32px_80px_-20px_rgba(0,0,0,0.65)]
        ">

        {/* ── Header ── */}
        <header className="relative z-10 flex items-center justify-between gap-2 px-4
          pt-[calc(0.7rem_+_var(--sat,0px))] pb-2.5
          bg-white/85 dark:bg-slate-900/80 backdrop-blur-xl
          border-b border-black/[0.06] dark:border-white/[0.07]">

          <div className="flex items-center gap-2.5 min-w-0">
            {/* Emblem: one saturated element, everything else stays quiet */}
            <div className="relative shrink-0 grid place-items-center w-10 h-10 rounded-2xl text-white
              bg-gradient-to-br from-sky-500 via-sky-500 to-cyan-400
              shadow-lg shadow-sky-500/30">
              <Icon name="sparkles" size={20} />
              <span className="absolute -bottom-0.5 -left-0.5 w-3 h-3 rounded-full bg-emerald-400
                ring-2 ring-white dark:ring-slate-900" />
            </div>

            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-[9.5px] font-black uppercase tracking-[0.12em]
                text-sky-600 dark:text-sky-400">
                AI Vision Coach
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/[0.12] px-1.5 py-px
                  text-[8.5px] font-bold tracking-normal text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                  LIVE
                </span>
              </span>
              <h2 className="text-[15.5px] font-black leading-tight text-slate-900 dark:text-white truncate">
                {exerciseName || rule?.name || t('تمرین فعال')}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button type="button" onClick={() => setShowGuide(g => !g)}
              aria-label="راهنمای ساختار حرکت"
              title="ساختار بیومکانیک و زوایای هدف"
              className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-all hover:scale-105
                ${showGuide
                  ? 'bg-sky-500 text-white border-sky-600 shadow-md shadow-sky-500/25'
                  : 'bg-black/[0.04] border-black/[0.07] text-slate-600 hover:bg-black/[0.07] dark:bg-white/[0.06] dark:border-white/[0.1] dark:text-slate-200'}`}>
              <Icon name="info" />
            </button>
            <button type="button" onClick={() => setVoiceEnabled(v => !v)}
              aria-label={voiceEnabled ? t('قطع صدا') : t('پخش صدا')}
              aria-pressed={voiceEnabled}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-all hover:scale-105
                ${voiceEnabled
                  ? 'bg-black/[0.04] border-black/[0.07] text-slate-600 hover:bg-black/[0.07] dark:bg-white/[0.06] dark:border-white/[0.1] dark:text-slate-200 dark:hover:bg-white/[0.12]'
                  : 'bg-red-500/10 border-red-500/25 text-red-500 dark:bg-red-500/[0.12] dark:text-red-400'}`}>
              <Icon name={voiceEnabled ? 'volume2' : 'volumeX'} />
            </button>
            <button type="button" onClick={toggleCamera} aria-label={t('تعویض دوربین')}
              className={ICON_BTN}>
              <Icon name="swap" />
            </button>
            <button type="button" aria-label={t('بستن')}
              onClick={() => { stopCamera(); onClose?.(); }}
              className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/25 text-red-500
                flex items-center justify-center cursor-pointer hover:bg-red-500/20 hover:scale-105 transition-all
                dark:bg-red-500/[0.15] dark:border-red-500/[0.28] dark:text-red-400 dark:hover:bg-red-500/25">
              <Icon name="xmark" />
            </button>
          </div>
        </header>

        {/* Set progress rail: which set of the block is running, readable at a glance */}
        <div className="relative z-10 flex items-center gap-1.5 px-4 py-1.5
          bg-white dark:bg-slate-900/80 border-b border-black/[0.05] dark:border-white/[0.06]">
          {Array.from({ length: totalSets }, (_, i) => (
            <span key={i}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                i < currentSet ? 'bg-emerald-500'
                  : i === currentSet ? 'bg-gradient-to-l from-sky-500 to-cyan-400'
                  : 'bg-slate-900/[0.08] dark:bg-white/10'
              }`} />
          ))}
          <span className="ms-1 shrink-0 text-[10.5px] font-bold tabular-nums text-slate-500 dark:text-slate-400">
            ست {currentSet + 1}/{totalSets}
          </span>
        </div>

        {/* ── Viewport ── */}
        <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
          <video
            ref={videoRef}
            className={`w-full h-full object-cover${facingMode === 'user' ? ' [transform:scaleX(-1)]' : ''}`}
            playsInline muted autoPlay
          />
          <PoseCanvas
            landmarks={poseData.landmarks}
            currentAngle={poseData.currentAngle}
            targetAngle={rule?.thresholds?.fullRom || null}
            activeJoints={activeJoints}
            focus={focus}
            mirrored={facingMode === 'user'}
            hasFault={poseData.activeFaults.length > 0}
            videoRef={videoRef}
          />

          {/* Viewfinder corners — a frame that says "the camera is measuring this" */}
          <div className="pointer-events-none absolute inset-3 z-10">
            <span className="absolute start-0 top-0 w-6 h-6 rounded-ss-lg border-s-2 border-t-2 border-white/45" />
            <span className="absolute end-0 top-0 w-6 h-6 rounded-se-lg border-e-2 border-t-2 border-white/45" />
            <span className="absolute start-0 bottom-0 w-6 h-6 rounded-es-lg border-s-2 border-b-2 border-white/45" />
            <span className="absolute end-0 bottom-0 w-6 h-6 rounded-ee-lg border-e-2 border-b-2 border-white/45" />
          </div>

          {/* Rep feedback ring: the whole frame confirms the rep, no need to read the HUD */}
          <div className={`pointer-events-none absolute inset-0 z-10 transition-[box-shadow] duration-300 ${
            repFlash === 'full' ? 'shadow-[inset_0_0_0_3px_rgba(16,185,129,0.7)]'
              : repFlash === 'partial' ? 'shadow-[inset_0_0_0_3px_rgba(245,158,11,0.7)]'
              : 'shadow-[inset_0_0_0_0_rgba(0,0,0,0)]'
          }`} />

          {/* Vignette so the telemetry band never fights the video for contrast */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 z-[5]
            bg-gradient-to-t from-black/60 via-black/15 to-transparent" />

          {/* Loading overlay */}
          {isModelLoading && (
            <div className="absolute inset-0 bg-black/[0.78] backdrop-blur-sm flex flex-col items-center justify-center gap-3.5 text-slate-200 text-sm text-center px-6 z-30">
              <span className="w-10 h-10 rounded-full border-[3px] border-white/10 border-t-sky-400 animate-spin" />
              <span>{t('در حال راه‌اندازی مدل هوش مصنوعی بینایی...')}</span>
              <span className="text-[11.5px] text-slate-400 max-w-[260px] leading-relaxed">
                🔒 مدل روی دستگاه شما اجرا می‌شود — هیچ تصویری به سرور ارسال نمی‌شود
              </span>
            </div>
          )}

          {/* Error overlay */}
          {error && (
            <div className="absolute inset-0 bg-red-950/88 backdrop-blur-sm flex flex-col items-center justify-center gap-3 text-white text-sm px-6 text-center z-30">
              <span className="grid place-items-center w-12 h-12 rounded-2xl bg-white/[0.12] text-red-300
                border border-white/[0.14]">
                <Icon name="warning" size={22} />
              </span>
              <span className="max-w-[300px] leading-relaxed">{error}</span>
              <Button size="sm" onClick={startCamera}>{t('تلاش مجدد')}</Button>
            </div>
          )}

          {/* Program-constrained validation: Type Mismatch alert banner */}
          {(poseData.patternMismatch || poseData.state === 'REJECTED') && (
            <div className="absolute top-3 left-3 right-3 z-30 rounded-2xl p-3
              bg-rose-600/95 text-white shadow-xl shadow-rose-950/40 border border-white/20
              flex items-center gap-3">
              <span className="grid place-items-center w-8 h-8 rounded-xl bg-white/20 shrink-0">
                <Icon name="warning" size={18} />
              </span>
              <div className="flex flex-col min-w-0">
                <span className="text-[12px] font-black leading-tight">مغایرت حرکت با برنامه!</span>
                <span className="text-[11px] text-white/90 leading-tight">
                  لطفاً حرکت <strong>{exerciseName || 'برنامه‌ریزی‌شده'}</strong> را اجرا کنید. شمارش متوقف شد.
                </span>
              </div>
            </div>
          )}

          {/* Biomechanical Structure Guide Overlay */}
          {showGuide && (
            <div className="absolute inset-4 z-40 rounded-2xl p-4 overflow-y-auto
              bg-slate-950/92 backdrop-blur-md text-white border border-white/15 shadow-2xl animate-[fadeIn_0.2s_ease-out]">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="grid place-items-center w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400">
                    <Icon name="sparkles" size={16} />
                  </span>
                  <h3 className="text-[14px] font-black">ساختار بیومکانیک حرکت</h3>
                </div>
                <button type="button" onClick={() => setShowGuide(false)}
                  className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20">
                  <Icon name="xmark" size={14} />
                </button>
              </div>

              <div className="mt-3 space-y-2.5 text-[12px] leading-relaxed">
                <div className="rounded-xl bg-white/[0.05] p-2.5">
                  <span className="text-[10.5px] font-bold text-sky-400 block mb-1">مفاصل درگیر اصلی:</span>
                  <p className="text-slate-200">
                    {(rule?.patternSignature?.primaryJoints || [rule?.primaryJoint || 'مفصل اصلی']).join(' ، ')}
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.05] p-2.5">
                  <span className="text-[10.5px] font-bold text-emerald-400 block mb-1">زاویه شروع و دامنه کامل:</span>
                  <div className="flex justify-between text-[11px] text-slate-300">
                    <span>حالت شروع: {rule?.thresholds?.readyAngle || 165}°</span>
                    <span>عمق کامل (ROM 100%): {rule?.thresholds?.fullRom || 85}°</span>
                  </div>
                </div>

                <div className="rounded-xl bg-white/[0.05] p-2.5">
                  <span className="text-[10.5px] font-bold text-amber-400 block mb-1">مفاصل ممنوعه (تشخیص مغایرت):</span>
                  <p className="text-slate-300 text-[11.5px]">
                    {(rule?.patternSignature?.forbiddenDominantJoints || []).join(' ، ') || 'ندارد'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Weak Detection / Amplitude Guidance Banner */}
          {!isModelLoading && !error && isCameraActive && poseData.poseVisible && poseData.patternValidation?.detectionQuality === 'WEAK_DETECTION' && (
            <div className="absolute bottom-3 left-3 right-3 z-20 rounded-2xl px-3 py-2
              bg-sky-500/90 text-white shadow-lg backdrop-blur-sm border border-white/20
              flex items-center justify-between text-[11.5px] font-bold">
              <span>نوسان کم یا تشخیص ضعیف — دامنه حرکت را عمیق‌تر کنید</span>
              <button
                type="button"
                onClick={() => setShowGuide(true)}
                className="px-2 py-0.5 rounded-lg bg-white/20 text-[10.5px] hover:bg-white/30"
              >
                راهنما
              </button>
            </div>
          )}

          {/* Clean High-ROM Indicator */}
          {!isModelLoading && !error && isCameraActive && poseData.patternValidation?.detectionQuality === 'CLEAN_HIGH_ROM' && (
            <div className="absolute top-14 left-3 z-20 rounded-full px-2.5 py-1
              bg-emerald-500/85 text-white text-[10px] font-black shadow-md flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
              دامنه و فرم استاندارد ✓
            </div>
          )}

          {/* Framing hint: the joints this movement is measured from are out of frame, so
              nothing can be counted no matter how many reps are performed. */}
          {!isModelLoading && !error && isCameraActive && poseData.poseVisible === false && (
            <div className="absolute bottom-3 left-3 right-3 z-20 rounded-2xl px-3 py-2 text-center
              text-[12px] font-bold leading-relaxed
              bg-amber-400/95 text-amber-950 shadow-lg shadow-amber-500/20">
              {focus === 'trunk'
                ? 'برای شمارش، از سر تا لگن باید توی کادر باشه'
                : 'زانو/آرنج و مفصل‌های اطراف باید توی کادر باشن'}
            </div>
          )}

          {/* Cue pill */}
          {latestCue && (
            <div className={`absolute top-4 left-1/2 -translate-x-1/2 px-5 py-2 rounded-full text-[12.5px] font-black
              backdrop-blur-md z-20 whitespace-nowrap shadow-lg
              animate-[fadeDown_0.22s_ease-out]
              ${latestCue.type === 'success' ? 'bg-emerald-500/90 text-white shadow-emerald-500/30' :
                latestCue.type === 'warning' ? 'bg-amber-400/92 text-amber-950 shadow-amber-500/25' :
                'bg-red-500/92 text-white shadow-red-500/35'}`}>
              {latestCue.text}
            </div>
          )}
        </div>

        {/* ── Telemetry ── */}
        <footer className="relative flex flex-col items-stretch px-4 pb-2.5 pt-2.5
          bg-white dark:bg-slate-900/[0.97] border-t border-black/[0.06] dark:border-white/[0.08]">

          {/* Phase + set progress */}
          <div className="flex items-center justify-between gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1
              text-[11px] font-bold transition-colors duration-200 ${phase_meta.chip}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${phase_meta.dot} animate-pulse`} />
              {phaseLabel}
            </span>
            <span className="text-[10.5px] font-bold tabular-nums text-slate-400 dark:text-slate-500">
              {poseData.repCount} / {targetReps}
            </span>
          </div>

          {/* Rep progress toward the target */}
          <div className="mt-2 h-1.5 rounded-full overflow-hidden bg-slate-900/[0.06] dark:bg-white/[0.08]">
            <div className="h-full rounded-full transition-[width] duration-300 ease-out
              bg-gradient-to-l from-sky-500 via-sky-400 to-cyan-300"
              style={{ width: `${repPct}%` }} />
          </div>

          {/* Stats */}
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {/* Rep counter */}
            <div className={TILE}>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                <Icon name="repeat" size={11} />
                تکرار
              </span>
              <div className={`flex items-baseline gap-0.5 ${repFlash === 'full' ? 'animate-[repFlashFull_0.55s_ease-out]' :
                repFlash === 'partial' ? 'animate-[repFlashPartial_0.55s_ease-out]' : ''}`}>
                <strong className="text-[34px] font-black leading-none tabular-nums
                  bg-gradient-to-b from-sky-500 to-cyan-400 bg-clip-text text-transparent
                  dark:from-sky-300 dark:to-cyan-200">
                  {poseData.repCount}
                </strong>
                <span className="text-[13px] font-bold text-slate-400 dark:text-slate-500">/{targetReps}</span>
              </div>
            </div>

            {/* ROM gauge */}
            <div className={TILE}>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">دامنه حرکت</span>
              <svg viewBox="0 0 36 36" className="w-[52px] h-[52px] -my-0.5 drop-shadow-[0_0_8px_rgba(16,185,129,0.35)]">
                <defs>
                  <linearGradient id={romGradId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
                <path className="fill-none stroke-slate-900/[0.08] dark:stroke-white/10 [stroke-width:3.6]"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path
                  className="fill-none [stroke-width:4] [stroke-linecap:round] transition-[stroke-dasharray] duration-100"
                  stroke={`url(#${romGradId})`}
                  strokeDasharray={`${poseData.romPct}, 100`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <text x="18" y="20.6" textAnchor="middle"
                  className="fill-slate-900 dark:fill-white font-sans text-[9px] font-black">
                  {poseData.romPct}%
                </text>
              </svg>
            </div>

            {/* Angle / trunk tilt */}
            <div className={TILE}>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                <Icon name="gauge" size={11} />
                {angleLabel}
              </span>
              <strong className="text-[27px] font-black leading-none tabular-nums text-emerald-600 dark:text-emerald-400">
                {poseData.currentAngle}°
              </strong>
              <span className="text-[9.5px] font-medium text-slate-400 dark:text-slate-500">{poseData.fps} FPS</span>
            </div>
          </div>
        </footer>

        {/* ── Action bar ── */}
        <div className="px-4 pt-2 pb-[calc(0.85rem_+_var(--sab,0px))]
          bg-white dark:bg-slate-950 border-t border-black/[0.06] dark:border-white/[0.06]">
          <button
            onClick={handleManualComplete}
            className="group relative w-full h-12 rounded-2xl text-white text-[14px] font-black
              bg-gradient-to-l from-sky-600 via-sky-500 to-cyan-400
              shadow-lg shadow-sky-500/25 hover:brightness-105 active:scale-[0.99] transition
              inline-flex items-center justify-center gap-2 overflow-hidden"
          >
            {/* Sheen sweep, once per hover — not per frame */}
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent
              group-hover:translate-x-full transition-transform duration-700" />
            <span className="relative grid place-items-center w-6 h-6 rounded-full bg-white/20">
              <Icon name="check" size={14} />
            </span>
            <span className="relative">{t('ثبت ست ({0} تکرار)', poseData.repCount)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
