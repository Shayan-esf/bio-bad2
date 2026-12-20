import { useMemo, useState, useEffect } from 'react'
import { useStore } from '@store/core/useStore.js'
import { t, useLang, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum, todayISO } from '@shared/lib/i18n/format.js'
import { scoreTime } from '@domains/health/lib/readiness/readiness-pillars.js'
import { muscleRecoveryForecast, LOW_FATIGUE_THRESHOLD } from '@domains/workout/lib/progression/recovery.js'
import { bodyweightKgOf } from '@domains/workout/lib/progression/structuralBalance.js'
import { readinessOf, withReadinessLogged } from '@domains/health/lib/readiness/readiness-model.js'
import { groupMuscleFatigue, MUSCLE_GROUPS } from '@domains/today/lib/readiness/muscle-groups.js'
import BodyMap from '@shared/ui/charts/BodyMap.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function MuscleRecoveryHeatmapCard({ targetIso = todayISO() } = {}) {
  useLang()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)

  const [selectedMuscle, setSelectedMuscle] = useState(null)
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const refresh = () => setNow(Date.now())
    const timer = setInterval(refresh, 60_000)
    document.addEventListener('visibilitychange', refresh)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', refresh) }
  }, [])
  const currentIso = targetIso

  // 1. Calculate raw physiological fatigue from past workouts
  const forecast = useMemo(() => muscleRecoveryForecast(S?.workouts || [], scoreTime(currentIso, now), {
    unit: S?.unit, bodyweightKg: bodyweightKgOf(S || {}),
  }), [S?.workouts, S?.unit, S?.bodyweight, now, currentIso])
  const rawFatigue = Object.fromEntries(forecast.map(m => [m.slug, m.fatigue]))

  const readiness = readinessOf(S, currentIso)
  const grouped = useMemo(() => groupMuscleFatigue(rawFatigue), [rawFatigue])

  // Determine if there is active fatigue in the system
  const isWithoutData = !forecast.some(m => m.hasStimulus)

  // Color bands for fatigue values
  const getStatusBadge = score => {
    if (score > 0.5) {
      return {
        text: t("Fatigued"),
        tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/25',
      }
    }
    if (score >= LOW_FATIGUE_THRESHOLD) {
      return {
        text: t("Recovering"),
        tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/25',
      }
    }
    return {
      text: t("Low fatigue"),
      tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
    }
  }

  // Quick soreness logger for user
  const handleToggleSoreness = level => {
    update(s => withReadinessLogged(s, currentIso, { soreness: level }))
  }

  return (
    <section
      className="card p-4 sm:p-5 mb-4 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 shadow-xs text-start select-none transition-all"
      style={{ direction: isFa ? 'rtl' : 'ltr' }}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <CardIcon name="dumbbell" tone="amber" size="sm" />
          <div>
            <h3 className="m-0 text-[13.5px] font-black text-[var(--label)] leading-tight">
              {t('Muscle Fatigue & Soreness Heatmap')}
            </h3>
            <span className="text-[11px] text-[var(--label-2)] block mt-0.5 font-medium">
              {t("Estimated fatigue from recorded training")}
            </span>
          </div>
        </div>

        <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-[var(--surface)] text-[var(--label-2)] border border-black/5 dark:border-white/5">
          {isWithoutData ? (t("Insufficient data")) : t('Active Strain Tracking')}
        </span>
      </div>

      {/* Without Data vs With Data State Banner */}
      {isWithoutData ? (
        <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 mb-3 flex items-center gap-2.5">
          <Icon name="info" size={16} className="text-[var(--label-2)] shrink-0" />
          <p className="text-[11.5px] text-[var(--label-2)] m-0 leading-relaxed font-medium">
            {t("No assessable training recorded; muscle status is unknown.")}
          </p>
        </div>
      ) : (
        <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 mb-3 flex items-center justify-between text-xs font-bold text-[var(--label-2)]">
          <span>{t("Fatigue decay from recent workouts:")}</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-black">
            {t("Muscle-specific model")}
          </span>
        </div>
      )}

      {/* 2D / 3D Anatomical Body Map Visualization */}
      {!isWithoutData && <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 my-3 flex flex-col items-center justify-center">
        <BodyMap
          load={rawFatigue}
          selected={selectedMuscle}
          onMuscle={slug => setSelectedMuscle(prev => (prev === slug ? null : slug))}
          className="max-h-48 my-1"
        />
        <span className="text-[10px] text-[var(--label-3)] font-medium mt-1">
          {t("Tap any muscle group to inspect local strain")}
        </span>
      </div>}

      {/* Muscle Groups Breakdown Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 my-2">
        {grouped.map(group => {
          const groupForecast = forecast.filter(m => m.hasStimulus && MUSCLE_GROUPS.find(g => g.id === group.id)?.slugs.includes(m.slug))
          const groupHasData = groupForecast.length > 0
          const hours = Math.max(0, ...groupForecast.map(m => m.hoursRemaining))
          const range = fmtNum(Math.floor(hours / 6) * 6) + '–' + fmtNum(Math.ceil(hours / 6) * 6)
          const badge = !groupHasData ? { text: t("Unknown"), tone: 'text-[var(--label-2)] bg-[var(--surface-2)]' } : getStatusBadge(group.score)
          const fatiguePercent = Math.max(0, Math.min(100, Math.round(group.score * 100)))

          return (
            <div
              key={group.id}
              className="p-2.5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11.5px] font-black text-[var(--label)]">
                  {isFa ? group.labelFa : t(group.label)}
                </span>
                <span className={`text-[9.5px] font-black px-1.5 py-0.2 rounded-md border ${badge.tone}`}>
                  {badge.text}
                </span>
              </div>

              <div className="flex items-baseline justify-between mt-1 text-[11px]">
                <span className="text-[var(--label-3)] font-medium">{t("Estimated fatigue index:")}</span>
                <span className="font-extrabold text-[var(--label)] tabular-nums">
                  {!groupHasData ? '—' : isFa ? toPersianDigits(fatiguePercent) + ' / ۱۰۰' : fmtNum(fatiguePercent) + ' / 100'}
                </span>
              </div>
              {groupHasData && hours > 0 && <div className="text-[10.5px] text-[var(--label-2)] mt-1.5">
                {isFa ? 'حدود ' + range + ' ساعت' : 'Approx. ' + range + ' h'}
              </div>}
            </div>
          )
        })}
      </div>

      {/* Subjective Soreness Tagging Bar */}
      <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-[var(--label-2)]">
            {t("Self-reported muscle soreness (DOMS):")}
          </span>
          <span className="text-[10.5px] font-black text-amber-600 dark:text-amber-400">
            {readiness.soreness === 'severe'
              ? (t("Severe"))
              : readiness.soreness === 'moderate'
              ? (t("Moderate"))
              : readiness.soreness === 'mild'
              ? (t("Mild"))
              : (t("None"))}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {[
            { id: 'none', labelFa: 'هیچ', enLabel: 'None' },
            { id: 'mild', labelFa: 'خفیف', enLabel: 'Mild' },
            { id: 'moderate', labelFa: 'متوسط', enLabel: 'Moderate' },
            { id: 'severe', labelFa: 'شدید', enLabel: 'Severe' },
          ].map(lvl => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => handleToggleSoreness(lvl.id)}
              className={`py-1.5 rounded-xl text-[11px] font-black border transition-all cursor-pointer ${
                readiness.soreness === lvl.id
                  ? 'bg-amber-500/15 border-amber-500 text-amber-700 dark:text-amber-300 shadow-2xs'
                  : 'bg-[var(--surface)] border-black/5 dark:border-white/5 text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {isFa ? lvl.labelFa : t(lvl.enLabel)}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
