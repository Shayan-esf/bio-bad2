import { useMemo, useState } from 'react'
import { loadOf, rankOf, MUSCLE_NAME, musclesOf } from '../../../exercises/lib/muscles.js'
import { EXIDX } from '../../../exercises/lib/exercises.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import BodyMap, { BodyMapLegend } from '@shared/ui/charts/BodyMap.jsx'

const SPLIT_DEFS = {
  push: {
    key: 'push',
    name: 'حرکات فشاری (Push)',
    sub: 'سینه، سرشانه، پشت‌بازو',
    color: '#3b82f6',
    muscles: ['chest', 'deltoids', 'triceps', 'serratus'],
  },
  pull: {
    key: 'pull',
    name: 'حرکات کششی (Pull)',
    sub: 'زیربغل، کول، جلوبازو، ساعد',
    color: '#8b5cf6',
    muscles: ['upper-back', 'trapezius', 'biceps', 'forearm'],
  },
  legs: {
    key: 'legs',
    name: 'عضلات پایین‌تنه (Legs)',
    sub: 'چهارسر، همسترینگ، سرینی، ساق',
    color: '#10b981',
    muscles: ['gluteal', 'quadriceps', 'hamstring', 'adductors', 'hip-flexors', 'calves', 'tibialis'],
  },
  core: {
    key: 'core',
    name: 'میان‌تنه و ثبات (Core)',
    sub: 'شکم، پهلو، فیله کمری',
    color: '#f59e0b',
    muscles: ['abs', 'obliques', 'lower-back'],
  },
}

// ── Renaissance Periodization Volume Tier Classification ────────────────────
export function getRpTier(sets) {
  if (sets < 4) {
    return {
      id: 'under',
      label: 'زیر حد نگهداری',
      sub: '< ۴ ست (حفظ ناکافی)',
      color: 'text-zinc-500 bg-zinc-500/10 border-zinc-500/25',
      dotColor: '#71717a',
      badge: '< MV',
    }
  }
  if (sets <= 7) {
    return {
      id: 'mv',
      label: 'حجم نگهداری (MV)',
      sub: '۴ - ۷ ست (حفظ توده)',
      color: 'text-blue-500 bg-blue-500/10 border-blue-500/25',
      dotColor: '#3b82f6',
      badge: 'MV نگه‌دارنده',
    }
  }
  if (sets <= 11) {
    return {
      id: 'mev',
      label: 'حداقل مؤثر (MEV)',
      sub: '۸ - ۱۱ ست (شروع رشد)',
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/25',
      dotColor: '#10b981',
      badge: 'MEV رشد مؤثر',
    }
  }
  if (sets <= 18) {
    return {
      id: 'mav',
      label: 'پنجره طلایی (MAV)',
      sub: '۱۲ - ۱۸ ست (حداکثر سازگاری)',
      color: 'text-purple-600 dark:text-purple-400 bg-purple-500/15 border-purple-500/30',
      dotColor: '#a855f7',
      badge: 'MAV طلایی',
    }
  }
  return {
    id: 'mrv',
    label: 'خطر بیش‌تمرینی (MRV)',
    sub: '۱۹+ ست (آستانه فرسایش)',
    color: 'text-rose-600 dark:text-rose-400 bg-rose-500/15 border-rose-500/30',
    dotColor: '#f43f5e',
    badge: 'هشدار MRV',
  }
}

export default function TraineeMuscleAnalyticsSection({
  selectedTrainee,
  activeDayIdx = 0,
  body = 'male',
  compact = false,
}) {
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
  const splitStats = useMemo(() => {
    const stats = { push: 0, pull: 0, legs: 0, core: 0 }
    for (const [m, s] of Object.entries(activeLoad)) {
      if (SPLIT_DEFS.push.muscles.includes(m)) stats.push += s
      else if (SPLIT_DEFS.pull.muscles.includes(m)) stats.pull += s
      else if (SPLIT_DEFS.legs.muscles.includes(m)) stats.legs += s
      else if (SPLIT_DEFS.core.muscles.includes(m)) stats.core += s
    }
    const sum = stats.push + stats.pull + stats.legs + stats.core || 1
    return {
      push: { sets: Math.round(stats.push * 10) / 10, pct: Math.round((stats.push / sum) * 100) },
      pull: { sets: Math.round(stats.pull * 10) / 10, pct: Math.round((stats.pull / sum) * 100) },
      legs: { sets: Math.round(stats.legs * 10) / 10, pct: Math.round((stats.legs / sum) * 100) },
      core: { sets: Math.round(stats.core * 10) / 10, pct: Math.round((stats.core / sum) * 100) },
    }
  }, [activeLoad])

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
  const fatigueIndex = useMemo(() => {
    if (totalSets === 0) {
      return { score: 100, label: 'بدون بار تمرینی', status: 'idle', color: 'text-zinc-400', progress: 0 }
    }
    if (totalSets <= 45) {
      return { score: 90, label: 'ریکاوری عالی (خستگی ناچیز)', status: 'optimal', color: 'text-emerald-500', progress: 90 }
    }
    if (totalSets <= 70) {
      return { score: 80, label: 'ریکاوری پایدار و سازگار', status: 'good', color: 'text-blue-500', progress: 80 }
    }
    if (totalSets <= 90) {
      return { score: 62, label: 'بار سنگین (نزدیک آستانه فرسایش CNS)', status: 'strained', color: 'text-amber-500', progress: 62 }
    }
    return { score: 40, label: 'هشدار خستگی حاد و بیش‌تمرینی (نیاز به دیلود)', status: 'overtrained', color: 'text-rose-500', progress: 40 }
  }, [totalSets])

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
    <div className="space-y-4 font-sans text-start">
      {/* Trainee Physiological Awareness & BioPad Telemetry Strip */}
      {(biopad || hasInjuriesOrWarnings) && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                <Icon name="heart" size={15} />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-extrabold text-[var(--label)] m-0">
                  وضعیت فیزیولوژیک و پایش زنده شاگرد ({selectedTrainee?.name})
                </h3>
                <p className="text-[10.5px] text-[var(--label-3)] m-0">
                  همگام‌سازی تلمتری سلامت، باتری ریکاوری و موارد احتیاطی حین چینش برنامه
                </p>
              </div>
            </div>
            {biopad?.recoveryBattery != null && (
              <span
                className={`px-2.5 py-1 rounded-full text-[10.5px] font-mono font-extrabold border ${
                  biopad.recoveryBattery >= 75
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                    : biopad.recoveryBattery >= 50
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25'
                    : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25'
                }`}
              >
                باتری ریکاوری: {toPersianDigits(biopad.recoveryBattery)}٪
              </span>
            )}
          </div>

          {/* Biometrics 4 Quick Indicators */}
          {biopad && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[10.5px] text-[var(--label-3)]">میانگین خواب شبانه</div>
                <div className="text-sm font-black font-mono text-[var(--label)] mt-0.5">
                  {toPersianDigits(biopad.sleepAvgHours || 0)} <span className="text-[10px] font-normal text-[var(--label-3)]">ساعت</span>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[10.5px] text-[var(--label-3)]">مصرف آب روزانه</div>
                <div className="text-sm font-black font-mono text-cyan-600 dark:text-cyan-400 mt-0.5">
                  {toPersianDigits(biopad.waterAvgLiters || 0)} <span className="text-[10px] font-normal text-[var(--label-3)]">لیتر</span>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[10.5px] text-[var(--label-3)]">فشار تمرین اخیر (RPE)</div>
                <div className="text-sm font-black font-mono text-purple-600 dark:text-purple-400 mt-0.5">
                  {toPersianDigits(biopad.strainAvgRpe || 0)} <span className="text-[10px] font-normal text-[var(--label-3)]">از ۱۰</span>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <div className="text-[10.5px] text-[var(--label-3)]">آمادگی سیستم عصبی</div>
                <div className="text-sm font-black font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {biopad.recoveryBattery >= 75 ? 'عالی (Full Drive)' : biopad.recoveryBattery >= 50 ? 'متوسط (معمولی)' : 'نیازمند کاهش بار'}
                </div>
              </div>
            </div>
          )}

          {/* Active Contraindications & Injury Guard Banner */}
          {hasInjuriesOrWarnings && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-black text-amber-700 dark:text-amber-400">
                <Icon name="alertTriangle" size={14} />
                <span>محدودیت‌های پاتولوژیک و حرکات ممنوعه شاگرد:</span>
              </div>
              {notes?.injuries && (
                <div className="text-[11px] text-[var(--label)] leading-relaxed">
                  <span className="font-bold text-amber-600 dark:text-amber-400">آسیب‌دیدگی: </span>
                  {notes.injuries}
                </div>
              )}
              {notes?.prohibitedExercises && (
                <div className="text-[11px] text-[var(--label)] leading-relaxed">
                  <span className="font-bold text-rose-600 dark:text-rose-400">حرکات ممنوعه: </span>
                  {notes.prohibitedExercises}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 1. Header Card with Scope Filter */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Icon name="activity" size={17} />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-[var(--label)] m-0">
                آنالیز علمی هایپرتروفی (RP Tiers) و بالانس بیومکانیک
              </h2>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                تطبیق با متدولوژی Renaissance Periodization، شاخص ریکاوری CNS و تقارن مفاصل «{selectedTrainee?.name}»
              </p>
            </div>
          </div>

          {/* Scope Toggle: Weekly vs Day */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold">
            <button
              type="button"
              onClick={() => { setViewScope('weekly'); setSelectedMuscle(null) }}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                viewScope === 'weekly'
                  ? 'bg-purple-600 text-white shadow-2xs'
                  : 'text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              کل برنامه هفتگی ({toPersianDigits(workoutDays.length)} جلسه)
            </button>
            <button
              type="button"
              onClick={() => { setViewScope('day'); setSelectedMuscle(null) }}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                viewScope === 'day'
                  ? 'bg-purple-600 text-white shadow-2xs'
                  : 'text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              جلسه انتخابی ({currentDay ? currentDay.title.split(':')[0] : 'جلسه'})
            </button>
          </div>
        </div>

        {/* 4 Core Scientific Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {/* Metric 1: Total Sets */}
          <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div className="text-[11px] font-bold text-[var(--label-3)]">کل ست‌های برنامه</div>
            <div className="text-xl font-black font-mono text-[var(--label)] mt-1">
              {toPersianDigits(totalSets)} <span className="text-xs font-normal text-[var(--label-3)]">ست</span>
            </div>
            <div className="text-[10px] text-[var(--label-2)] mt-0.5">
              در {toPersianDigits(rankedMuscles.length)} گروه عضلانی
            </div>
          </div>

          {/* Metric 2: Push:Pull Balance */}
          <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div className="text-[11px] font-bold text-blue-600 dark:text-blue-400">تقارن فشاری:کششی (Push:Pull)</div>
            <div className="text-xl font-black font-mono text-blue-600 dark:text-blue-400 mt-1">
              {pushPullRatio === '–' ? '–' : `${toPersianDigits(pushPullRatio)} : ۱`}
            </div>
            <div className={`text-[10px] mt-0.5 ${isPushPullBalanced ? 'text-[var(--label-3)]' : 'font-bold text-[var(--amber)]'}`}>
              {isPushPullBalanced ? 'بالانس شانه ایده‌آل' : 'نیازمند تعادل پشت/سینه'}
            </div>
          </div>

          {/* Metric 3: Quad:Hamstring Balance */}
          <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">نسبت چهارسر:همسترینگ</div>
            <div className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400 mt-1">
              {quadHamstringRatio === '–' ? '–' : `${toPersianDigits(quadHamstringRatio)} : ۱`}
            </div>
            <div className={`text-[10px] mt-0.5 ${isQuadHamBalanced ? 'text-[var(--label-3)]' : 'font-bold text-[var(--amber)]'}`}>
              {isQuadHamBalanced ? 'ایمنی رباط ACL زانو' : 'عدم تعادل کشش زانو'}
            </div>
          </div>

          {/* Metric 4: Systemic Fatigue Index */}
          <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div className="text-[11px] font-bold text-purple-600 dark:text-purple-400">ظرفیت ریکاوری CNS</div>
            <div className={`text-xl font-black font-mono ${fatigueIndex.color} mt-1`}>
              {toPersianDigits(fatigueIndex.score)}٪
            </div>
            <div className="text-[10px] text-[var(--label-3)] mt-0.5 truncate">
              {fatigueIndex.label}
            </div>
          </div>
        </div>

        {/* Renaissance Periodization (RP) Tiers Bar */}
        <div className="pt-2 border-t border-[var(--sep)] space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--label)] flex-wrap gap-2">
            <span>توزیع عضلات در لایه‌های هایپرتروفی مایک اسراتل (RP Hypertrophy Tiers):</span>
            <div className="flex items-center gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => setTierFilter('all')}
                className={`px-2 py-0.5 rounded-md border font-bold cursor-pointer transition-colors ${
                  tierFilter === 'all'
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)]'
                }`}
              >
                همه ({toPersianDigits(rankedMuscles.length)})
              </button>
              <button
                type="button"
                onClick={() => setTierFilter('mav')}
                className={`px-2 py-0.5 rounded-md border font-bold cursor-pointer transition-colors ${
                  tierFilter === 'mav'
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'bg-purple-500/10 text-purple-600 border-purple-500/20'
                }`}
              >
                MAV طلایی ({toPersianDigits(rpTiersBreakdown.mav)})
              </button>
              <button
                type="button"
                onClick={() => setTierFilter('mev')}
                className={`px-2 py-0.5 rounded-md border font-bold cursor-pointer transition-colors ${
                  tierFilter === 'mev'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                }`}
              >
                MEV مؤثر ({toPersianDigits(rpTiersBreakdown.mev)})
              </button>
              <button
                type="button"
                onClick={() => setTierFilter('mrv')}
                className={`px-2 py-0.5 rounded-md border font-bold cursor-pointer transition-colors ${
                  tierFilter === 'mrv'
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-rose-500/10 text-rose-600 border-rose-500/20'
                }`}
              >
                هشدار MRV ({toPersianDigits(rpTiersBreakdown.mrv)})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20">
              <div className="font-extrabold text-blue-700 dark:text-blue-300">MV (حجم نگهداری)</div>
              <div className="text-[10px] text-[var(--label-3)]">۴ تا ۷ ست هفتگی</div>
              <div className="mt-1 font-mono font-bold text-blue-600 dark:text-blue-400">
                {toPersianDigits(rpTiersBreakdown.mv)} عضله
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <div className="font-extrabold text-emerald-700 dark:text-emerald-300">MEV (حداقل رشد)</div>
              <div className="text-[10px] text-[var(--label-3)]">۸ تا ۱۱ ست هفتگی</div>
              <div className="mt-1 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {toPersianDigits(rpTiersBreakdown.mev)} عضله
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-purple-500/15 border border-purple-500/30">
              <div className="font-extrabold text-purple-700 dark:text-purple-300">MAV (پنجره طلایی رشد)</div>
              <div className="text-[10px] text-[var(--label-3)]">۱۲ تا ۱۸ ست (سازگاری حداکثر)</div>
              <div className="mt-1 font-mono font-bold text-purple-600 dark:text-purple-400">
                {toPersianDigits(rpTiersBreakdown.mav)} عضله
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
              <div className="font-extrabold text-rose-700 dark:text-rose-300">MRV (سقف ریکاوری)</div>
              <div className="text-[10px] text-[var(--label-3)]">۱۹+ ست (آستانه بیش‌تمرینی)</div>
              <div className="mt-1 font-mono font-bold text-rose-600 dark:text-rose-400">
                {toPersianDigits(rpTiersBreakdown.mrv)} عضله
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Visual Movement Split Distribution Spectrum */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-[var(--label)]">
          <span>توزیع حجم اسپلیت‌های حرکتی (Movement Split Distribution)</span>
          <span className="text-purple-600 dark:text-purple-400 font-mono">
            {toPersianDigits(totalSets)} ست کل
          </span>
        </div>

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
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          {Object.keys(SPLIT_DEFS).map(key => {
            const def = SPLIT_DEFS[key]
            const stat = splitStats[key]
            return (
              <div key={key} className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: def.color }} />
                  <span className="text-xs font-extrabold text-[var(--label)] truncate">{def.name}</span>
                </div>
                <div className="text-[10.5px] text-[var(--label-3)] mt-0.5 truncate">{def.sub}</div>
                <div className="flex items-baseline justify-between mt-2 pt-1 border-t border-[var(--sep)] font-mono">
                  <span className="text-xs font-black text-[var(--label)]">
                    {toPersianDigits(stat.sets)} <span className="text-[10px] text-[var(--label-3)] font-normal">ست</span>
                  </span>
                  <span className="text-[11px] font-bold" style={{ color: def.color }}>
                    {toPersianDigits(stat.pct)}٪
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 3. Anatomical BodyMap & RP Muscle Volume Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Interactive BodyMap Heatmap */}
        <div className="lg:col-span-5 p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between flex-wrap gap-1 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-[var(--label)]">نقشه آناتومیک عضلانی</span>
                {selectedMuscle && (
                  <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/25">
                    {t(MUSCLE_NAME[selectedMuscle])}
                  </span>
                )}
              </div>
              <span className="hidden text-[10px] text-[var(--label-3)] sm:block">برای فیلتر روی هر عضله کلیک کنید</span>
            </div>

            <div className="p-3 rounded-xl bg-[var(--surface-2)]/50 border border-[var(--sep)] flex items-center justify-center min-h-[260px] sm:min-h-[310px]">
              <BodyMap
                load={activeLoad}
                body={body}
                selected={selectedMuscle}
                onMuscle={slug => setSelectedMuscle(prev => prev === slug ? null : slug)}
                className="tappable w-full sm:max-w-[280px]"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--sep)]">
            <BodyMapLegend />
          </div>
        </div>

        {/* Right Column: Muscle Volume Matrix Table with RP Tiers */}
        <div className="lg:col-span-7 p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                ماتریس حجم عضلانی بر پایه استانداردهای علمی RP
              </h3>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                حجم بهینه MAV: ۱۲ الی ۱۸ ست | حجم نگهداری MV: ۴ الی ۷ ست
              </p>
            </div>

            {selectedMuscle && (
              <button
                type="button"
                onClick={() => setSelectedMuscle(null)}
                className="text-[11px] font-bold text-rose-500 hover:underline cursor-pointer"
              >
                پاک کردن فیلتر عضله
              </button>
            )}
          </div>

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
                          ? 'bg-purple-500/15 dark:bg-purple-500/25'
                          : 'hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <td className="p-2.5">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: tier.dotColor }}
                          />
                          <span className={`font-bold ${isSel ? 'text-purple-600 dark:text-purple-400 font-black' : 'text-[var(--label)]'}`}>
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
                          className={`text-[9.5px] font-extrabold px-2 py-0.5 rounded-full border ${tier.color}`}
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
          />

          {filteredMuscles.length > 8 && (
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setShowAllMuscles(v => !v)}
                className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
              >
                {showAllMuscles ? 'نمایش کمتر (۸ عضله برتر)' : `مشاهده تمام عضلات (${toPersianDigits(filteredMuscles.length)} عضله)`}
              </button>
            </div>
          )}

          {/* Drilldown: Exercises contributing to selected muscle */}
          {selectedMuscle && (
            <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-2 mt-2">
              <div className="flex items-center justify-between text-xs font-bold text-purple-700 dark:text-purple-300">
                <div className="flex items-center gap-1.5">
                  <Icon name="check" size={13} />
                  <span>حرکات تحریک‌کننده عضله «{t(MUSCLE_NAME[selectedMuscle])}» در برنامه:</span>
                </div>
                <span className="font-mono">{toPersianDigits(exercisesForSelectedMuscle.length)} حرکت</span>
              </div>

              {exercisesForSelectedMuscle.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {exercisesForSelectedMuscle.map((exItem, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)] flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[var(--label)]">{exItem.name}</div>
                        <div className="text-[10px] text-[var(--label-3)] mt-0.5">
                          {exItem.dayTitle} · {toPersianDigits(exItem.sets)} ست × {exItem.reps} تکرار
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-purple-600 dark:text-purple-400">
                        {toPersianDigits(exItem.effectiveSets)} ست مؤثر
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-[var(--label-3)] py-1">
                  حرکت مستقیمی برای این عضله در دامنه انتخابی یافت نشد.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function MuscleVolumeCards({
  muscles,
  activeLoad,
  maxMuscleSets,
  selectedMuscle,
  onSelect,
}) {
  return (
    <div className="space-y-2 md:hidden">
      {muscles.map(m => {
        const sets = Math.round((activeLoad[m] || 0) * 10) / 10
        const tier = getRpTier(sets)
        const pctOfMax = Math.round((sets / maxMuscleSets) * 100)
        const isSel = selectedMuscle === m

        return (
          <button
            key={m}
            type="button"
            onClick={() => onSelect(m)}
            aria-pressed={isSel}
            className={`w-full text-start p-3 rounded-xl border transition-colors ${
              isSel ? 'bg-purple-500/15 border-purple-500/30' : 'bg-[var(--surface-2)] border-[var(--sep)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: tier.dotColor }} />
                <span className="font-bold text-[var(--label)] truncate">{t(MUSCLE_NAME[m])}</span>
              </span>
              <span className="shrink-0 font-mono font-black text-[var(--label)]">
                {toPersianDigits(sets)} <span className="text-[10px] font-normal text-[var(--label-3)]">ست</span>
              </span>
            </div>

            <div className="mt-2 h-2 rounded-full bg-[var(--surface-3)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pctOfMax}%`, backgroundColor: tier.dotColor }}
              />
            </div>

            <div className="mt-2">
              <span className={`text-[9.5px] font-extrabold px-2 py-0.5 rounded-full border ${tier.color}`}>
                {tier.badge}
              </span>
            </div>
          </button>
        )
      })}

      {muscles.length === 0 && (
        <div className="p-4 text-center text-xs text-[var(--label-3)] rounded-xl border border-dashed border-[var(--sep)]">
          عضله‌ای با این فیلتر در برنامه ثبت نشده است.
        </div>
      )}
    </div>
  )
}
