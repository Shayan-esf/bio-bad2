import { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { buildRecoveryPeerSummary } from '../../lib/recovery/sleep-recovery-norms.js'

const BADGE_TONE = {
  emerald: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
  blue: 'bg-blue-500/15 text-blue-600 dark:text-blue-300',
  amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
  rose: 'bg-rose-500/15 text-rose-600 dark:text-rose-300',
}

export default function RecoveryPeerNormsCard({
  S,
  sleepHours = null,
  sleepEfficiencyPct = null,
  rhrBpm = null,
  hrvMs = null,
}) {
  const profile = S?.profile || {}
  const age = Number(profile.age) || 30
  const hasExplicitAge = Number.isFinite(Number(profile.age)) && Number(profile.age) > 0
  const sex = profile.sex || profile.gender || 'male'

  const summary = useMemo(() => (
    buildRecoveryPeerSummary({ age, sex, sleepHours, sleepEfficiencyPct, rhrBpm, hrvMs })
  ), [age, sex, sleepHours, sleepEfficiencyPct, rhrBpm, hrvMs])

  const { norms } = summary
  const rows = [
    {
      id: 'sleep',
      label: 'مدت خواب توصیه‌شده',
      target: `${toPersianDigits(norms.sleepDuration.recommended[0])} تا ${toPersianDigits(norms.sleepDuration.recommended[1])} ساعت`,
      eval: summary.sleepDuration,
      actual: sleepHours != null ? `${toPersianDigits(sleepHours)} ساعت` : null,
    },
    {
      id: 'efficiency',
      label: 'کارایی خواب هدف',
      target: `حداقل ${toPersianDigits(norms.sleepEfficiency.optimalMin)}٪`,
      eval: summary.sleepEfficiency,
      actual: sleepEfficiencyPct != null ? `${toPersianDigits(sleepEfficiencyPct)}٪` : null,
    },
    {
      id: 'rhr',
      label: 'ضربان استراحت طبیعی',
      target: `حدود ${toPersianDigits(norms.rhr.p50)} bpm (خوب ≤ ${toPersianDigits(norms.rhr.good)})`,
      eval: summary.rhr,
      actual: rhrBpm != null ? `${toPersianDigits(rhrBpm)} bpm` : null,
    },
    {
      id: 'hrv',
      label: 'HRV طبیعی (RMSSD)',
      target: `${toPersianDigits(norms.hrvAnchors[1])} تا ${toPersianDigits(norms.hrvAnchors[3])} ms`,
      eval: summary.hrv,
      actual: hrvMs != null ? `${toPersianDigits(hrvMs)} ms (صدک ${toPersianDigits(summary.hrv?.percentile)})` : null,
    },
  ]

  return (
    <section
      data-testid="recovery-peer-norms-card"
      dir="rtl"
      className="rounded-3xl border border-indigo-500/20 dark:border-indigo-400/20 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs text-start"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="moon" tone="violet" size="xs" />
          <div className="min-w-0">
            <h3 className="text-sm font-black text-[var(--label)] leading-snug">
              بازهٔ خواب و ریکاوری هم‌سن‌ها
            </h3>
            <p className="text-[11px] text-[var(--label-3)] mt-0.5">
              گروه سنی {summary.ageGroup.labelFa} · {summary.sex === 'female' ? 'بانوان' : 'آقایان'}
              {!hasExplicitAge ? ' (پیش‌فرض تا ثبت سن در پروفایل)' : ''}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {rows.map(row => (
          <div
            key={row.id}
            className="rounded-2xl border border-black/5 dark:border-white/5 bg-slate-50 dark:bg-white/[0.04] p-3 flex flex-col gap-1"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[var(--label-2)]">{row.label}</span>
              {row.eval && (
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${BADGE_TONE[row.eval.tone] || BADGE_TONE.blue}`}>
                  {row.eval.labelFa}
                </span>
              )}
            </div>
            <div className="text-xs font-black text-[var(--label)] tabular-nums">
              {row.actual || row.target}
            </div>
            {row.actual && (
              <div className="text-[10px] text-[var(--label-3)]">بازهٔ مرجع: {row.target}</div>
            )}
          </div>
        ))}
      </div>

      <p className="mt-2.5 text-[10px] text-[var(--label-3)] leading-relaxed">
        مرجع عمومی: توصیه‌های National Sleep Foundation و بازه‌های جمعیتی سن/جنس (برای اطلاع‌رسانی ورزشی، نه تشخیص پزشکی).
      </p>
    </section>
  )
}
