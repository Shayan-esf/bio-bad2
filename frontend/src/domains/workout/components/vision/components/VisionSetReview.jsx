import Icon from '@shared/ui/Icon.jsx';
import { t, tn, useLang } from '@shared/lib/i18n/i18n.js';

function pickNextSetTip(summary) {
  const partial = summary.partialReps ?? 0;
  const fastReturn = summary.fastReturnReps ?? 0;
  const slowing = summary.slowingReps ?? 0;
  if (partial > 0) {
    return {
      tone: 'text-amber-300',
      text: tn(
        '{0} partial attempt was excluded. Complete the full range next set.',
        '{0} partial attempts were excluded. Complete the full range next set.',
        partial,
      ),
    };
  }
  if (fastReturn > 0) {
    return {
      tone: 'text-amber-300',
      text: tn(
        '{0} rep was lowered too fast. Lower with more control next set.',
        '{0} reps were lowered too fast. Lower with more control next set.',
        fastReturn,
      ),
    };
  }
  if (slowing > 0) {
    return {
      tone: 'text-sky-200',
      text: tn(
        'Speed dropped on {0} rep. Keep control through the movement.',
        'Speed dropped on {0} reps. Keep control through the movement.',
        slowing,
      ),
    };
  }
  if (typeof summary.formScore === 'number' && summary.formScore >= 90) {
    return {
      tone: 'text-emerald-300',
      text: t('Keep this same movement control on your next set.'),
    };
  }
  return null;
}

const SCOPE_LABELS = {
  excessiveForwardLean: 'Torso lean',
  kneeValgus: 'Knee alignment',
  bodyLine: 'Body line',
  elbowFlaring: 'Elbow flare',
  elbowDrift: 'Elbow stability',
  spinalFlexion: 'Torso lean',
  excessiveSideBend: 'Lateral tilt',
};

export default function VisionSetReview({ summary, onCorrectReps }) {
  useLang();
  if (!summary) return null;
  const isTimed = Boolean(summary.isTimed);
  const reps = summary.correctedReps ?? (isTimed ? (summary.completedSec ?? summary.completedReps) : summary.completedReps);
  const hasScore = !isTimed && typeof summary.formScore === 'number';
  const avgLower = summary.tempo?.avgLoweringSec ?? summary.tempo?.avgConcentricSec;
  const avgWork = summary.tempo?.avgConcentricSec ?? summary.tempo?.avgEccentricSec;
  const scope = SCOPE_LABELS[summary.formScope] ? t(SCOPE_LABELS[summary.formScope]) : null;
  const hasTempo = !isTimed && Number.isFinite(avgLower) && Number.isFinite(avgWork);
  const tip = !isTimed ? pickNextSetTip(summary) : null;
  const button = 'grid size-9 shrink-0 place-items-center rounded-lg border border-white/15 bg-white/5 text-sky-200 disabled:opacity-40';

  return (
    <section className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-start" aria-label={t('Set review')}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-white">{isTimed ? t('Recorded time (seconds)') : t('Set reps')}</p>
          <p className="text-xs text-slate-400">
            {isTimed
              ? t('Camera time {0} sec', summary.completedSec ?? summary.completedReps)
              : t('Camera count {0}', summary.completedReps)}
          </p>
        </div>
        <div className="flex items-center gap-2" dir="ltr">
          <button type="button" className={button} aria-label={isTimed ? t('Subtract one second') : t('Subtract one rep')} disabled={reps <= 1} onClick={() => onCorrectReps(-1)}>−</button>
          <output className="min-w-6 text-center font-black tabular-nums">{reps}</output>
          <button type="button" className={button} aria-label={isTimed ? t('Add one second') : t('Add one rep')} disabled={reps >= 999} onClick={() => onCorrectReps(1)}><Icon name="plus" size={16} /></button>
        </div>
      </div>
      {(hasScore || hasTempo) && (
        <div data-testid="vision-set-metrics" className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-2.5 text-[11px] font-bold">
          {hasScore && (
            <span className={`rounded-full border px-2.5 py-0.5 tabular-nums ${
              summary.formScore >= 85
                ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-400/35 bg-amber-500/15 text-amber-300'
            }`}>
              {scope
                ? t('{0} · {1}% clear frames', scope, summary.formScore)
                : t('Form score: {0}/100', summary.formScore)}
            </span>
          )}
          {!hasScore && <span className="text-slate-300">{t('Full-set form cannot be evaluated')}</span>}
          {summary.calibrationConfidence === 'low' && (
            <span
              data-testid="vision-calibration-warning"
              className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-amber-200"
            >
              {t('Reference angle limited — prioritize rep count')}
            </span>
          )}
          {hasTempo && (
            <span dir="ltr" className="rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 tabular-nums text-slate-200">
              ↑{avgWork}s · ↓{avgLower}s
            </span>
          )}
        </div>
      )}
      {!isTimed && summary.reps?.length > 0 && (
        <details className="mt-2 text-xs text-slate-200">
          <summary className="cursor-pointer py-2 font-bold">{t('Per-rep details')}</summary>
          <ol className="max-h-40 space-y-2 overflow-auto">
            {summary.reps.map(rep => (
              <li key={rep.repNumber} className="border-t border-white/10 pt-2">
                {t('Rep {0} · ROM {1}% · {2} sec', rep.repNumber, rep.romPct, rep.durationSec)}
                <p className="mt-1 text-slate-300">
                  {rep.faultCue ? t(rep.faultCue) : rep.tempoCue ? t(rep.tempoCue)
                    : (rep.formScore == null ? t('Form unavailable') : t('No alerts'))}
                </p>
              </li>
            ))}
          </ol>
        </details>
      )}
      {tip && <p data-testid="vision-set-tip" className={`mt-2 text-xs leading-relaxed ${tip.tone}`}>{tip.text}</p>}
    </section>
  );
}
