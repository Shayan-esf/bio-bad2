import Icon from '@shared/ui/Icon.jsx';

export default function VisionSetReview({ summary, onCorrectReps }) {
  if (!summary) return null;
  const isTimed = Boolean(summary.isTimed);
  const reps = summary.correctedReps ?? (isTimed ? (summary.completedSec ?? summary.completedReps) : summary.completedReps);
  const partial = summary.partialReps ?? 0;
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
      {partial > 0 && !isTimed && <p className="mt-2 text-xs leading-relaxed text-amber-300">{partial} تکرار کم‌دامنه بود. ست بعد روی برگشت کنترل‌شده به وضعیت شروع تمرکز کن.</p>}
    </section>
  );
}
