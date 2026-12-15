import Icon from '@shared/ui/Icon.jsx';

function pickNextSetTip(summary) {
  const partial = summary.partialReps ?? 0;
  const fastReturn = summary.fastReturnReps ?? 0;
  const slowing = summary.slowingReps ?? 0;
  if (partial > 0) {
    return {
      tone: 'text-amber-300',
      text: `${partial} تکرار کم‌دامنه بود. ست بعد روی برگشت کامل و کنترل‌شده تمرکز کن.`,
    };
  }
  if (fastReturn > 0) {
    return {
      tone: 'text-amber-300',
      text: `${fastReturn} تکرار سریع پایین اومد. ست بعد وزنه را آرام‌تر و کنترل‌شده‌تر برگردان.`,
    };
  }
  if (slowing > 0) {
    return {
      tone: 'text-sky-200',
      text: `در ${slowing} تکرار پایانی افت سرعت ثبت شد؛ فشار ست عالی بود، استراحت کامل کن.`,
    };
  }
  if (typeof summary.formScore === 'number' && summary.formScore >= 90) {
    return {
      tone: 'text-emerald-300',
      text: 'ست خیلی تمیز و کنترل‌شده بود. همین ریتم را در ست بعد حفظ کن.',
    };
  }
  return null;
}

export default function VisionSetReview({ summary, onCorrectReps }) {
  if (!summary) return null;
  const isTimed = Boolean(summary.isTimed);
  const reps = summary.correctedReps ?? (isTimed ? (summary.completedSec ?? summary.completedReps) : summary.completedReps);
  const hasScore = !isTimed && typeof summary.formScore === 'number';
  const avgLower = summary.tempo?.avgLoweringSec ?? summary.tempo?.avgConcentricSec;
  const avgWork = summary.tempo?.avgEccentricSec;
  const hasTempo = !isTimed && Number.isFinite(avgLower) && Number.isFinite(avgWork);
  const tip = !isTimed ? pickNextSetTip(summary) : null;
  const button = 'grid size-9 shrink-0 place-items-center rounded-lg border border-white/15 bg-white/5 text-sky-200 disabled:opacity-40';

  return (
    <section className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-start" aria-label="مرور ست">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-white">{isTimed ? 'زمان ثبت‌شده (ثانیه)' : 'تعداد تکرار ست'}</p>
          <p className="text-xs text-slate-400">{isTimed ? `زمان دوربین ${summary.completedSec ?? summary.completedReps} ثانیه` : `شمارش دوربین ${summary.completedReps}`}</p>
        </div>
        <div className="flex items-center gap-2" dir="ltr">
          <button type="button" className={button} aria-label={isTimed ? 'کم کردن یک ثانیه' : 'کم کردن یک تکرار'} disabled={reps <= 1} onClick={() => onCorrectReps(-1)}>−</button>
          <output className="min-w-6 text-center font-black tabular-nums">{reps}</output>
          <button type="button" className={button} aria-label={isTimed ? 'اضافه کردن یک ثانیه' : 'اضافه کردن یک تکرار'} disabled={reps >= 999} onClick={() => onCorrectReps(1)}><Icon name="plus" size={16} /></button>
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
              نمره فرم: {summary.formScore}/100
            </span>
          )}
          {hasTempo && (
            <span dir="ltr" className="rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 tabular-nums text-slate-200">
              ↑{avgWork}s · ↓{avgLower}s
            </span>
          )}
        </div>
      )}
      {tip && <p data-testid="vision-set-tip" className={`mt-2 text-xs leading-relaxed ${tip.tone}`}>{tip.text}</p>}
    </section>
  );
}
