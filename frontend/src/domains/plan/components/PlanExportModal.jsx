import { useState, useRef, useMemo, useEffect } from 'react'

import { THEME_PALETTES, WEEKDAY_NAMES } from './plan-export/constants.js'

import { renderConfigPanel } from './plan-export/config-panel.jsx'

import { renderControlBar } from './plan-export/control-bar.jsx'

import { renderLetterhead, renderDemographics } from './plan-export/letterhead.jsx'

import { renderNutrition, renderSupplements } from './plan-export/nutrition.jsx'

import { renderSignature, renderFooter } from './plan-export/signature.jsx'

import { renderWorkouts } from './plan-export/workouts.jsx'

import { estimateRoutineBurn } from '@domains/workout/lib/mets-burn.js'
import { toPersianDigits, formatPersianDateLong } from '@shared/lib/i18n/persian-date.js'


import './plan-export/preview.css'



export default function PlanExportModal({
  isOpen,
  onClose,
  mode = 'coach', // 'coach' | 'athlete'
  selectedTrainee = null,
  athlete = null,
  routines = [],
  dietPlan = null,
  nutrition = null,
  supplements = null,
  coachName = 'مربی ارشد شایان اصفهانی‌زاده',
  gymName = 'باشگاه ورزشی بیوپاد (BioPod High-Performance)',
  coachPhone = '',
  coachTitle = 'مربی ارشد رسمی فدراسیون بدنسازی و پرورش اندام',
}) {
  const fileInputRef = useRef(null)
  const previewRef = useRef(null)
  const stampInputRef = useRef(null)

  // Target Person: either selectedTrainee (coach mode) or athlete/user (athlete mode)
  const targetPerson = selectedTrainee || athlete || {
    name: mode === 'coach' ? 'شاگرد اختصاصی' : 'ورزشکار',
    age: 28,
    gender: 'male',
    weightKg: 78,
    heightCm: 178,
    bodyFatPct: 14,
    goal: 'هایپرتروفی و توان بیشینه',
    medicalNotes: '',
  }

  const isCoachMode = mode === 'coach' || Boolean(selectedTrainee)

  // Styling & Theme States
  const [selectedThemeId, setSelectedThemeId] = useState('blue')
  const theme = THEME_PALETTES[selectedThemeId] || THEME_PALETTES.blue
  const [density, setDensity] = useState('standard') // 'compact' | 'standard' | 'spacious'

  // Document Branding State
  const [docGymName, setDocGymName] = useState(gymName)
  const [docCoachName, setDocCoachName] = useState(
    isCoachMode ? coachName : (targetPerson.name || 'ورزشکار بیوپاد')
  )
  const [docSubtitle, setDocSubtitle] = useState(
    isCoachMode
      ? 'مرکز تخصصی سنجش عملکرد، هایپرتروفی و ارتقای توان بیومکانیک'
      : 'برنامه شخصی‌سازی‌شده تمرین، رژیم غذایی و مکمل‌های ورزشی'
  )
  const [cycleDuration, setCycleDuration] = useState('۴ هفته')
  const [customLogoUrl, setCustomLogoUrl] = useState(null)
  const [customStampUrl, setCustomStampUrl] = useState(null)
  const [showConfigPanel, setShowConfigPanel] = useState(false)
  const [copied, setCopied] = useState(false)

  // Section Visibility Toggles
  const [includeWorkouts, setIncludeWorkouts] = useState(true)
  const [includeExerciseGifs, setIncludeExerciseGifs] = useState(true)
  const [includeVolumeStats, setIncludeVolumeStats] = useState(true)
  const [includeDiet, setIncludeDiet] = useState(true)
  const [includeHydration, setIncludeHydration] = useState(true)
  const [includeSupplements, setIncludeSupplements] = useState(true)
  const [includeBiometrics, setIncludeBiometrics] = useState(true)
  const [includeBranding, setIncludeBranding] = useState(true)
  const [includeQrCode, setIncludeQrCode] = useState(true)
  const [includeSignature, setIncludeSignature] = useState(true)
  const [includeRpeGuide, setIncludeRpeGuide] = useState(true)

  // Diet Day Selection: 'all' | '0' | '1' ...
  const [selectedDietDayKey, setSelectedDietDayKey] = useState('all')

  const todayJalali = useMemo(() => formatPersianDateLong(new Date()), [])
  const docCode = useMemo(() => {
    const raw = targetPerson?.id ? String(targetPerson.id).slice(-4) : '7891'
    return `BP-${raw.toUpperCase()}`
  }, [targetPerson?.id])

  // Normalization: Supplements
  const effectiveSupplements = useMemo(() => {
    if (Array.isArray(supplements) && supplements.length > 0) return supplements
    if (nutrition?.supplements && nutrition.supplements.length > 0) return nutrition.supplements
    if (nutrition?.prescribedSupplements && nutrition.prescribedSupplements.length > 0) return nutrition.prescribedSupplements
    if (dietPlan?.supplements && dietPlan.supplements.length > 0) return dietPlan.supplements
    return []
  }, [supplements, nutrition, dietPlan])

  // Normalization: Workouts
  const effectiveRoutines = useMemo(() => {
    if (Array.isArray(routines) && routines.length > 0) return routines
    if (selectedTrainee?.planDays && selectedTrainee.planDays.length > 0) return selectedTrainee.planDays
    return []
  }, [routines, selectedTrainee])

  // Weekly METs Energy Expenditure & Diet-Load Alignment for Coach PDF Report
  const weeklyEnergySummary = useMemo(() => {
    if (!effectiveRoutines.length) return null
    const profile = {
      weightKg: targetPerson?.weightKg ?? targetPerson?.weight ?? null,
      heightCm: targetPerson?.heightCm ?? targetPerson?.height ?? null,
      age: targetPerson?.age ?? null,
      sex: targetPerson?.gender ?? targetPerson?.sex ?? null,
    }
    let weeklyGrossKcal = 0
    let weeklyNetActiveKcal = 0
    let totalMinutes = 0
    let weightedMet = 0
    const perRoutine = {}

    effectiveRoutines.forEach((routine, idx) => {
      const ex = routine?.exercises || routine?.ex || []
      if (!ex.length) return
      const burn = estimateRoutineBurn({ ...routine, ex }, { calories: { profile } })
      if (!burn) return
      weeklyGrossKcal += burn.grossKcal
      weeklyNetActiveKcal += burn.netActiveKcal
      totalMinutes += burn.estimatedMinutes || burn.durationMin
      weightedMet += burn.effectiveAvgMet * (burn.estimatedMinutes || burn.durationMin)
      perRoutine[idx] = {
        grossKcal: burn.grossKcal,
        netActiveKcal: burn.netActiveKcal,
        avgMet: burn.effectiveAvgMet,
        minutes: burn.estimatedMinutes || Math.round(burn.durationMin),
      }
    })

    if (weeklyGrossKcal <= 0) return null
    const avgMet = totalMinutes > 0 ? Number((weightedMet / totalMinutes).toFixed(2)) : 0
    const dietTargetKcal = Number(nutrition?.targetCalories || dietPlan?.targetKcal || 0) || null
    return {
      weeklyGrossKcal: Math.round(weeklyGrossKcal),
      weeklyNetActiveKcal: Math.round(weeklyNetActiveKcal),
      dailyActiveAvg: Math.round(weeklyNetActiveKcal / 7),
      totalMinutes: Math.round(totalMinutes),
      avgMet,
      dietTargetKcal,
      perRoutine,
    }
  }, [effectiveRoutines, targetPerson, nutrition, dietPlan])

  // Muscle Volume Calculation from all exercises
  const muscleVolumeSummary = useMemo(() => {
    const counts = {
      سینه: 0,
      زیربغل_و_پشت: 0,
      سرشانه: 0,
      چهارسر_ران: 0,
      همسترینگ_و_باسن: 0,
      بازوها: 0,
      شکم_و_مرکزی: 0,
      ساق_پا: 0,
    }

    effectiveRoutines.forEach(r => {
      const list = r.exercises || r.ex || []
      list.forEach(e => {
        const sets = Number(e.sets) || 3
        const name = (e.name || '').toLowerCase()
        const sec = (e.secondaryMuscle || e.bp || '').toLowerCase()

        if (name.includes('سینه') || sec.includes('chest')) counts.سینه += sets
        else if (name.includes('زیربغل') || name.includes('لت') || sec.includes('back')) counts.زیربغل_و_پشت += sets
        else if (name.includes('سرشانه') || name.includes('نشر') || sec.includes('deltoids')) counts.سرشانه += sets
        else if (name.includes('اسکوات') || name.includes('جلو ران') || sec.includes('quad')) counts.چهارسر_ران += sets
        else if (name.includes('ددلیفت') || name.includes('پشت ران') || sec.includes('hamstring') || sec.includes('glute')) counts.همسترینگ_و_باسن += sets
        else if (name.includes('جلو بازو') || name.includes('پشت بازو') || sec.includes('biceps') || sec.includes('triceps')) counts.بازوها += sets
        else if (name.includes('شکم') || name.includes('پلانک') || sec.includes('abs') || sec.includes('core')) counts.شکم_و_مرکزی += sets
        else if (name.includes('ساق') || sec.includes('calves')) counts.ساق_پا += sets
        else counts.سینه += Math.round(sets / 2) // fallback distributed
      })
    })

    return Object.entries(counts).filter(([_, sets]) => sets > 0)
  }, [effectiveRoutines])

  // Normalization: Diet Plan & Meals
  const normalizedWeeklyDays = useMemo(() => {
    if (dietPlan?.weeklyDays && typeof dietPlan.weeklyDays === 'object') {
      return Object.entries(dietPlan.weeklyDays).map(([idx, day]) => ({
        dayIndex: Number(idx),
        dayName: day.dayName || WEEKDAY_NAMES[Number(idx)] || `روز ${Number(idx) + 1}`,
        targetKcal: day.targetKcal || day.targetCalories || 2000,
        proteinGrams: day.proteinGrams || 140,
        carbsGrams: day.carbsGrams || 220,
        fatGrams: day.fatGrams || day.fatsGrams || 55,
        isRestDay: Boolean(day.isRestDay),
        meals: day.meals || {},
        notes: day.notes || '',
      }))
    }
    // Fallback: If only nutrition or single meals object is provided
    if (dietPlan?.meals || nutrition?.meals) {
      const singleMeals = dietPlan?.meals || nutrition?.meals || {}
      return [{
        dayIndex: 0,
        dayName: 'برنامه غذایی روزانه',
        targetKcal: nutrition?.targetCalories || 2200,
        proteinGrams: nutrition?.proteinGrams || 150,
        carbsGrams: nutrition?.carbsGrams || 240,
        fatGrams: nutrition?.fatsGrams || 60,
        isRestDay: false,
        meals: singleMeals,
        notes: '',
      }]
    }
    return []
  }, [dietPlan, nutrition])

  // Hide bottom TabBar dock and freeze body scroll while export modal is active
  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('hide-tabbar')
    const origOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.classList.remove('hide-tabbar')
      document.body.style.overflow = origOverflow
    }
  }, [isOpen])

  if (!isOpen) return null

  const handlePrint = () => {
    window.print()
  }

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setCustomLogoUrl(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveLogo = () => {
    setCustomLogoUrl(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleStampUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setCustomStampUrl(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const handleCopyText = () => {
    let text = `📋 برنامه رسمی ورزشی و تغذیه BioPod\n`
    text += `🏛 ${docGymName}\n`
    text += `👤 مربی / صادرکننده: ${docCoachName}\n`
    text += `🏋️‍♂️ ورزشکار: ${targetPerson?.name || 'ورزشکار'}\n`
    text += `📅 تاریخ صدور: ${todayJalali}\n`
    text += `🔑 کد پرونده: ${docCode}\n\n`

    if (includeWorkouts && effectiveRoutines.length > 0) {
      text += `──────── تمرینات ورزشی ────────\n`
      effectiveRoutines.forEach((r, idx) => {
        text += `\n🔹 ${r.name || `جلسه ${idx + 1}`}:\n`
        const exList = r.exercises || r.ex || []
        exList.forEach((e, eIdx) => {
          const ss = e.supersetGroup || e.sg ? ` [سوپرست ${e.supersetGroup || e.sg}]` : ''
          text += `  ${eIdx + 1}. ${e.name}${ss} | ${toPersianDigits(e.sets)} ست × ${toPersianDigits(e.reps)} تکرار | استراحت: ${toPersianDigits(e.restSec || 60)}s | RPE: ${toPersianDigits(e.rpe || 8)}\n`
        })
      })
    }

    if (includeDiet && (nutrition || normalizedWeeklyDays.length > 0)) {
      text += `\n──────── اهداف تغذیه ────────\n`
      const cal = nutrition?.targetCalories || normalizedWeeklyDays[0]?.targetKcal || 2200
      const prot = nutrition?.proteinGrams || normalizedWeeklyDays[0]?.proteinGrams || 150
      const carb = nutrition?.carbsGrams || normalizedWeeklyDays[0]?.carbsGrams || 240
      const fat = nutrition?.fatsGrams || normalizedWeeklyDays[0]?.fatGrams || 60
      text += `🔥 کالری کل: ${toPersianDigits(cal)} kcal\n`
      text += `🥩 پروتئین: ${toPersianDigits(prot)}g | 🍚 کربوهیدرات: ${toPersianDigits(carb)}g | 🥑 چربی: ${toPersianDigits(fat)}g\n`
    }

    if (includeSupplements && effectiveSupplements.length > 0) {
      text += `\n──────── پروتکل مکمل‌ها ────────\n`
      effectiveSupplements.forEach((s, sIdx) => {
        text += `  ${sIdx + 1}. ${s.name} (${s.dosage || s.dose || 'استاندارد'}) - ${s.timing || ''} - ${s.method || ''}\n`
      })
    }

    text += `\n⚠️ یادداشت: گرم‌کردن پیش از تمرین و کنترل فاز منفی ضروری است.`

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 3000)
    })
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `برنامه ورزشی ${targetPerson?.name}`,
          text: `برنامه اختصاصی ${targetPerson?.name} صادره از ${docGymName}`,
        })
      } catch {
        // Ignored if cancelled
      }
    } else {
      handleCopyText()
    }
  }

  // Density CSS multipliers
  const densityStyles = {
    compact: {
      padding: 'p-4 sm:p-5',
      fontSize: 'text-[10px]',
      titleSize: 'text-sm sm:text-base',
      tableCellPadding: 'py-1 px-2',
      gap: 'space-y-4',
    },
    standard: {
      padding: 'p-5 sm:p-7',
      fontSize: 'text-[11px]',
      titleSize: 'text-base sm:text-lg',
      tableCellPadding: 'py-1.5 px-3',
      gap: 'space-y-5',
    },
    spacious: {
      padding: 'p-6 sm:p-9',
      fontSize: 'text-xs',
      titleSize: 'text-lg sm:text-xl',
      tableCellPadding: 'py-2 px-3.5',
      gap: 'space-y-6',
    },
  }[density]


  const uiScope = { copied, customLogoUrl, customStampUrl, density, docCoachName, docGymName, fileInputRef, handleCopyText, handleLogoUpload, handleNativeShare, handlePrint, handleRemoveLogo, handleStampUpload, includeBiometrics, includeBranding, includeDiet, includeExerciseGifs, includeHydration, includeQrCode, includeRpeGuide, includeSignature, includeSupplements, includeVolumeStats, includeWorkouts, normalizedWeeklyDays, onClose, selectedDietDayKey, selectedThemeId, setCustomStampUrl, setDensity, setDocCoachName, setDocGymName, setIncludeBiometrics, setIncludeBranding, setIncludeDiet, setIncludeExerciseGifs, setIncludeHydration, setIncludeQrCode, setIncludeRpeGuide, setIncludeSignature, setIncludeSupplements, setIncludeVolumeStats, setIncludeWorkouts, setSelectedDietDayKey, setSelectedThemeId, setShowConfigPanel, showConfigPanel, stampInputRef }
  const docScope = { coachPhone, coachTitle, customLogoUrl, customStampUrl, cycleDuration, densityStyles, docCoachName, docCode, docGymName, docSubtitle, effectiveRoutines, effectiveSupplements, includeExerciseGifs, includeHydration, includeQrCode, includeRpeGuide, includeVolumeStats, muscleVolumeSummary, normalizedWeeklyDays, nutrition, selectedDietDayKey, targetPerson, theme, todayJalali, weeklyEnergySummary }
  const sections = [
    { id: 'workouts', title: 'برنامه تمرین', visible: includeWorkouts && effectiveRoutines.length > 0, render: renderWorkouts },
    { id: 'nutrition', title: 'برنامه تغذیه', visible: includeDiet && (normalizedWeeklyDays.length > 0 || nutrition), render: renderNutrition },
    { id: 'supplements', title: 'مکمل‌ها', visible: includeSupplements && effectiveSupplements.length > 0, render: renderSupplements },
  ].filter(section => section.visible)

  return (
    <div className="plan-export-modal" role="dialog" aria-modal="true" aria-labelledby="plan-export-title" dir="rtl">
      {renderControlBar(uiScope)}
      {showConfigPanel && renderConfigPanel(uiScope)}
      <div className="plan-export-preview" ref={previewRef}>
        <article
          id="biopod-plan-printable-canvas"
          className={`plan-export-paper ${densityStyles.padding} ${densityStyles.gap} ${densityStyles.fontSize}`}
          style={{ '--export-accent': theme.primaryColor, '--export-tint': theme.primaryBorder }}
        >
          <header className="plan-export-cover">
            <div className="plan-export-cover-title">
              <h2>برنامه شخصی{includeBiometrics && targetPerson?.name && <span> {targetPerson.name}</span>}</h2>
              {includeWorkouts && effectiveRoutines.length > 0 && (
                <span>{toPersianDigits(effectiveRoutines.length)} جلسه تمرینی</span>
              )}
            </div>
            {includeBranding && renderLetterhead(docScope)}
          </header>

          {sections.length > 1 && (
            <nav className="plan-export-jump print:hidden" aria-label="بخش‌های برنامه">
              {sections.map(({ id, title }) => (
                <button key={id} type="button" onClick={() => {
                  const section = previewRef.current.querySelector(`[data-export-section="${id}"]`)
                  section.focus({ preventScroll: true })
                  section.scrollIntoView({ block: 'start' })
                }}>{title}</button>
              ))}
            </nav>
          )}

          {sections.map(({ id, title, render }) => (
            <section key={id} data-export-section={id} tabIndex={-1} aria-label={title}>
              {render(docScope)}
            </section>
          ))}

          {includeBiometrics && renderDemographics(docScope)}
          {includeSignature && renderSignature(docScope)}
          {renderFooter(docScope)}
        </article>
      </div>
    </div>
  )
}
