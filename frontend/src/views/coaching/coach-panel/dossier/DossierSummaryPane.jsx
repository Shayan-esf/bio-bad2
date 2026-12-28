import { motion, useReducedMotion } from 'framer-motion'
import { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import CoachSessionQuotaBanner from '@domains/coaching/components/CoachSessionQuotaBanner.jsx'
import { sessionsRemaining } from '@domains/coaching/lib/trainer/coach-overview.js'
import { estimateRoutineBurn, estimateWorkoutBurnLocal } from '@domains/workout/lib/mets-burn.js'
import { useUI } from '@store/ui/useUI.js'
import DossierAllSectionsSheet from './DossierAllSectionsSheet.jsx'

const fa = value => toPersianDigits(value)
const EASE = [0.22, 1, 0.36, 1]
const SPRING = { type: 'spring', stiffness: 420, damping: 30 }

const SHORTCUTS = [
  { id: 'workout_builder', label: 'برنامه تمرینی', icon: 'dumbbell' },
  { id: 'weekly_checkins', label: 'چک‌این هفتگی', icon: 'clipboard' },
  { id: 'nutrition_rx', label: 'رژیم و مکمل', icon: 'apple' },
]

function lastValue(log, keys) {
  if (!log) return null
  for (const key of keys) {
    const value = log[key]
    if (typeof value === 'number' && Number.isFinite(value)) return value
  }
  return null
}

function SummaryRow({ label, children }) {
  return (
    <div className="flex min-h-11 items-baseline justify-between gap-3 rounded-xl bg-[var(--surface-2)]/60 px-2.5 py-2">
      <dt className="shrink-0 text-[11px] font-extrabold text-[var(--label-3)]">{label}</dt>
      <dd className="m-0 min-w-0 text-end text-[12px] font-bold leading-6 text-[var(--label)]">
        {children}
      </dd>
    </div>
  )
}

function SummaryGroup({ title, children, ...motionProps }) {
  return (
    <motion.section
      {...motionProps}
      className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3"
    >
      <h3 className="m-0 mb-2 flex items-center gap-1.5 text-[11px] font-black text-[var(--label-2)]">
        <span className="h-3 w-[3px] rounded-full bg-[var(--amber)]" aria-hidden="true" />
        {title}
      </h3>
      <dl className="m-0 flex flex-col gap-1.5">{children}</dl>
    </motion.section>
  )
}

export default function DossierSummaryPane({
  selectedTrainee,
  bodyweightLogs = [],
  measurementsLogs = [],
  setDossierSubTab,
}) {
  const openSheet = useUI(s => s.openSheet)
  const reduce = useReducedMotion()
  if (!selectedTrainee) return null

  const trainee = selectedTrainee
  const lastWeighIn = bodyweightLogs[0]
  const lastMeasurement = measurementsLogs[0]
  const weight = lastValue(lastWeighIn, ['w', 'weight', 'weightKg'])
  const chest = lastValue(lastMeasurement, ['chest'])
  const waist = lastValue(lastMeasurement, ['waist'])
  const gapDays = Number(trainee.daysSinceLastSession) || 0
  const billing = trainee.billing || {}
  const notes = trainee.notes || {}
  const medical = [notes.injuries, notes.prohibitedExercises].filter(Boolean).join(' — ')

  // Coach-facing weekly METs energy expenditure & diet-load alignment
  const energySummary = useMemo(() => {
    const profile = {
      weightKg: weight ?? trainee.weightKg ?? trainee.weight ?? null,
      heightCm: trainee.heightCm ?? trainee.height ?? null,
      age: trainee.age ?? null,
      sex: trainee.gender ?? trainee.sex ?? null,
    }
    const logged = Array.isArray(trainee.workouts)
      ? trainee.workouts
      : Array.isArray(trainee.recentWorkouts)
        ? trainee.recentWorkouts
        : []

    let source = null
    let weeklyGrossKcal = 0
    let weeklyNetActiveKcal = 0
    let totalMin = 0
    let weightedMet = 0
    let sessions = 0

    if (logged.length > 0) {
      const cutoff = Date.now() - 7 * 86400000
      const recent = logged.filter(w => {
        const ts = Number(w?.end || w?.start) || (w?.d ? Date.parse(`${String(w.d).slice(0, 10)}T12:00:00Z`) : 0)
        return !ts || ts >= cutoff
      })
      const list = recent.length > 0 ? recent : logged.slice(-4)
      for (const w of list) {
        const burn = estimateWorkoutBurnLocal(w, profile)
        if (!burn) continue
        weeklyGrossKcal += burn.grossKcal
        weeklyNetActiveKcal += burn.netActiveKcal
        totalMin += burn.durationMin
        weightedMet += burn.effectiveAvgMet * burn.durationMin
        sessions += 1
      }
      if (sessions > 0) source = 'logged'
    }

    if (!source) {
      const planDays = Array.isArray(trainee.planDays)
        ? trainee.planDays
        : Array.isArray(trainee.routines)
          ? trainee.routines
          : []
      for (const day of planDays) {
        const ex = day?.exercises || day?.ex || []
        if (!ex.length) continue
        const burn = estimateRoutineBurn({ ...day, ex }, { calories: { profile } })
        if (!burn) continue
        weeklyGrossKcal += burn.grossKcal
        weeklyNetActiveKcal += burn.netActiveKcal
        totalMin += burn.durationMin
        weightedMet += burn.effectiveAvgMet * burn.durationMin
        sessions += 1
      }
      if (sessions > 0) source = 'planned'
    }

    if (!source) return null

    const avgMet = totalMin > 0 ? Number((weightedMet / totalMin).toFixed(2)) : 0
    const dailyActiveAvg = Math.round(weeklyNetActiveKcal / 7)
    const dietTargetKcal = Number(
      trainee.nutrition?.targetCalories ??
      trainee.dietPlan?.targetKcal ??
      trainee.targetCalories ??
      0
    ) || null

    return {
      source,
      sessions,
      weeklyGrossKcal: Math.round(weeklyGrossKcal),
      weeklyNetActiveKcal: Math.round(weeklyNetActiveKcal),
      dailyActiveAvg,
      avgMet,
      dietTargetKcal,
    }
  }, [trainee, weight])

  const fade = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.26, delay: reduce ? 0 : delay, ease: EASE },
  })

  const openAllSections = () =>
    openSheet(
      close => (
        <DossierAllSectionsSheet
          activeSub="summary"
          onSelect={setDossierSubTab}
          close={close}
        />
      ),
      { kind: 'sheet' }
    )

  return (
    <div className="flex flex-col gap-3">
      {medical && (
        <motion.div
          {...fade(0)}
          role="note"
          className="flex items-start gap-2.5 rounded-2xl border border-[var(--amber)]/30 bg-[var(--amber)]/8 p-3"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[var(--amber)]/15 text-[var(--amber)]">
            <Icon name="warning" size={15} />
          </span>
          <div className="min-w-0">
            <span className="block text-[10.5px] font-black text-[var(--amber)]">هشدار پزشکی</span>
            <div className="mt-0.5 break-words text-[11.5px] font-semibold leading-6 text-[var(--label-2)]">
              {medical}
            </div>
          </div>
        </motion.div>
      )}

      <motion.div {...fade(0.04)}>
        <CoachSessionQuotaBanner selectedTrainee={trainee} />
      </motion.div>

      <SummaryGroup {...fade(0.08)} title="بدن">
        <SummaryRow label="آخرین توزین">
          {weight !== null ? `${fa(weight)} کیلوگرم` : 'ثبتی ندارد'}
          {lastWeighIn?.d && (
            <span className="block text-[10.5px] font-semibold text-[var(--label-3)]">
              {lastWeighIn.d}
            </span>
          )}
        </SummaryRow>

        <SummaryRow label="آخرین اندازه‌ها">
          {chest !== null || waist !== null
            ? `سینه ${chest !== null ? fa(chest) : '–'} · کمر ${waist !== null ? fa(waist) : '–'} سانتی‌متر`
            : 'ثبتی ندارد'}
        </SummaryRow>
      </SummaryGroup>

      <SummaryGroup {...fade(0.12)} title="تمرین">
        <SummaryRow label="فاصله از آخرین تمرین">{fa(gapDays)} روز</SummaryRow>

        <SummaryRow label="جلسات باقی‌مانده">{fa(sessionsRemaining(trainee))} جلسه</SummaryRow>

        <SummaryRow label="هدف و اسپلیت">
          {trainee.goal || 'هدفی ثبت نشده'}
          {trainee.split && (
            <span className="block text-[10.5px] font-semibold text-[var(--label-3)]">
              {trainee.split}
            </span>
          )}
        </SummaryRow>
      </SummaryGroup>

      {energySummary && (
        <SummaryGroup
          {...fade(0.14)}
          title={energySummary.source === 'logged' ? 'انرژی و شدت تمرین (۷ روز اخیر · METs)' : 'بار متابولیک برنامه هفتگی (METs)'}
        >
          <SummaryRow label="مصرف انرژی هفتگی">
            <span>{fa(fmtNum(energySummary.weeklyNetActiveKcal))} کیلوکالری خالص</span>
            <span className="block text-[10.5px] font-semibold text-[var(--label-3)]">
              کل: {fa(fmtNum(energySummary.weeklyGrossKcal))} کیلوکالری در {fa(energySummary.sessions)} جلسه
            </span>
          </SummaryRow>

          <SummaryRow label="میانگین شدت (MET)">
            <span dir="ltr">{fa(energySummary.avgMet)} MET</span>
            <span className="block text-[10.5px] font-semibold text-[var(--label-3)]">
              میانگین روزانه: +{fa(fmtNum(energySummary.dailyActiveAvg))} کالری فعال
            </span>
          </SummaryRow>

          {energySummary.dietTargetKcal && (
            <SummaryRow label="هم‌خوانی با رژیم">
              <span>رژیم {fa(fmtNum(energySummary.dietTargetKcal))} کیلوکالری</span>
              <span className="block text-[10.5px] font-semibold text-[var(--label-3)]">
                خالص دریافتی پس از تمرین: ~{fa(fmtNum(Math.max(0, energySummary.dietTargetKcal - energySummary.dailyActiveAvg)))} کیلوکالری/روز
              </span>
            </SummaryRow>
          )}
        </SummaryGroup>
      )}

      <SummaryGroup {...fade(0.16)} title="دوره و مالی">
        <SummaryRow label="وضعیت دوره">
          {billing.subscriptionStatus === 'active'
            ? `${fa(billing.daysRemaining || 0)} روز تا ${billing.cycleEndDate || '–'}`
            : 'نیازمند تمدید'}
          <button
            type="button"
            onClick={() => setDossierSubTab('billing_hub')}
            className="dossier-link mt-1 block min-h-11 rounded-lg px-2 text-[11px] font-extrabold"
          >
            شهریه و مالی
          </button>
        </SummaryRow>
      </SummaryGroup>

      {(trainee.solar || trainee.solarProgram) && (
        <SummaryGroup {...fade(0.18)} title="سولار و لوسیون">
          <SummaryRow label="وضعیت جلسات">
            {fa(trainee.solar?.visits?.length || 0)} جلسه انجام‌شده
          </SummaryRow>
          {trainee.solar?.visits?.slice(-1)[0]?.d && (
            <SummaryRow label="آخرین جلسه سولار">
              {trainee.solar.visits.slice(-1)[0].d}
            </SummaryRow>
          )}
        </SummaryGroup>
      )}

      <motion.div {...fade(0.2)} className="dossier-rail" aria-label="میان‌برهای پرونده">
        {SHORTCUTS.map(shortcut => (
          <motion.button
            key={shortcut.id}
            type="button"
            onClick={() => setDossierSubTab(shortcut.id)}
            whileTap={reduce ? undefined : { scale: 0.95 }}
            whileHover={reduce ? undefined : { scale: 1.02 }}
            transition={SPRING}
            className="dossier-chip min-h-11 rounded-xl px-3 text-[12px] font-bold active:bg-[var(--surface-3)]"
          >
            <Icon name={shortcut.icon} size={14} className="text-[var(--label-3)]" />
            <span>{shortcut.label}</span>
          </motion.button>
        ))}

        <motion.button
          type="button"
          onClick={openAllSections}
          aria-haspopup="dialog"
          whileTap={reduce ? undefined : { scale: 0.95 }}
          transition={SPRING}
          className="dossier-chip min-h-11 rounded-xl border-dashed px-3 text-[12px] font-bold active:bg-[var(--surface-3)]"
        >
          <Icon name="list" size={14} className="text-[var(--label-3)]" />
          <span>همه بخش‌ها</span>
        </motion.button>
      </motion.div>
    </div>
  )
}

