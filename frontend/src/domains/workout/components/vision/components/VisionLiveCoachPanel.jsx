import { useEffect, useRef, useState } from 'react';
import { tempoPlan } from '@domains/workout/lib/vision/VisionTempoEngine.js';
import { voiceCoach } from '@domains/workout/lib/vision/voiceCoach.js';
import Icon from '@shared/ui/Icon.jsx';
import { dateLocale, getLang, RTL_LANGS, t, useLang } from '@shared/lib/i18n/i18n.js';
import './vision-live.css';

const fmt = value => {
  if (!Number.isFinite(value)) return '–';
  return new Intl.NumberFormat(dateLocale(), { maximumFractionDigits: 1 }).format(value);
};

function tempoCueText(tempo) {
  if (!tempo?.cue) return null;
  if (tempo.cueCode === 'slow_down' && tempo.cuePhase) {
    return t('Slow down the {0} phase', t(tempo.cuePhase));
  }
  return t(tempo.cue);
}

function advice(p, rule, ready, paused, lost, target) {
  if (paused) return [t('Counting paused'), 'info'];
  if (!p.poseVisible) return [lost ? t('Step back into frame') : t('Position your body in frame'), lost ? 'alert' : 'info'];
  if (p.gesture?.active) return [t('Hold hand steady · Log set ({0}%)', Math.round(p.gesture.progress * 100)), 'info'];
  if (p.patternValidation?.reason === 'upright') return [t('Get into push-up starting position'), 'alert'];
  if (p.patternMismatch) return [t('Movement does not match selected exercise'), 'alert'];
  if (!ready) return [p.orientationHint ? t(p.orientationHint) : t('Stay in frame to start'), 'info'];
  if (rule.metric === 'isometricHold') {
    return p.isHolding
      ? [t('Hold this position'), 'good']
      : [p.orientationHint ? t(p.orientationHint) : (rule.holdCue ? t(rule.holdCue) : t('Hold steady')), 'warning'];
  }
  if (p.attemptCue) return [t(p.attemptCue), 'alert'];
  if (p.state === 'IDLE' || p.state === 'REJECTED') {
    return [rule.startHint ? t(rule.startHint) : (p.orientationHint ? t(p.orientationHint) : t('Return to start position')), 'info'];
  }
  const fault = rule.faults?.[p.activeFaults?.[0]]?.cue;
  if (fault) return [t(fault), 'alert'];
  if (p.symmetry?.hint) return [t(p.symmetry.hint), 'warning'];
  if (p.isPaused) return [t('Mid-set pause · {0} sec', fmt(p.pauseSec)), 'info'];
  if (p.tempo?.cue) return [tempoCueText(p.tempo), p.tempo.index === 1 ? 'hold' : 'warning'];
  if (p.state === 'READY' && p.lastRep) {
    if (p.lastRep.isSlowing) return [t('Speed dropped, keep control'), 'warning'];
    if (p.lastRep.tempoCue) return [t(p.lastRep.tempoCue), 'warning'];
    if (target - p.repCount === 1) return [t('One rep left'), 'good'];
    return [t('Rep complete'), 'good'];
  }
  if (p.state === 'INFLECTION') return [t('Now return with control'), 'good'];
  if (p.tempo) return [t('Keep your tempo'), 'info'];
  return [p.orientationHint ? t(p.orientationHint) : t('Ready, begin'), 'info'];
}

function useAdvice([text, tone], sound, active) {
  const [shown, setShown] = useState({ text, tone });
  const last = useRef({ at: -Infinity });
  useEffect(() => {
    const apply = () => setShown({ text, tone });
    if (!active || (tone !== 'warning' && tone !== 'info')) return apply();
    const id = setTimeout(apply, tone === 'warning' ? 200 : 320);
    return () => clearTimeout(id);
  }, [text, tone, active]);
  useEffect(() => {
    if (!active || sound === 'mute' || !['alert', 'warning'].includes(shown.tone)) return;
    const now = performance.now();
    const gap = shown.text === last.current.text ? 5000 : 1600;
    if (now - last.current.at < gap) return;
    last.current = { at: now, text: shown.text };
    if (sound === 'coach') {
      voiceCoach.announceFault?.(shown.text);
      navigator.vibrate?.(55);
    } else voiceCoach.announceFaultTone?.();
  }, [shown, sound, active]);
  return shown;
}

export default function VisionLiveCoachPanel({
  poseData: p, rule, ready, paused, onPause, feedbackMode, targetReps, activeSide,
  onManualComplete, repFlash, lostTracking, finishing, cameraActive,
}) {
  useLang();
  const dir = RTL_LANGS.has(getLang()) ? 'rtl' : 'ltr';
  const [details, setDetails] = useState(false);
  const timed = rule.metric === 'isometricHold';
  const count = (timed ? p.holdSec : p.repCount) || 0;
  const plan = tempoPlan(rule);
  const active = ready && !paused && !finishing && cameraActive;
  const live = active && p.poseVisible;
  const tempo = live ? p.tempo : null;
  const cue = useAdvice(advice(p, rule, ready, paused, lostTracking, targetReps), feedbackMode, active);
  const warning = cue.tone === 'warning' || cue.tone === 'alert';
  const status = !cameraActive ? t('Camera inactive') : paused ? t('Paused') : !p.poseVisible
    ? t('Waiting for pose') : !ready ? t('Preparing') : p.patternMismatch ? t('Counting paused') : t('Live analysis');
  const latest = p.lastRep?.phaseSeconds;
  const checks = p.poseVisible ? p.form?.checks : null;
  const scope = checks?.find(c => c.available)?.label;
  const secUnit = t('s');
  return (
    <footer className="vision-panel" data-testid="vision-live-panel" dir={dir} data-tone={cue.tone}>
      <div className="vision-readout">
        <div className="vision-count">
          <div dir="ltr">
            <strong key={count} className={repFlash && !timed ? 'vision-counted' : ''}>{fmt(count)}</strong>
            {targetReps > 0 && <span> / {fmt(targetReps)}</span>}
          </div>
          <span>{timed ? t('Time (sec)') : t('Valid reps')}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 text-xs font-bold text-slate-300">
            <span className={live && !warning ? 'text-emerald-300' : 'text-sky-200'}>● {status}</span>
            {activeSide && <span>{activeSide === 'L' ? t('Left side') : t('Right side')}</span>}
            {feedbackMode === 'coach' && <span>{t('Coach voice')}</span>}
          </div>
          <div role="status" aria-atomic="true" className="vision-cue">
            <span key={cue.text}>{cameraActive ? cue.text : t('Waiting for camera')}</span>
          </div>
        </div>
      </div>
      {timed ? (
        <div className="my-2 flex items-center justify-between gap-2 text-sm font-bold">
          <span>{rule.angleLabel ? t(rule.angleLabel) : t('Joint angle')} <bdi>{p.poseVisible ? fmt(p.currentAngle) + '°' : '–'}</bdi></span>
          <span>{!live ? '–' : p.isHolding ? t('Holding ✓') : t('Timer paused')}</span>
        </div>
      ) : (
        <button type="button" className="vision-phases" aria-label={t('Form and tempo details')} aria-expanded={details}
          onClick={() => setDetails(value => !value)}>
          {plan.labels.map((label, i) => {
            const current = i === tempo?.index;
            const elapsed = tempo?.actual[i];
            const target = plan.seconds[i];
            const progress = tempo?.index > i ? 1 : current ? Math.min(1, elapsed / Math.max(target, 0.1)) : 0;
            return <span key={label} aria-current={current ? 'step' : undefined}>
              <span>{t(label)} <bdi dir="ltr">{current ? fmt(elapsed) + '/' : ''}{fmt(target)}</bdi>{secUnit}</span>
              <i data-threshold={i === 1 ? undefined : '80'} data-met={progress >= 0.8 ? 'true' : undefined}>
                <i style={{ transform: 'scaleX(' + progress + ')' }} />
              </i>
            </span>;
          })}
          <Icon name={details ? 'chevronDown' : 'chevronUp'} size={18} />
        </button>
      )}
      {details && !timed && (
        <div className="vision-details" data-testid="vision-measurements">
          <p>{t('Last rep timing (seconds)')}</p>
          <div className="flex justify-between gap-1 text-sky-200">
            {plan.labels.map((label, i) => <span key={label}>{t(label)} {fmt(latest?.[i])}</span>)}
          </div>
          <p>{rule.angleLabel ? t(rule.angleLabel) : t('Joint angle')} <bdi>{p.poseVisible ? fmt(p.currentAngle) + '°' : '–'}</bdi>
            {p.poseVisible && p.form?.hipAngle != null && <> · {t('Hip angle')} <bdi>{fmt(p.form.hipAngle)}°</bdi></>}</p>
          {checks?.length ? checks.map(c => <p key={c.id}>{t(c.label)} · {c.available
            ? p.activeFaults.includes(c.id) ? t('Needs adjustment') : t('Checking') : t('Unavailable, {0}', t(c.reason))}</p>)
            : <p>{t('Form cannot be evaluated')}</p>}
          {rule.id === 'push_up' && <p>{t('Spinal curvature cannot be measured.')}</p>}
        </div>
      )}
      <div className="vision-actions">
        <button type="button" disabled={!ready || !cameraActive || finishing} onClick={onPause}
          aria-label={paused ? t('Resume counting') : t('Pause counting')}>
          <Icon name={paused ? 'play' : 'pause'} size={21} />
        </button>
        <button type="button" disabled={!count || finishing} onClick={onManualComplete}>
          <Icon name="check" size={18} />
          {count ? (timed ? t('Log set ({0} sec)', count) : t('Log set ({0} reps)', count)) : t('Log set')}
        </button>
        {!timed && <small>{!p.poseVisible ? t('Form unavailable') : scope ? t('Checking {0}', t(scope)) : t('ROM & tempo only')}</small>}
      </div>
    </footer>
  );
}
