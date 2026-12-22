import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function CoachPrescriptionBanner({ plan }) {
  const coachName = plan.coachName || plan.author || 'مربی رسمی'
  const notes = plan.notes || plan.generalNotes

  return (
    <section
      className="card emerald mb-4 rounded-3xl border border-emerald-500/20 bg-[var(--surface-1)] p-4 shadow-sm"
      data-tone="emerald"
      aria-label="برنامه تجویزشده توسط مربی"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <CardIcon name="shieldCheck" tone="emerald" size="md" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                تجویز مربی
              </span>
              {plan.prescribedAt && (
                <span className="text-[10.5px] font-medium tabular-nums text-[var(--label-3)]">
                  {toPersianDigits(plan.prescribedAt.slice(0, 10))}
                </span>
              )}
            </div>
            <h3 className="m-0 mt-1 truncate text-sm font-black leading-tight text-[var(--label)]">
              {coachName}
            </h3>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[10.5px] font-extrabold text-emerald-700 dark:text-emerald-300">
          <Icon name="checkCircle" size={12} />
          <span>هماهنگ با کالری‌شمار</span>
        </span>
      </div>

      {notes && (
        <div className="mt-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/80 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
            <IllustratedIcon name="dietPlan" size={18} />
            <span>توصیهٔ مربی</span>
          </div>
          <p className="mb-0 mt-1 text-[11.5px] font-medium leading-relaxed text-[var(--label)]">
            {notes}
          </p>
        </div>
      )}
    </section>
  )
}
