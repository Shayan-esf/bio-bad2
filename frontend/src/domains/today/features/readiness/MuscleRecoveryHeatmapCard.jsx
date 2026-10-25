import { useMemo, useState } from 'react'
import { useStore } from '../../../../store/core/useStore.js'
import { t, useLang, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum, todayISO } from '../../../../lib/i18n/format.js'
import { fatigueOf } from '../../../../lib/progression/recovery.js'
import { musclesOf } from '../../../../lib/exercise/muscles.js'
import { EXIDX } from '../../../../lib/exercise/exercises.js'
import { readinessOf, withReadinessLogged } from '../../../../lib/readiness/readiness-model.js'
import BodyMap from '../../../../components/charts/BodyMap.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

/**
 * Major anatomical muscle groupings and their constituent slugs.
 */
export const MUSCLE_GROUPS = [
  { id: 'chest', label: 'Chest', labelFa: 'عضلات سینه', slugs: ['chest'] },
  { id: 'back', label: 'Back', labelFa: 'پشت و زیربغل', slugs: ['upper-back', 'lower-back', 'trapezius'] },
  { id: 'shoulders', label: 'Shoulders', labelFa: 'سرشانه و دلتوئید', slugs: ['deltoids'] },
  { id: 'arms', label: 'Arms', labelFa: 'بازو (جلو/پشت بازو)', slugs: ['biceps', 'triceps', 'forearm'] },
  { id: 'legs', label: 'Legs', labelFa: 'عضلات پا و باسن', slugs: ['quadriceps', 'hamstring', 'gluteal', 'calves', 'adductors'] },
  { id: 'core', label: 'Core', labelFa: 'شکم و عضلات مرکزی', slugs: ['abs', 'obliques'] },
]

/**
 * Aggregates per-muscle fatigue into major muscle groups.
 */
export function groupMuscleFatigue(fatigueMap = {}) {
  return MUSCLE_GROUPS.map(group => {
    let maxScore = 0
    for (const slug of group.slugs) {
      const val = Number(fatigueMap[slug]) || 0
      if (val > maxScore) maxScore = val
    }
    return {
      id: group.id,
      label: group.label,
      labelFa: group.labelFa,
      score: Number(maxScore.toFixed(2)),
    }
  })
}

/**
 * Detect clashes between routine exercises and currently fatigued muscles.
 */
export function detectRoutineMuscleClashes(routine, fatigueMap = {}) {
  if (!routine || !Array.isArray(routine.ex)) return []
  const clashes = new Set()

  for (const item of routine.ex) {
    const ex = EXIDX[item?.id] || (item?.id ? { id: item.id, n: item.name || item.id } : null)
    if (!ex) continue
    const targets = musclesOf(ex) || {}
    for (const [slug, weight] of Object.entries(targets)) {
      if (weight >= 0.6 && (fatigueMap[slug] || 0) > 0.5) {
        clashes.add(slug)
      }
    }
  }

  return Array.from(clashes)
}

export default function MuscleRecoveryHeatmapCard() {
  useLang()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)

  const [selectedMuscle, setSelectedMuscle] = useState(null)
  const now = Date.now()
  const currentIso = todayISO()

  // 1. Calculate raw physiological fatigue from past workouts
  const rawFatigue = useMemo(() => {
    try {
      return fatigueOf(S?.workouts || [], now) || {}
    } catch {
      return {}
    }
  }, [S?.workouts, now])

  const readiness = readinessOf(S, currentIso)
  const grouped = useMemo(() => groupMuscleFatigue(rawFatigue), [rawFatigue])

  // Determine if there is active fatigue in the system
  const hasWorkoutFatigue = Object.values(rawFatigue).some(v => v > 0.15)
  const isWithoutData = !hasWorkoutFatigue && !readiness.recorded

  // Color bands for fatigue values
  const getStatusBadge = score => {
    if (score > 0.5) {
      return {
        text: isFa ? 'خستگی بالا' : t('Fatigued'),
        tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/25',
      }
    }
    if (score >= 0.25) {
      return {
        text: isFa ? 'در حال ترمیم' : t('Recovering'),
        tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/25',
      }
    }
    return {
      text: isFa ? 'کاملاً آماده' : t('Fresh'),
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
              {t('Anatomical stimulus decay and local DOMS')}
            </span>
          </div>
        </div>

        <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-[var(--surface)] text-[var(--label-2)] border border-black/5 dark:border-white/5">
          {isWithoutData ? t('Baseline • Fresh') : t('Active Strain Tracking')}
        </span>
      </div>

      {/* Without Data vs With Data State Banner */}
      {isWithoutData ? (
        <div className="p-3 rounded-2xl bg-emerald-500/[0.08] border border-emerald-500/20 mb-3 flex items-center gap-2.5">
          <Icon name="check" size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
          <p className="text-[11.5px] text-[var(--label-2)] m-0 leading-relaxed font-medium">
            {isFa
              ? 'هیچ خستگی انباشته‌ای در عضلات ثبت نشده است؛ تمام گروه‌های عضلانی در وضعیت شاداب (۱۰۰٪ توان) قرار دارند.'
              : t('No residual muscular fatigue logged. All muscle groups are primed and at 100% capacity.')}
          </p>
        </div>
      ) : (
        <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 mb-3 flex items-center justify-between text-xs font-bold text-[var(--label-2)]">
          <span>{isFa ? 'شدت خستگی بر اساس آخرین تمرینات:' : t('Fatigue decay from recent workouts:')}</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-black">
            {isFa ? 'نیمه‌عمر ۲۴ تا ۴۸ ساعته' : t('24h - 48h half-life')}
          </span>
        </div>
      )}

      {/* 2D / 3D Anatomical Body Map Visualization */}
      <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 my-3 flex flex-col items-center justify-center">
        <BodyMap
          load={rawFatigue}
          selected={selectedMuscle}
          onMuscle={slug => setSelectedMuscle(prev => (prev === slug ? null : slug))}
          className="max-h-48 my-1"
        />
        <span className="text-[10px] text-[var(--label-3)] font-medium mt-1">
          {isFa ? 'برای مشاهده وضعیت هر عضله، روی آن ضربه بزنید' : t('Tap any muscle group to inspect local strain')}
        </span>
      </div>

      {/* Muscle Groups Breakdown Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 my-2">
        {grouped.map(group => {
          const badge = getStatusBadge(group.score)
          const capacityPercent = Math.max(0, Math.min(100, Math.round((1 - group.score) * 100)))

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
                <span className="text-[var(--label-3)] font-medium">{t('Capacity:')}</span>
                <span className="font-extrabold text-[var(--label)] tabular-nums">
                  {isFa ? `${toPersianDigits(capacityPercent)}٪` : `${fmtNum(capacityPercent)}%`}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Subjective Soreness Tagging Bar */}
      <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'احساس کوفتگی عضلانی (DOMS) امروز:' : t('Self-reported muscle soreness (DOMS):')}
          </span>
          <span className="text-[10.5px] font-black text-amber-600 dark:text-amber-400">
            {readiness.soreness === 'severe'
              ? (isFa ? 'شدید' : t('Severe'))
              : readiness.soreness === 'moderate'
              ? (isFa ? 'متوسط' : t('Moderate'))
              : readiness.soreness === 'mild'
              ? (isFa ? 'خفیف' : t('Mild'))
              : (isFa ? 'بدون کوفتگی' : t('None'))}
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
