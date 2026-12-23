import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { loadOf, rankOf, MUSCLE_NAME, musclesOf } from '../../../exercises/lib/muscles.js'
import { EXIDX } from '../../../exercises/lib/exercises.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import BodyMap, { BodyMapLegend } from '@shared/ui/charts/BodyMap.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import DossierChipRail from '@domains/coaching/components/ui/DossierChipRail.jsx'
import MetricTile from '@domains/coaching/components/ui/MetricTile.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import { MuscleDrilldownPanel, MuscleVolumeCards } from './MuscleAnalyticsSubcomponents.jsx'
import { SPLIT_DEFS, getRpTier, computeSplitStats, computeFatigueIndex } from './muscle-analytics-model.js'
import { TraineeBioPadStrip } from './MuscleAnalyticsSections.jsx'

export { getRpTier }

const EASE = [0.22, 1, 0.36, 1]
const compactBtn =
  'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-[12px] font-extrabold transition-colors active:scale-[0.98]'

export default function TraineeMuscleAnalyticsSection({
  selectedTrainee,
  activeDayIdx = 0,
  body = 'male',
  compact = false,
}) {
  const reduce = useReducedMotion()
  const [viewScope, setViewScope] = useState('weekly') // 'weekly' | 'day'
  const [selectedMuscle, setSelectedMuscle] = useState(null)
  const [showAllMuscles, setShowAllMuscles] = useState(false)
  const [tierFilter, setTierFilter] = useState('all') // 'all' | 'mav' | 'mev' | 'mv' | 'mrv'

  const workoutDays = selectedTrainee?.workoutDays || []
  const currentDay = workoutDays[activeDayIdx] || workoutDays[0]

  // 1. Calculate Load of Entire Weekly Program
  const weeklyLoad = useMemo(() => {
    const items = workoutDays.flatMap(day =>
      (day.exercises || []).map(ex => ({
        id: ex.id,
        sets: Number(ex.sets) || 3,
      }))
    )
    return loadOf(items)
  }, [workoutDays])

  // 2. Calculate Load of Single Active Day
  const dayLoad = useMemo(() => {
    if (!currentDay) return {}
    const items = (currentDay.exercises || []).map(ex => ({
      id: ex.id,
      sets: Number(ex.sets) || 3,
    }))
    return loadOf(items)
  }, [currentDay])

  const activeLoad = viewScope === 'weekly' ? weeklyLoad : dayLoad
  const rankedMuscles = useMemo(() => rankOf(activeLoad).worked, [activeLoad])
  const totalSets = useMemo(
    () => Math.round(Object.values(activeLoad).reduce((acc, v) => acc + v, 0) * 10) / 10,
    [activeLoad]
  )

  // 3. Movement Split Stats (Push / Pull / Legs / Core)
  const splitStats = useMemo(() => computeSplitStats(activeLoad), [activeLoad])

  // 4. Structural Balance Ratios (Push:Pull & Quad:Hamstring)
  const pushPullRatio = useMemo(() => {
    const push = splitStats.push.sets
    const pull = splitStats.pull.sets
    if (pull === 0) return '–'
    return (push / pull).toFixed(2)
  }, [splitStats])

  const quadHamstringRatio = useMemo(() => {
    const quad = Math.round((activeLoad['quadriceps'] || 0) * 10) / 10
    const ham = Math.round((activeLoad['hamstring'] || 0) * 10) / 10
    if (ham === 0) return quad > 0 ? '–' : '۱.۰۰'
    return (quad / ham).toFixed(2)
  }, [activeLoad])

  const isPushPullBalanced = Number(pushPullRatio) >= 0.85 && Number(pushPullRatio) <= 1.15
  const isQuadHamBalanced = Number(quadHamstringRatio) >= 1.2 && Number(quadHamstringRatio) <= 1.7

  // 5. Systemic Fatigue & Recovery Capacity Index
  const fatigueIndex = useMemo(() => computeFatigueIndex(totalSets), [totalSets])

  // 6. RP Hypertrophy Tiers Count Breakdown
  const rpTiersBreakdown = useMemo(() => {
    const counts = { mav: 0, mev: 0, mv: 0, mrv: 0, under: 0 }
    rankedMuscles.forEach(m => {
      const sets = activeLoad[m] || 0
      const tier = getRpTier(sets)
      counts[tier.id] = (counts[tier.id] || 0) + 1
    })
    return counts
  }, [rankedMuscles, activeLoad])

  // 7. Find which exercises in the plan target the currently selected muscle
  const exercisesForSelectedMuscle = useMemo(() => {
    if (!selectedMuscle) return []
    const results = []
    const scopeDays = viewScope === 'weekly' ? workoutDays : [currentDay].filter(Boolean)

    scopeDays.forEach((day, dIdx) => {
      (day.exercises || []).forEach(ex => {
        const catEx = EXIDX[ex.id] || ex
        const mWeights = musclesOf(catEx)
        if (mWeights[selectedMuscle]) {
          results.push({
            dayTitle: day.title,
            dayIndex: dIdx + 1,
            name: ex.name,
            sets: ex.sets,
            reps: ex.reps,
            weightContribution: Math.round(mWeights[selectedMuscle] * 100),
            effectiveSets: Math.round(mWeights[selectedMuscle] * (Number(ex.sets) || 3) * 10) / 10,
          })
        }
      })
    })
    return results
  }, [selectedMuscle, viewScope, workoutDays, currentDay])

  const filteredMuscles = useMemo(() => {
    if (tierFilter === 'all') return rankedMuscles
    return rankedMuscles.filter(m => getRpTier(activeLoad[m] || 0).id === tierFilter)
  }, [rankedMuscles, tierFilter, activeLoad])

  const displayedMuscles = showAllMuscles ? filteredMuscles : filteredMuscles.slice(0, 8)
  const maxMuscleSets = rankedMuscles.length > 0 ? (activeLoad[rankedMuscles[0]] || 1) : 1

  const biopad = selectedTrainee?.biopadSync
  const notes = selectedTrainee?.notes
  const hasInjuriesOrWarnings = Boolean(notes?.injuries || notes?.prohibitedExercises)

  return (
    <div className="dossier-section-wrap font-sans text-start">
      <TraineeBioPadStrip
        selectedTrainee={selectedTrainee}
        biopad={biopad}
        notes={notes}
        hasInjuriesOrWarnings={hasInjuriesOrWarnings}
        reduce={reduce}
        ease={EASE}
      />

      {/* 1. Header Card with Scope Filter */}
      <DossierCard
        icon="gauge"
        title="آنالیز علمی هایپرتروفی (RP Tiers) و بالانس بیومکانیک"
        subtitle={<>تطبیق با متدولوژی Renaissance Periodization، شاخص ریکاوری CNS و تقارن مفاصل «{selectedTrainee?.name}»</>}
        delay={0.04}
      >
        {/* Scope Toggle: Weekly vs Day */}
        <DossierChipRail ariaLabel="دامنه محاسبه حجم">
          <button
            type="button"
            onClick={() => { setViewScope('weekly'); setSelectedMuscle(null) }}
            aria-pressed={viewScope === 'weekly'}
            className={`dossier-chip ${viewScope === 'weekly' ? 'is-active' : ''}`}
          >
            کل برنامه هفتگی ({toPersianDigits(workoutDays.length)} جلسه)
          </button>
          <button
            type="button"
            onClick={() => { setViewScope('day'); setSelectedMuscle(null) }}
            aria-pressed={viewScope === 'day'}
            className={`dossier-chip ${viewScope === 'day' ? 'is-active' : ''}`}
          >
            جلسه انتخابی ({currentDay ? currentDay.title.split(':')[0] : 'جلسه'})
          </button>
        </DossierChipRail>

        {/* 4 Core Scientific Metric Cards */}
        <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-4">
          {/* Metric 1: Total Sets */}
          <MetricTile
            label="کل ست‌های برنامه"
            value={toPersianDigits(totalSets)}
            unit="ست"
            hint={`در ${toPersianDigits(rankedMuscles.length)} گروه عضلانی`}
          />

          {/* Metric 2: Push:Pull Balance */}
          <MetricTile
            label="تقارن فشاری:کششی (Push:Pull)"
            value={pushPullRatio === '–' ? '–' : `${toPersianDigits(pushPullRatio)} : ۱`}
            attention={!isPushPullBalanced}
            hint={isPushPullBalanced ? 'بالانس شانه ایده‌آل' : 'نیازمند تعادل پشت/سینه'}
          />

          {/* Metric 3: Quad:Hamstring Balance */}
          <MetricTile
            label="نسبت چهارسر:همسترینگ"
            value={quadHamstringRatio === '–' ? '–' : `${toPersianDigits(quadHamstringRatio)} : ۱`}
            attention={!isQuadHamBalanced}
            hint={isQuadHamBalanced ? 'ایمنی رباط ACL زانو' : 'عدم تعادل کشش زانو'}
          />

          {/* Metric 4: Systemic Fatigue Index */}
          <MetricTile
            label="ظرفیت ریکاوری CNS"
            value={`${toPersianDigits(fatigueIndex.score)}٪`}
            tone={
              fatigueIndex.status === 'optimal'
                ? 'ok'
                : fatigueIndex.status === 'strained'
                ? 'amber'
                : fatigueIndex.status === 'overtrained'
                ? 'danger'
                : undefined
            }
            hint={fatigueIndex.label}
          />
        </div>
      </DossierCard>

      {/* Renaissance Periodization (RP) Tiers */}
      <DossierCard
        icon="chart"
        title="توزیع عضلات در لایه‌های هایپرتروفی مایک اسراتل (RP Hypertrophy Tiers):"
        delay={0.08}
      >
        <DossierChipRail ariaLabel="فیلتر لایه‌های هایپرتروفی">
          <button
            type="button"
            onClick={() => setTierFilter('all')}
            aria-pressed={tierFilter === 'all'}
            className={`dossier-chip ${tierFilter === 'all' ? 'is-active' : ''}`}
          >
            همه ({toPersianDigits(rankedMuscles.length)})
          </button>
          <button
            type="button"
            onClick={() => setTierFilter('mav')}
            aria-pressed={tierFilter === 'mav'}
            className={`dossier-chip ${tierFilter === 'mav' ? 'is-active' : ''}`}
          >
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: '#f59e0b' }} />
            MAV طلایی ({toPersianDigits(rpTiersBreakdown.mav)})
          </button>
          <button
            type="button"
            onClick={() => setTierFilter('mev')}
            aria-pressed={tierFilter === 'mev'}
            className={`dossier-chip ${tierFilter === 'mev' ? 'is-active' : ''}`}
          >
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: '#10b981' }} />
            MEV مؤثر ({toPersianDigits(rpTiersBreakdown.mev)})
          </button>
          <button
            type="button"
            onClick={() => setTierFilter('mrv')}
            aria-pressed={tierFilter === 'mrv'}
            className={`dossier-chip ${tierFilter === 'mrv' ? 'is-active' : ''}`}
          >
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: '#f43f5e' }} />
            هشدار MRV ({toPersianDigits(rpTiersBreakdown.mrv)})
          </button>
        </DossierChipRail>

        <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-4">
          <MetricTile
            label="MV (حجم نگهداری)"
            value={toPersianDigits(rpTiersBreakdown.mv)}
            unit="عضله"
            hint="۴ تا ۷ ست هفتگی"
            tone="accent"
          />
          <MetricTile
            label="MEV (حداقل رشد)"
            value={toPersianDigits(rpTiersBreakdown.mev)}
            unit="عضله"
            hint="۸ تا ۱۱ ست هفتگی"
            tone="ok"
          />
          <MetricTile
            label="MAV (پنجره طلایی رشد)"
            value={toPersianDigits(rpTiersBreakdown.mav)}
            unit="عضله"
            hint="۱۲ تا ۱۸ ست (سازگاری حداکثر)"
            tone="amber"
          />
          <MetricTile
            label="MRV (سقف ریکاوری)"
            value={toPersianDigits(rpTiersBreakdown.mrv)}
            unit="عضله"
            hint="۱۹+ ست (آستانه بیش‌تمرینی)"
            tone="danger"
          />
        </div>
      </DossierCard>

      {/* 2. Visual Movement Split Distribution Spectrum */}
      <DossierCard
        icon="chart"
        title="توزیع حجم اسپلیت‌های حرکتی (Movement Split Distribution)"
        delay={0.12}
        status={<StatusPill>{toPersianDigits(totalSets)} ست کل</StatusPill>}
      >
        {/* Multi-color Spectrum Bar */}
        <div className="w-full h-3.5 rounded-full bg-[var(--surface-3)] overflow-hidden flex gap-0.5 p-0.5 border border-[var(--sep)]">
          {Object.keys(SPLIT_DEFS).map(key => {
            const def = SPLIT_DEFS[key]
            const stat = splitStats[key]
            if (!stat || stat.pct <= 0) return null
            return (
              <div
                key={key}
                className="h-full first:rounded-s-full last:rounded-e-full transition-all duration-300"
                style={{ width: `${stat.pct}%`, backgroundColor: def.color }}
                title={`${def.name}: ${stat.sets} ست (${stat.pct}%)`}
              />
            )
          })}
        </div>

        {/* Split Grid */}
        <div className="grid grid-cols-2 gap-2.5 min-[560px]:grid-cols-4">
          {Object.keys(SPLIT_DEFS).map((key, idx) => {
            const def = SPLIT_DEFS[key]
            const stat = splitStats[key]
            return (
              <motion.div
                key={key}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.26, delay: reduce ? 0 : 0.12 + idx * 0.04, ease: EASE }}
                className="flex min-w-0 flex-col justify-between rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5"
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: def.color }} />
                  <span className="text-xs font-extrabold text-[var(--label)] truncate">{def.name}</span>
                </div>
                <div className="text-[10.5px] text-[var(--label-3)] mt-0.5 truncate">{def.sub}</div>
                <div className="flex items-baseline justify-between mt-2 pt-1 border-t border-[var(--sep)] font-mono">
                  <span className="text-xs font-black text-[var(--label)]">
                    {toPersianDigits(stat.sets)} <span className="text-[10.5px] text-[var(--label-3)] font-normal">ست</span>
                  </span>
                  <span className="text-[11px] font-bold" style={{ color: def.color }}>
                    {toPersianDigits(stat.pct)}٪
                  </span>
                </div>
              </motion.div>
            )
          })}
        </div>
      </DossierCard>

      {/* 3. Anatomical BodyMap & RP Muscle Volume Matrix */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        {/* Left Column: Interactive BodyMap Heatmap */}
        <DossierCard
          icon="person"
          title="نقشه آناتومیک عضلانی"
          subtitle="برای فیلتر روی هر عضله کلیک کنید"
          delay={0.16}
          className="lg:col-span-5"
          status={selectedMuscle ? <StatusPill tone="amber">{t(MUSCLE_NAME[selectedMuscle])}</StatusPill> : null}
        >
          <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]/50 p-3 sm:min-h-[310px]">
            <BodyMap
              load={activeLoad}
              body={body}
              selected={selectedMuscle}
              onMuscle={slug => setSelectedMuscle(prev => prev === slug ? null : slug)}
              className="tappable w-full sm:max-w-[280px]"
            />
          </div>

          <div className="border-t border-[var(--sep)] pt-2">
            <BodyMapLegend />
          </div>
        </DossierCard>

        {/* Right Column: Muscle Volume Matrix Table with RP Tiers */}
        <DossierCard
          icon="list"
          title="ماتریس حجم عضلانی بر پایه استانداردهای علمی RP"
          subtitle="حجم بهینه MAV: ۱۲ الی ۱۸ ست | حجم نگهداری MV: ۴ الی ۷ ست"
          delay={0.2}
          className="lg:col-span-7"
          actions={
            selectedMuscle ? (
              <button
                type="button"
                onClick={() => setSelectedMuscle(null)}
                className={`${compactBtn} border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]`}
              >
                پاک کردن فیلتر عضله
              </button>
            ) : null
          }
        >
          {/* Table (desktop) */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--sep)]">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="bg-[var(--surface-2)] text-[var(--label-3)] border-b border-[var(--sep)] font-bold text-[11px]">
                  <th className="p-2.5 text-start">گروه عضلانی</th>
                  <th className="p-2.5 text-center w-24">ست مؤثر</th>
                  <th className="p-2.5 text-start">نسبت توزیع حجم</th>
                  <th className="p-2.5 text-center w-32">طبقه RP Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--sep)]">
                {displayedMuscles.map(m => {
                  const sets = Math.round((activeLoad[m] || 0) * 10) / 10
                  const tier = getRpTier(sets)
                  const pctOfMax = Math.round((sets / maxMuscleSets) * 100)
                  const isSel = selectedMuscle === m

                  return (
                    <tr
                      key={m}
                      onClick={() => setSelectedMuscle(prev => prev === m ? null : m)}
                      className={`cursor-pointer transition-colors ${
                        isSel
                          ? 'bg-[var(--amber)]/10'
                          : 'hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <td className="p-2.5">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: tier.dotColor }}
                          />
                          <span className={`font-bold ${isSel ? 'text-[var(--amber)] font-black' : 'text-[var(--label)]'}`}>
                            {t(MUSCLE_NAME[m])}
                          </span>
                        </div>
                      </td>

                      <td className="p-2.5 text-center font-mono font-bold text-[var(--label)]">
                        {toPersianDigits(sets)} ست
                      </td>

                      <td className="p-2.5">
                        <div className="w-full h-2 rounded-full bg-[var(--surface-3)] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${pctOfMax}%`,
                              backgroundColor: tier.dotColor,
                            }}
                          />
                        </div>
                      </td>

                      <td className="p-2.5 text-center">
                        <span
                          className={`text-[10.5px] font-extrabold px-2 py-0.5 rounded-full border ${tier.color}`}
                        >
                          {tier.badge}
                        </span>
                      </td>
                    </tr>
                  )
                })}

                {displayedMuscles.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-xs text-[var(--label-3)]">
                      عضله‌ای با این فیلتر در برنامه ثبت نشده است.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <MuscleVolumeCards
            muscles={displayedMuscles}
            activeLoad={activeLoad}
            maxMuscleSets={maxMuscleSets}
            selectedMuscle={selectedMuscle}
            onSelect={m => setSelectedMuscle(prev => (prev === m ? null : m))}
            getRpTier={getRpTier}
          />

          {filteredMuscles.length > 8 && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setShowAllMuscles(v => !v)}
                className={`${compactBtn} border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]`}
              >
                {showAllMuscles ? 'نمایش کمتر (۸ عضله برتر)' : `مشاهده تمام عضلات (${toPersianDigits(filteredMuscles.length)} عضله)`}
              </button>
            </div>
          )}

          <MuscleDrilldownPanel
            reduce={reduce}
            EASE={EASE}
            selectedMuscle={selectedMuscle}
            exercisesForSelectedMuscle={exercisesForSelectedMuscle}
          />
        </DossierCard>
      </div>
    </div>
  )
}
