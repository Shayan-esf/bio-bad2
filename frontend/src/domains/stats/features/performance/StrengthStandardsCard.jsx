import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { best1RM, formulaOf } from '@domains/workout/lib/progression/onerm.js'
import {
  estimateLiftPercentile,
  summarizePowerliftingTotal,
  computeDotsTrend,
} from '../../lib/strength-standards.js'

const CORE_LIFTS = [
  { id: 'squat', label: 'اسکوات پا', exId: '0043', icon: 'figureStrength', tone: 'gold' },
  { id: 'bench_press', label: 'پرس سینه هالتر', exId: '0025', icon: 'dumbbell', tone: 'blue' },
  { id: 'deadlift', label: 'ددلیفت', exId: '0032', icon: 'bolt', tone: 'amber' },
  { id: 'overhead_press', label: 'پرس سرشانه', exId: '0041', icon: 'shield', tone: 'mint' },
]

const TIER_BAR_CLASS = {
  violet: 'bg-violet-500',
  emerald: 'bg-emerald-500',
  blue: 'bg-blue-500',
  amber: 'bg-amber-500',
  slate: 'bg-slate-400',
}

const TIER_BADGE_CLASS = {
  violet: 'bg-violet-500/15 text-violet-600 dark:text-violet-300',
  emerald: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
  blue: 'bg-blue-500/15 text-blue-600 dark:text-blue-300',
  amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
  slate: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
}

function resolveBodyweightKg(S) {
  const profile = S?.profile || {}
  const fromProfile = Number(profile.weightKg || profile.weight)
  if (Number.isFinite(fromProfile) && fromProfile > 0) return fromProfile
  const bwList = Array.isArray(S?.bodyweight) && S.bodyweight.length
    ? S.bodyweight
    : (Array.isArray(S?.bwLog) ? S.bwLog : [])
  if (!bwList.length) return null
  const last = bwList[bwList.length - 1]
  const val = Number(last?.w ?? last?.kg ?? last?.value)
  return Number.isFinite(val) && val > 0 ? val : null
}

export default function StrengthStandardsCard({ S: stateProp, onShare }) {
  const nav = useNavigate()
  const storeS = useStore(s => s.S)
  const S = stateProp || storeS
  const unit = S?.unit || 'kg'
  const profile = S?.profile || {}
  const sex = profile.sex || profile.gender || 'male'
  const age = Number(profile.age) || null
  const bodyweightKg = resolveBodyweightKg(S)
  const formula = formulaOf(S)

  const lifts = useMemo(() => (
    CORE_LIFTS.map(lift => {
      const best = best1RM(S, lift.exId, formula)
      const oneRmKg = best?.est ? Math.round(best.est * 10) / 10 : 0
      const standard = bodyweightKg && oneRmKg > 0
        ? estimateLiftPercentile({ liftId: lift.id, oneRmKg, bodyweightKg, sex, age })
        : null
      return { ...lift, oneRmKg, standard }
    })
  ), [S, formula, bodyweightKg, sex, age])

  const hasAnyLift = lifts.some(l => l.oneRmKg > 0)
  const powerSummary = useMemo(() => {
    if (!bodyweightKg || !hasAnyLift) return null
    const findKg = id => lifts.find(l => l.id === id)?.oneRmKg || 0
    return summarizePowerliftingTotal({
      squatKg: findKg('squat'),
      benchKg: findKg('bench_press'),
      deadliftKg: findKg('deadlift'),
      bodyweightKg,
      sex,
    })
  }, [lifts, bodyweightKg, hasAnyLift, sex])

  const dotsTrend = useMemo(() => (
    bodyweightKg ? computeDotsTrend(S?.workouts || [], { bodyweightKg, sex, months: 6 }) : []
  ), [S?.workouts, bodyweightKg, sex])

  const trendPath = useMemo(() => {
    if (dotsTrend.length < 2) return null
    const vals = dotsTrend.map(p => p.dots)
    const min = Math.min(...vals)
    const max = Math.max(...vals)
    const span = Math.max(1, max - min)
    return dotsTrend.map((p, i) => {
      const x = (i / (dotsTrend.length - 1)) * 100
      const y = 24 - ((p.dots - min) / span) * 18
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
    }).join(' ')
  }, [dotsTrend])

  if (!hasAnyLift) return null

  return (
    <section
      data-testid="strength-standards-card"
      className="rounded-[24px] p-4 bg-gradient-to-br from-indigo-500/[0.06] via-[var(--surface)] to-[var(--surface)] border border-indigo-500/20 dark:border-indigo-400/20 shadow-xs mb-4"
      dir="rtl"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <CardIcon name="trophy" tone="gold" size="xs" />
          <div className="min-w-0">
            <h3 className="text-xs font-black text-[var(--label)] leading-snug">
              رتبه‌بندی قدرتی و امتیاز DOTS / Wilks
            </h3>
            <p className="text-[10px] text-[var(--label-3)] mt-0.5 leading-snug">
              {bodyweightKg
                ? `مقایسهٔ تخمینی نسبت به وزن بدن (${toPersianDigits(fmtNum(bodyweightKg))} ${unit})`
                : 'برای محاسبهٔ صدک هم‌وزن و DOTS، وزن بدن را ثبت کنید.'}
            </p>
          </div>
        </div>
        {!bodyweightKg && (
          <button
            type="button"
            onClick={() => nav('/weight')}
            className="shrink-0 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1 text-[10.5px] font-bold text-indigo-600 dark:text-indigo-300 transition active:scale-95"
          >
            ثبت وزن بدن
          </button>
        )}
        {bodyweightKg && powerSummary && onShare && (
          <button
            type="button"
            onClick={() => onShare({ powerSummary, lifts })}
            aria-label="اشتراک‌گذاری رتبه‌بندی قدرتی"
            className="shrink-0 inline-flex items-center gap-1 rounded-xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/5 px-2.5 py-1 text-[10.5px] font-bold text-[var(--label-2)] transition active:scale-95"
          >
            <Icon name="share" size={12} />
            <span>اشتراک</span>
          </button>
        )}
      </div>

      {powerSummary && (
        <div
          data-testid="strength-standards-summary"
          className="mb-3 flex flex-col gap-2 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 px-3 py-2.5 text-[11px]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-bold text-[var(--label-2)]">
              <span>مجموع ۳ حرکت:</span>
              <strong className="text-sm font-black text-[var(--label)] tabular-nums">
                {toPersianDigits(fmtNum(powerSummary.totalKg))}
              </strong>
              <span>{unit}</span>
            </div>
            <div className="flex items-center gap-2 font-bold tabular-nums" dir="ltr">
              <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-amber-700 dark:text-amber-300">
                DOTS {toPersianDigits(fmtNum(powerSummary.dots))}
              </span>
              <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-blue-700 dark:text-blue-300">
                Wilks {toPersianDigits(fmtNum(powerSummary.wilks))}
              </span>
            </div>
          </div>
          {trendPath && (
            <div className="flex items-center justify-between gap-2 border-t border-black/5 dark:border-white/5 pt-2">
              <span className="text-[10px] font-bold text-[var(--label-3)]">
                روند {toPersianDigits(dotsTrend.length)} ماه اخیر DOTS
              </span>
              <svg viewBox="0 0 100 28" className="h-6 w-28 overflow-visible" aria-hidden="true">
                <path d={trendPath} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-500" />
              </svg>
              <span className="text-[10px] font-bold tabular-nums text-emerald-600 dark:text-emerald-400" dir="ltr">
                {dotsTrend[dotsTrend.length - 1].dots >= dotsTrend[0].dots ? '+' : ''}
                {toPersianDigits(Math.round((dotsTrend[dotsTrend.length - 1].dots - dotsTrend[0].dots) * 10) / 10)}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {lifts.filter(l => l.oneRmKg > 0).map(l => {
          const tier = l.standard?.tier
          const barClass = TIER_BAR_CLASS[tier?.tone] || 'bg-indigo-500'
          const badgeClass = TIER_BADGE_CLASS[tier?.tone] || 'bg-indigo-500/15 text-indigo-600'
          return (
            <div
              key={l.id}
              className="p-3 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <CardIcon name={l.icon} tone={l.tone} size="xs" />
                  <span className="truncate text-xs font-black text-[var(--label)]">{l.label}</span>
                </div>
                {tier && (
                  <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeClass}`}>
                    {tier.labelFa}
                  </span>
                )}
              </div>

              <div className="flex items-baseline justify-between text-[11px] font-bold">
                <span className="text-[var(--label)] tabular-nums">
                  {toPersianDigits(fmtNum(l.oneRmKg))} {unit}
                </span>
                {l.standard ? (
                  <span className="text-[var(--label-3)] tabular-nums">
                    {toPersianDigits(l.standard.ratio)}× وزن · صدک {toPersianDigits(l.standard.percentile)}
                  </span>
                ) : (
                  <span className="text-[var(--label-3)]">نیاز به وزن بدن</span>
                )}
              </div>

              {l.standard && (
                <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barClass}`}
                    style={{ width: `${Math.min(100, Math.max(4, l.standard.percentile))}%` }}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>

      <p className="mt-2.5 text-[10px] text-[var(--label-3)] leading-relaxed">
        برآورد صدک بر پایهٔ نسبت ۱RM به وزن بدن و تعدیل سنی محاسبه می‌شود (نه رتبهٔ رسمی مسابقه).
      </p>
    </section>
  )
}
