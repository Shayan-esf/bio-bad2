import { useState, useRef, useMemo, useEffect } from 'react'
import { toPersianDigits, formatPersianDateLong } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import BioPodLogo from '../../../../components/ui/BioPodLogo.jsx'
import QrCanvas from '../../../../components/qr/QrCanvas.jsx'
import { EXIDX, CATALOGUE, gifSrc, imgSrc, isVideoSrc } from '../../../../lib/exercise/exercises.js'

function resolveExerciseMedia(ex) {
  if (!ex) return { gif: null, img: null }
  let found = null
  if (ex.id && EXIDX[ex.id]) {
    found = EXIDX[ex.id]
  } else if (ex.name) {
    const rawName = String(ex.name).trim().toLowerCase()
    found = CATALOGUE.find(c =>
      c.n?.toLowerCase() === rawName ||
      c.nameFa === ex.name ||
      c.fa === ex.name ||
      (c.nameFa && rawName.includes(c.nameFa.toLowerCase())) ||
      (c.n && rawName.includes(c.n.toLowerCase()))
    )
  }
  const target = found || ex
  const gif = (target.gif ? gifSrc(target) : null) || target.gifUrl || target.gif || null
  const img = (target.img ? imgSrc(target) : null) || target.imgUrl || target.poster || null
  return { gif, img }
}

const THEME_PALETTES = {
  blue: {
    id: 'blue',
    label: 'آبی بیوپاد (ورزشی و رسمی)',
    primaryColor: '#2563eb', // blue-600
    primaryLight: '#eff6ff', // blue-50
    primaryBorder: '#3b82f6', // blue-500
    accentBadge: 'bg-blue-500/15 text-blue-700 border-blue-500/30',
    headerBorder: 'border-blue-600',
    titleColor: 'text-blue-600',
    badgeColor: 'bg-blue-600 text-white',
    stampBorder: 'border-blue-500 text-blue-700 bg-blue-50/50',
  },
  navy: {
    id: 'navy',
    label: 'سرمه‌ای کلینیکال (پزشکی ورزشی)',
    primaryColor: '#1d4ed8', // blue-700
    primaryLight: '#eff6ff', // blue-50
    primaryBorder: '#2563eb', // blue-600
    accentBadge: 'bg-blue-600/15 text-blue-800 border-blue-600/30',
    headerBorder: 'border-blue-700',
    titleColor: 'text-blue-800',
    badgeColor: 'bg-blue-700 text-white',
    stampBorder: 'border-blue-700 text-blue-800 bg-blue-50/60',
  },
  orange: {
    id: 'orange',
    label: 'بیوپاد تیتانیوم (نارنجی)',
    primaryColor: '#ea580c', // orange-600
    primaryLight: '#fff7ed', // orange-50
    primaryBorder: '#f97316', // orange-500
    accentBadge: 'bg-orange-500/15 text-orange-600 border-orange-500/30',
    headerBorder: 'border-orange-500',
    titleColor: 'text-orange-600',
    badgeColor: 'bg-orange-600 text-white',
    stampBorder: 'border-orange-500 text-orange-700 bg-orange-50/50',
  },
  gold: {
    id: 'gold',
    label: 'مشکی طلایی لوکس (VIP)',
    primaryColor: '#b45309', // amber-700
    primaryLight: '#fefce8', // amber-50
    primaryBorder: '#f59e0b', // amber-500
    accentBadge: 'bg-amber-500/15 text-amber-700 border-amber-500/30',
    headerBorder: 'border-amber-500',
    titleColor: 'text-amber-700',
    badgeColor: 'bg-amber-600 text-white',
    stampBorder: 'border-amber-600 text-amber-800 bg-amber-50/60',
  },
  emerald: {
    id: 'emerald',
    label: 'سبز های‌ولنس (نشاط و سلامت)',
    primaryColor: '#059669', // emerald-600
    primaryLight: '#ecfdf5', // emerald-50
    primaryBorder: '#10b981', // emerald-500
    accentBadge: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
    headerBorder: 'border-emerald-500',
    titleColor: 'text-emerald-700',
    badgeColor: 'bg-emerald-600 text-white',
    stampBorder: 'border-emerald-600 text-emerald-800 bg-emerald-50/60',
  },
}

const MEAL_LABELS = {
  breakfast: 'صبحانه مقوی',
  morningSnack: 'میان‌وعده صبح',
  lunch: 'ناهار اصلی',
  afternoonSnack: 'میان‌وعده عصر (پیش‌تمرین)',
  dinner: 'شام سبک و ریکاوری',
  snack: 'میان‌وعده',
  bedtimeSnack: 'پیش از خواب (کازیین/پروتئین دیرجذب)',
}

const MEAL_TIME_HINTS = {
  breakfast: '۰۸:۰۰ الی ۰۹:۰۰',
  morningSnack: '۱۱:۰۰ الی ۱۱:۳۰',
  lunch: '۱۳:۳۰ الی ۱۴:۳۰',
  afternoonSnack: '۱۷:۰۰ الی ۱۷:۳۰',
  dinner: '۲۰:۳۰ الی ۲۱:۳۰',
  snack: 'میان روز',
  bedtimeSnack: '۳۰ دقیقه قبل خواب',
}

const WEEKDAY_NAMES = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه']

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

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col bg-[var(--surface,#ffffff)] w-full h-full font-sans text-start overflow-hidden">
      {/* Modal Top Control Bar (Non-printable) */}
      <div className="px-2.5 py-2 sm:px-4 sm:py-2.5 border-b border-[var(--sep)] print:hidden bg-[var(--surface,#1c1c1e)] text-[var(--label,#ffffff)] shrink-0 space-y-1.5 sm:space-y-2">
        {/* Row 1: Title, Close and Primary Print CTA */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] hover:bg-white/5 cursor-pointer shrink-0"
              aria-label="بستن"
            >
              <Icon name="x" size={18} />
            </button>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
              <Icon name="filePdf" size={16} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-xs sm:text-base font-extrabold m-0 truncate">
                  خروجی رسمی برنامه ورزشی و تغذیه
                </h3>
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-400 font-mono font-bold shrink-0 hidden xs:inline">
                  A4
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-xs cursor-pointer transition-all active:scale-95 shrink-0"
          >
            <Icon name="printer" size={14} />
            <span className="hidden xs:inline">چاپ / دانلود PDF</span>
            <span className="xs:hidden">چاپ / PDF</span>
          </button>
        </div>

        {/* Row 2: Secondary Controls in one compact horizontal row */}
        <div className="flex items-center justify-between gap-1 overflow-x-auto no-scrollbar pt-0.5">
          {/* Quick Theme Switcher */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-black/20 border border-white/10 shrink-0">
            {Object.values(THEME_PALETTES).map(pal => (
              <button
                key={pal.id}
                type="button"
                onClick={() => setSelectedThemeId(pal.id)}
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border transition-transform cursor-pointer ${
                  selectedThemeId === pal.id ? 'scale-120 border-white shadow-xs' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
                style={{ backgroundColor: pal.primaryColor }}
                title={pal.label}
                aria-label={pal.label}
              />
            ))}
          </div>

          {/* Density Selector (Tablet/Desktop) */}
          <div className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-lg bg-black/20 border border-white/10 text-[10px] font-bold shrink-0">
            {[
              { id: 'compact', label: 'تک‌صفحه (فشرده)' },
              { id: 'standard', label: 'استاندارد' },
              { id: 'spacious', label: 'خوانا' },
            ].map(d => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDensity(d.id)}
                className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                  density === d.id ? 'bg-blue-600 text-white font-extrabold' : 'text-neutral-400 hover:text-white'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          {/* Quick Action Pills: GIF toggle, Customization, Copy, Share */}
          <div className="flex items-center gap-1 shrink-0 ms-auto">
            <button
              type="button"
              onClick={() => setIncludeExerciseGifs(prev => !prev)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] sm:text-[11px] font-bold border transition-colors cursor-pointer ${
                includeExerciseGifs
                  ? 'bg-blue-500/20 text-blue-400 border-blue-500/40 shadow-2xs'
                  : 'bg-[var(--surface-2,#2c2c2e)] text-[var(--label-2)] border-[var(--sep)] hover:bg-white/5'
              }`}
              title="نمایش یا عدم نمایش گیف متحرک حرکات در جدول برنامه"
            >
              <Icon name="sparkles" size={11} className={includeExerciseGifs ? 'text-blue-400' : ''} />
              <span>گیف حرکات{includeExerciseGifs ? ' (فعال)' : ''}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowConfigPanel(prev => !prev)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] sm:text-[11px] font-bold border transition-colors cursor-pointer ${
                showConfigPanel
                  ? 'bg-blue-500/20 text-blue-400 border-blue-500/40'
                  : 'bg-[var(--surface-2,#2c2c2e)] text-[var(--label)] border-[var(--sep)] hover:bg-white/5'
              }`}
              title="تنظیمات بخش‌ها، لوگو و تم رنگی"
            >
              <Icon name="adjustments" size={11} />
              <span>شخصی‌سازی سند</span>
            </button>

            <button
              type="button"
              onClick={handleCopyText}
              className="p-1 rounded-lg text-[var(--label-2)] hover:text-white bg-[var(--surface-2,#2c2c2e)] border border-[var(--sep)] hover:bg-white/5 cursor-pointer transition-colors"
              title={copied ? 'متن کپی شد' : 'کپی متن'}
              aria-label="کپی متن"
            >
              <Icon name={copied ? 'check' : 'copy'} size={12} className={copied ? 'text-emerald-500' : ''} />
            </button>

            <button
              type="button"
              onClick={handleNativeShare}
              className="p-1 rounded-lg text-blue-400 bg-blue-500/15 border border-blue-500/30 hover:bg-blue-500/25 cursor-pointer"
              title="اشتراک گذاری"
              aria-label="اشتراک گذاری"
            >
              <Icon name="share" size={12} />
            </button>
          </div>
        </div>
      </div>

        {/* Customization & Settings Panel (Expandable, Non-printable) */}
        {showConfigPanel && (
          <div className="p-4 bg-[var(--surface-2,#2c2c2e)] border-b border-[var(--sep)] print:hidden space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2 font-black text-blue-400">
              <span className="flex items-center gap-1.5">
                <Icon name="sliders" size={14} />
                <span>شخصی‌سازی سربرگ، لوگوی اختصاصی، تم رنگی و بخش‌های خروجی</span>
              </span>
              <span className="text-[10.5px] opacity-75 font-normal">
                تغییرات فوراً در پیش‌نمایش چاپی اعمال می‌شوند
              </span>
            </div>

            {/* Theme & Density in Drawer (for mobile / detailed access) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2 border-b border-[var(--sep)]">
              <div>
                <span className="text-[10.5px] font-bold block opacity-80 mb-1.5">تم رنگی سند چاپی:</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {Object.values(THEME_PALETTES).map(pal => (
                    <button
                      key={pal.id}
                      type="button"
                      onClick={() => setSelectedThemeId(pal.id)}
                      className={`flex items-center gap-2 p-1.5 rounded-xl border text-[11px] font-bold cursor-pointer transition-all ${
                        selectedThemeId === pal.id
                          ? 'bg-blue-500/15 border-blue-500 text-blue-400'
                          : 'bg-[var(--surface)] border-[var(--sep)] text-[var(--label-2)] hover:bg-white/5'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: pal.primaryColor }} />
                      <span className="truncate">{pal.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10.5px] font-bold block opacity-80 mb-1.5">تراکم تایپوگرافی و فیت‌شدن در کاغذ:</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'compact', label: 'تک‌صفحه (فشرده)', desc: 'فیت شدن در ۱ صفحه' },
                    { id: 'standard', label: 'استاندارد', desc: 'خوانایی متوازن' },
                    { id: 'spacious', label: 'درشت و خوانا', desc: 'مناسب فولدر' },
                  ].map(d => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDensity(d.id)}
                      className={`p-1.5 rounded-xl border text-center cursor-pointer transition-all ${
                        density === d.id
                          ? 'bg-blue-500/15 border-blue-500 text-blue-400 font-black'
                          : 'bg-[var(--surface)] border-[var(--sep)] text-[var(--label-2)] hover:bg-white/5'
                      }`}
                    >
                      <div className="text-[11px]">{d.label}</div>
                      <div className="text-[9px] opacity-60 mt-0.5">{d.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Section Checkboxes */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold block opacity-80">انتخاب بخش‌های مورد نظر در سند چاپی:</span>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'برنامه تمرین', val: includeWorkouts, set: setIncludeWorkouts, icon: 'dumbbell' },
                  { label: 'گیف و تصویر حرکات', val: includeExerciseGifs, set: setIncludeExerciseGifs, icon: 'sparkles' },
                  { label: 'آنالیز حجم عضلات', val: includeVolumeStats, set: setIncludeVolumeStats, icon: 'chart-bar' },
                  { label: 'راهنمای شدت RPE', val: includeRpeGuide, set: setIncludeRpeGuide, icon: 'bolt' },
                  { label: 'رژیم غذایی و وعده‌ها', val: includeDiet, set: setIncludeDiet, icon: 'apple' },
                  { label: 'هیدراتاسیون و آب', val: includeHydration, set: setIncludeHydration, icon: 'sparkles' },
                  { label: 'مکمل‌های ورزشی', val: includeSupplements, set: setIncludeSupplements, icon: 'sparkles' },
                  { label: 'مشخصات بیومتریک', val: includeBiometrics, set: setIncludeBiometrics, icon: 'user' },
                  { label: 'سربرگ و لوگو', val: includeBranding, set: setIncludeBranding, icon: 'badge-check' },
                  { label: 'QR استعلام اصالت', val: includeQrCode, set: setIncludeQrCode, icon: 'qr' },
                  { label: 'مهر و امضای مربی', val: includeSignature, set: setIncludeSignature, icon: 'pencil' },
                ].map((sec, sIdx) => (
                  <label
                    key={sIdx}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border cursor-pointer select-none transition-all ${
                      sec.val
                        ? 'bg-blue-500/15 border-blue-500/40 text-blue-400 font-bold'
                        : 'bg-[var(--surface,#1c1c1e)] border-[var(--sep)] text-[var(--label-3)] opacity-60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={sec.val}
                      onChange={e => sec.set(e.target.checked)}
                      className="accent-blue-500"
                    />
                    <Icon name={sec.icon} size={12} />
                    <span>{sec.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Brand Fields & Logo / Stamp */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
              <div>
                <label className="block text-[10px] opacity-75 mb-1 font-bold">نام باشگاه / برند:</label>
                <input
                  type="text"
                  value={docGymName}
                  onChange={e => setDocGymName(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-blue-500"
                  placeholder="نام برند یا باشگاه"
                />
              </div>

              <div>
                <label className="block text-[10px] opacity-75 mb-1 font-bold">نام مربی / صادرکننده:</label>
                <input
                  type="text"
                  value={docCoachName}
                  onChange={e => setDocCoachName(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-blue-500"
                  placeholder="نام مربی یا مؤلف"
                />
              </div>

              <div>
                <label className="block text-[10px] opacity-75 mb-1 font-bold">لوگوی اختصاصی باشگاه:</label>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] hover:bg-white/5 text-[11px] font-bold text-center cursor-pointer truncate"
                  >
                    {customLogoUrl ? 'تغییر لوگو' : 'آپلود لوگو (PNG/JPG)'}
                  </button>
                  {customLogoUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      title="حذف لوگو و بازگشت به پیش‌فرض"
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] opacity-75 mb-1 font-bold">مهر / امضای دیجیتال:</label>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={stampInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleStampUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => stampInputRef.current?.click()}
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] hover:bg-white/5 text-[11px] font-bold text-center cursor-pointer truncate"
                  >
                    {customStampUrl ? 'تغییر فایل مهر' : 'آپلود عکس مهر/امضا'}
                  </button>
                  {customStampUrl && (
                    <button
                      type="button"
                      onClick={() => setCustomStampUrl(null)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      title="حذف مهر اختصاصی"
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Optional Diet Day Filter */}
            {includeDiet && normalizedWeeklyDays.length > 1 && (
              <div className="flex items-center gap-2 pt-1 border-t border-[var(--sep)]">
                <span className="text-[10.5px] opacity-80 font-bold shrink-0">روز رژیم در خروجی:</span>
                <div className="flex items-center gap-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setSelectedDietDayKey('all')}
                    className={`px-2 py-1 rounded-md text-[10.5px] font-bold cursor-pointer transition-colors ${
                      selectedDietDayKey === 'all'
                        ? 'bg-blue-600 text-white'
                        : 'bg-[var(--surface)] text-[var(--label)] hover:bg-white/5'
                    }`}
                  >
                    کل هفته ({toPersianDigits(normalizedWeeklyDays.length)} روز)
                  </button>
                  {normalizedWeeklyDays.map(d => (
                    <button
                      key={d.dayIndex}
                      type="button"
                      onClick={() => setSelectedDietDayKey(String(d.dayIndex))}
                      className={`px-2 py-1 rounded-md text-[10.5px] font-bold cursor-pointer transition-colors ${
                        selectedDietDayKey === String(d.dayIndex)
                          ? 'bg-blue-600 text-white'
                          : 'bg-[var(--surface)] text-[var(--label)] hover:bg-white/5'
                      }`}
                    >
                      {d.dayName}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Scrollable Document Canvas Viewport */}
        <div className="flex-1 overflow-y-auto p-0 sm:p-5 md:p-8 bg-white sm:bg-neutral-200/70 dark:sm:bg-neutral-900 flex justify-center print:p-0 print:m-0 print:bg-white print:overflow-visible">
          <div
            id="biopod-plan-printable-canvas"
            className={`${densityStyles.padding} ${densityStyles.gap} ${densityStyles.fontSize} w-full max-w-4xl bg-white text-neutral-900 sm:shadow-xl sm:rounded-2xl rounded-none select-text relative pb-16 sm:pb-8 print:p-0 print:m-0 print:bg-white print:text-neutral-900 print:shadow-none print:max-w-none print:rounded-none`}
            dir="rtl"
            style={{
              fontFamily: 'Vazirmatn, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            }}
          >
          {/* Top Luxury Gradient Accent Bar */}
          <div
            className="h-2 w-full rounded-full mb-3 print:h-2.5 print:mb-4 shadow-xs"
            style={{
              background: `linear-gradient(90deg, ${theme.primaryColor}, ${theme.primaryBorder}, #f59e0b, #10b981)`,
            }}
          />

          {/* Printable Watermark Background */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.02] flex items-center justify-center print:opacity-[0.025]"
            aria-hidden="true"
          >
            <BioPodLogo size={520} interactive={false} />
          </div>

          {/* Printable CSS Rules Inject */}
          <style>{`
            @media print {
              @page {
                size: A4 portrait;
                margin: 8mm 10mm 8mm 10mm;
              }
              body, html {
                background: #ffffff !important;
                color: #111827 !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              .print\\:hidden {
                display: none !important;
              }
              .print-break-inside-avoid {
                break-inside: avoid !important;
                page-break-inside: avoid !important;
              }
              tr {
                break-inside: avoid !important;
                page-break-inside: avoid !important;
              }
              table {
                break-inside: auto !important;
              }
              .print-border-clean {
                border-color: #e5e7eb !important;
              }
              .print-bg-strip {
                background-color: #f9fafb !important;
              }
            }
          `}</style>

          {/* 1. Official Club & Coach Letterhead */}
          {includeBranding && (
            <div
              className={`border-b-2 pb-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 print-break-inside-avoid`}
              style={{ borderColor: theme.primaryColor }}
            >
              <div className="flex items-center gap-3 sm:gap-3.5">
                {customLogoUrl ? (
                  <img
                    src={customLogoUrl}
                    alt="Brand Logo"
                    className="w-13 h-13 sm:w-16 sm:h-16 object-contain rounded-2xl border border-neutral-200 shadow-xs"
                  />
                ) : (
                  <BioPodLogo size={52} interactive={false} />
                )}
                <div className="space-y-0.5">
                  <div
                    className={`${densityStyles.titleSize} font-black tracking-tight`}
                    style={{ color: theme.primaryColor }}
                  >
                    {docGymName}
                  </div>
                  <div className="text-[11px] sm:text-[11.5px] font-bold text-neutral-700">
                    {docSubtitle}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-neutral-500">
                    صادرکننده و ناظر فنی: <b className="font-extrabold text-neutral-900">{docCoachName}</b>
                    {coachPhone && <span className="mr-2">| تماس و مشاوره: {coachPhone}</span>}
                  </div>
                </div>
              </div>

              {/* Right Side: QR Code + Certificate Details */}
              <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-neutral-100">
                <div className="text-left text-[10.5px] sm:text-[11px] space-y-0.5 sm:space-y-1 font-mono text-neutral-600">
                  <div>تاریخ صدور: <b className="font-bold text-neutral-900">{todayJalali}</b></div>
                  <div>کد شناسه پرونده: <b className="font-bold text-neutral-900">{docCode}</b></div>
                  <div className="text-[9.5px] sm:text-[10px] font-bold text-emerald-600">
                    اعتبار دوره: {cycleDuration}
                  </div>
                </div>

                {includeQrCode && (
                  <div className="p-1 rounded-xl border border-neutral-200 bg-neutral-50 text-center shrink-0 shadow-2xs">
                    <QrCanvas
                      value={`https://biopod.app/verify/plan/${docCode}?t=${Date.now()}`}
                      size={46}
                      className="rounded-lg"
                    />
                    <div className="text-[7.5px] font-mono text-neutral-400 mt-0.5 font-bold">
                      استعلام اصالت
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. Trainee Demographics & Biometrics Strip */}
          {includeBiometrics && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-neutral-50 border border-neutral-200 print-break-inside-avoid text-[11px] shadow-2xs">
              <div className="p-1.5 rounded-lg bg-white/70 border border-neutral-200/60">
                <span className="text-neutral-500 block text-[10px] font-medium">نام ورزشکار:</span>
                <span className="font-extrabold text-xs text-neutral-900">{targetPerson?.name || 'شاگرد اختصاصی'}</span>
              </div>
              <div className="p-1.5 rounded-lg bg-white/70 border border-neutral-200/60">
                <span className="text-neutral-500 block text-[10px] font-medium">سن و جنسیت:</span>
                <span className="font-bold text-neutral-800">
                  {toPersianDigits(targetPerson?.age || 26)} سال ({targetPerson?.gender === 'female' ? 'بانو' : 'آقا'})
                </span>
              </div>
              <div className="p-1.5 rounded-lg bg-white/70 border border-neutral-200/60">
                <span className="text-neutral-500 block text-[10px] font-medium">وزن و درصد چربی:</span>
                <span className="font-mono font-bold text-neutral-800">
                  {toPersianDigits(targetPerson?.weightKg || 75)} kg
                  {targetPerson?.bodyFatPct ? ` (٪${toPersianDigits(targetPerson.bodyFatPct)})` : ''}
                </span>
              </div>
              <div className="p-1.5 rounded-lg bg-white/70 border border-neutral-200/60">
                <span className="text-neutral-500 block text-[10px] font-medium">هدف پروتکل:</span>
                <span className="font-bold" style={{ color: theme.primaryColor }}>
                  {targetPerson?.goal || 'هایپرتروفی و توان بیشینه'}
                </span>
              </div>
              {targetPerson?.medicalNotes && (
                <div className="col-span-2 sm:col-span-4 p-2 rounded-lg bg-rose-50 border border-rose-200/80 text-[10.5px] text-rose-800 flex items-center gap-1.5">
                  <Icon name="shield-exclamation" size={14} className="shrink-0 text-rose-600" />
                  <span className="font-bold">ملاحظات مفصلی و آسیب‌دیدگی:</span>
                  <span>{targetPerson.medicalNotes}</span>
                </div>
              )}
            </div>
          )}

          {/* 3. Workout Routines & Muscle Volume Section */}
          {includeWorkouts && effectiveRoutines.length > 0 && (
            <div className="space-y-3.5">
              <div
                className="flex items-center justify-between border-b-2 pb-1.5 font-black text-sm print-break-inside-avoid"
                style={{ borderColor: theme.primaryColor, color: theme.primaryColor }}
              >
                <div className="flex items-center gap-2">
                  <Icon name="dumbbell" size={17} />
                  <span>جدول زمان‌بندی و پروتکل حرکات تمرینی ({toPersianDigits(effectiveRoutines.length)} جلسه)</span>
                </div>
                <span className="text-[10px] font-mono opacity-80 font-normal">
                  سیستم RPE/RIR و کنترل فاز منفی
                </span>
              </div>

              {/* Muscle Volume Breakdown Strip */}
              {includeVolumeStats && muscleVolumeSummary.length > 0 && (
                <div className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50/70 print-break-inside-avoid space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-neutral-600">
                    <span className="flex items-center gap-1">
                      <Icon name="chart-bar" size={12} />
                      <span>توزیع حجم هفتگی ست‌ها در عضلات (Weekly Volume Distribution):</span>
                    </span>
                    <span className="font-mono text-neutral-400">
                      مجموع ست‌ها: {toPersianDigits(muscleVolumeSummary.reduce((acc, [_, s]) => acc + s, 0))} ست
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {muscleVolumeSummary.map(([mName, sets]) => (
                      <span
                        key={mName}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-neutral-200 text-[10px] font-bold text-neutral-800 shadow-2xs"
                      >
                        <span>{mName.replace(/_/g, ' ')}:</span>
                        <span className="font-mono font-extrabold" style={{ color: theme.primaryColor }}>
                          {toPersianDigits(sets)} ست
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Routine Tables */}
              <div className="space-y-3.5">
                {effectiveRoutines.map((routine, rIdx) => {
                  const exercises = routine.exercises || routine.ex || []
                  return (
                    <div
                      key={routine.id || rIdx}
                      className="rounded-xl border border-neutral-200 overflow-hidden print-break-inside-avoid shadow-2xs"
                    >
                      <div className="bg-neutral-100 px-3.5 py-2 font-bold flex items-center justify-between text-xs text-neutral-900 border-b border-neutral-200">
                        <span className="flex items-center gap-2 font-black">
                          <span
                            className="w-5 h-5 rounded-md text-white flex items-center justify-center text-[10px] font-mono shadow-xs"
                            style={{ backgroundColor: theme.primaryColor }}
                          >
                            {toPersianDigits(rIdx + 1)}
                          </span>
                          <span>{routine.name || `جلسه تمرینی ${toPersianDigits(rIdx + 1)}`}</span>
                        </span>
                        <span className="text-[11px] text-neutral-500 font-mono">
                          {toPersianDigits(exercises.length)} حرکت
                        </span>
                      </div>

                      {/* Responsive horizontal scroll wrapper for mobile screens */}
                      <div className="overflow-x-auto -mx-0.5 px-0.5 print:overflow-visible print:m-0 print:p-0">
                        <table className="w-full text-right border-collapse min-w-[580px] sm:min-w-full">
                          <thead>
                            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 text-[10.5px]">
                              <th className={`${densityStyles.tableCellPadding} font-bold w-8 text-center`}>#</th>
                              <th className={`${densityStyles.tableCellPadding} font-bold`}>نام حرکت تمرینی</th>
                              <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>ست</th>
                              <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>تکرار</th>
                              <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>RPE / شدت</th>
                              <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>استراحت</th>
                              <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>سوپرست</th>
                              <th className={`${densityStyles.tableCellPadding} font-bold`}>نکات اجرای تکنیک و تمپو</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-200">
                            {exercises.map((ex, eIdx) => {
                              const superset = ex.supersetGroup || ex.sg
                              const media = includeExerciseGifs ? resolveExerciseMedia(ex) : null
                              return (
                                <tr key={eIdx} className="hover:bg-neutral-50/60 transition-colors">
                                  <td className={`${densityStyles.tableCellPadding} font-mono text-center text-neutral-500`}>
                                    <span className="w-5 h-5 inline-flex items-center justify-center rounded-full bg-neutral-100 text-[10px]">
                                      {toPersianDigits(eIdx + 1)}
                                    </span>
                                  </td>
                                  <td className={`${densityStyles.tableCellPadding} font-bold text-neutral-900`}>
                                    <div className="flex items-center gap-2.5">
                                      {includeExerciseGifs && (
                                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0 flex items-center justify-center shadow-2xs">
                                          {media?.gif ? (
                                            isVideoSrc(media.gif) ? (
                                              <>
                                                <video
                                                  src={media.gif}
                                                  poster={media.img || undefined}
                                                  autoPlay
                                                  muted
                                                  loop
                                                  playsInline
                                                  className="w-full h-full object-cover print:hidden"
                                                />
                                                {media.img && (
                                                  <img
                                                    src={media.img}
                                                    alt={ex.name}
                                                    className="w-full h-full object-cover hidden print:block"
                                                    loading="lazy"
                                                  />
                                                )}
                                              </>
                                            ) : (
                                              <img
                                                src={media.gif}
                                                alt={ex.name}
                                                className="w-full h-full object-cover"
                                                loading="lazy"
                                              />
                                            )
                                          ) : media?.img ? (
                                            <img
                                              src={media.img}
                                              alt={ex.name}
                                              className="w-full h-full object-cover"
                                              loading="lazy"
                                            />
                                          ) : (
                                            <Icon name="dumbbell" size={16} className="text-neutral-400" />
                                          )}
                                        </div>
                                      )}
                                      <div className="min-w-0">
                                        <div className="font-extrabold text-[11.5px] text-neutral-900 leading-snug">{ex.name}</div>
                                        {ex.secondaryMuscle && (
                                          <div className="text-[9.5px] text-neutral-400 font-normal">
                                            عضله هدف: {ex.secondaryMuscle}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                  <td className={`${densityStyles.tableCellPadding} text-center`}>
                                    <span className="px-2 py-0.5 rounded-md bg-neutral-100 font-mono font-black text-neutral-900 text-xs">
                                      {toPersianDigits(ex.sets || 3)}
                                    </span>
                                  </td>
                                  <td className={`${densityStyles.tableCellPadding} text-center`}>
                                    <span className="px-2 py-0.5 rounded-md bg-neutral-100 font-mono font-bold text-neutral-900 text-xs">
                                      {toPersianDigits(ex.reps || 10)}
                                    </span>
                                  </td>
                                  <td className={`${densityStyles.tableCellPadding} text-center`}>
                                    <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-800 border border-amber-500/20 font-mono font-bold text-[10.5px]">
                                      {toPersianDigits(ex.rpe || 8)}
                                    </span>
                                  </td>
                                  <td className={`${densityStyles.tableCellPadding} text-center`}>
                                    <span className="px-1.5 py-0.5 rounded-md bg-blue-500/10 text-blue-700 font-mono text-[10.5px]">
                                      {toPersianDigits(ex.restSec || 60)}s
                                    </span>
                                  </td>
                                  <td className={`${densityStyles.tableCellPadding} text-center`}>
                                    {superset ? (
                                      <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 font-bold text-[10px] border border-purple-200">
                                        {superset}
                                      </span>
                                    ) : (
                                      <span className="text-neutral-300">–</span>
                                    )}
                                  </td>
                                  <td className={`${densityStyles.tableCellPadding} text-[10px] text-neutral-600`}>
                                    {ex.notes || ex.note || ex.cue || 'کنترل فاز منفی (۲ ثانیه) و مکث در انقباض قله'}
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                      <div className="sm:hidden text-[8.5px] text-neutral-400 font-mono text-center py-1 bg-neutral-50/50 border-t border-neutral-100 print:hidden">
                        ← جهت مشاهده تمام ستون‌ها به چپ بکشید →
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* RPE & Intensity Quick Guide */}
              {includeRpeGuide && (
                <div className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50/80 text-[10px] text-neutral-600 flex items-center justify-between flex-wrap gap-2 print-break-inside-avoid">
                  <div className="flex items-center gap-1.5 font-bold text-neutral-800">
                    <Icon name="bolt" size={13} className="text-amber-500" />
                    <span>راهنمای شاخص RPE (شدت تمرین):</span>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap font-mono">
                    <span><b>RPE 8:</b> ۲ تکرار تا ناتوانی (۲ RIR)</span>
                    <span><b>RPE 8.5:</b> ۱ تا ۲ تکرار تا ناتوانی</span>
                    <span><b>RPE 9:</b> ۱ تکرار تا ناتوانی قطعی (۱ RIR)</span>
                    <span><b>RPE 10:</b> نهایت توان، بدون امکان تکرار بیشتر</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. Nutrition & Meal Breakdown Section */}
          {includeDiet && (normalizedWeeklyDays.length > 0 || nutrition) && (
            <div className="space-y-3.5 pt-1">
              <div
                className="flex items-center justify-between border-b-2 pb-1.5 font-black text-sm print-break-inside-avoid"
                style={{ borderColor: theme.primaryColor, color: theme.primaryColor }}
              >
                <div className="flex items-center gap-2">
                  <Icon name="apple" size={17} />
                  <span>برنامه غذایی روزانه، اهداف درشت‌مغذی‌ها و جزئیات وعده‌ها</span>
                </div>
                <span className="text-[10px] font-mono opacity-80 font-normal">
                  ماکروشمار بیوپاد
                </span>
              </div>

              {/* Macro Summary Tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center print-break-inside-avoid">
                <div className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50">
                  <span className="text-[10px] text-neutral-500 block">انرژی کل روزانه</span>
                  <span className="font-mono font-black text-sm" style={{ color: theme.primaryColor }}>
                    {toPersianDigits(nutrition?.targetCalories || normalizedWeeklyDays[0]?.targetKcal || 2200)} kcal
                  </span>
                </div>
                <div className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50">
                  <span className="text-[10px] text-neutral-500 block">پروتئین خالص</span>
                  <span className="font-mono font-black text-sm text-rose-600">
                    {toPersianDigits(nutrition?.proteinGrams || normalizedWeeklyDays[0]?.proteinGrams || 150)}g
                  </span>
                </div>
                <div className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50">
                  <span className="text-[10px] text-neutral-500 block">کربوهیدرات پیچیده</span>
                  <span className="font-mono font-black text-sm text-amber-600">
                    {toPersianDigits(nutrition?.carbsGrams || normalizedWeeklyDays[0]?.carbsGrams || 240)}g
                  </span>
                </div>
                <div className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50">
                  <span className="text-[10px] text-neutral-500 block">چربی مفید</span>
                  <span className="font-mono font-black text-sm text-blue-600">
                    {toPersianDigits(nutrition?.fatsGrams || normalizedWeeklyDays[0]?.fatGrams || 60)}g
                  </span>
                </div>
                <div className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50">
                  <span className="text-[10px] text-neutral-500 block">آب هیدراتاسیون</span>
                  <span className="font-mono font-black text-sm text-blue-700">
                    {toPersianDigits(nutrition?.waterTargetLiters || 3)} لیتر
                  </span>
                </div>
              </div>

              {/* Hydration Guidance Protocol */}
              {includeHydration && (
                <div className="p-2.5 rounded-xl border border-blue-200/80 bg-blue-50/40 text-[10.5px] text-blue-900 flex items-center justify-between flex-wrap gap-2 print-break-inside-avoid">
                  <div className="flex items-center gap-1.5 font-bold">
                    <Icon name="sparkles" size={13} className="text-blue-600" />
                    <span>برنامه هیدراتاسیون و نوشیدن آب:</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[10px] text-neutral-700 flex-wrap">
                    <span>💧 ۵۰۰ml ناشتا صبح</span>
                    <span>💧 ۱۰۰۰ml حین تمرین</span>
                    <span>💧 ۵۰۰ml بلافاصله بعد تمرین</span>
                    <span>💧 ۱۰۰۰ml تا پایان شب</span>
                  </div>
                </div>
              )}

              {/* Detailed Meals Table for Displayed Days */}
              {normalizedWeeklyDays
                .filter(d => selectedDietDayKey === 'all' || String(d.dayIndex) === selectedDietDayKey)
                .map((d, dIdx) => {
                  const mealEntries = Object.entries(d.meals || {}).filter(([_, items]) => Array.isArray(items) && items.length > 0)
                  return (
                    <div
                      key={d.dayIndex ?? dIdx}
                      className="rounded-xl border border-neutral-200 overflow-hidden print-break-inside-avoid space-y-0"
                    >
                      <div className="bg-emerald-50/80 px-3.5 py-2 font-bold flex items-center justify-between text-xs text-emerald-950 border-b border-emerald-200">
                        <span className="flex items-center gap-2 font-black">
                          <Icon name="calendar" size={13} />
                          <span>{d.dayName}</span>
                          {d.isRestDay && (
                            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                              روز استراحت
                            </span>
                          )}
                        </span>
                        <div className="flex items-center gap-3 text-[11px] font-mono text-emerald-900">
                          <span>کالری: <b>{toPersianDigits(d.targetKcal)} kcal</b></span>
                          <span>پروتئین: <b>{toPersianDigits(d.proteinGrams)}g</b></span>
                        </div>
                      </div>

                      {mealEntries.length > 0 ? (
                        <div className="p-3 space-y-3 bg-white">
                          {mealEntries.map(([slotKey, items]) => (
                            <div key={slotKey} className="border border-neutral-200 rounded-lg overflow-hidden">
                              <div className="bg-neutral-100 px-3 py-1.5 font-bold text-[11px] text-neutral-800 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="font-black text-neutral-900">
                                    {MEAL_LABELS[slotKey] || slotKey}
                                  </span>
                                  {MEAL_TIME_HINTS[slotKey] && (
                                    <span className="text-[9.5px] font-mono text-neutral-500 font-normal">
                                      (زمان بهینه: {MEAL_TIME_HINTS[slotKey]})
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] text-neutral-500 font-mono">
                                  {toPersianDigits(items.length)} قلم غذا
                                </span>
                              </div>
                              <div className="overflow-x-auto -mx-0.5 px-0.5 print:overflow-visible print:m-0 print:p-0">
                                <table className="w-full text-right border-collapse min-w-[500px] sm:min-w-full">
                                  <thead>
                                    <tr className="bg-neutral-50/70 border-b border-neutral-200 text-neutral-500 text-[10px]">
                                      <th className={`${densityStyles.tableCellPadding} font-bold`}>نام ماده غذایی</th>
                                      <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>مقدار / واحد</th>
                                      <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>کالری (kcal)</th>
                                      <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>پروتئین (g)</th>
                                      <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>کربوهیدرات (g)</th>
                                      <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>چربی (g)</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-neutral-100">
                                    {items.map((it, itIdx) => (
                                      <tr key={itIdx} className="hover:bg-neutral-50/50">
                                        <td className={`${densityStyles.tableCellPadding} font-bold text-neutral-900`}>{it.name}</td>
                                        <td className={`${densityStyles.tableCellPadding} font-mono text-center text-neutral-700`}>
                                          {it.portion || (it.grams ? `${toPersianDigits(it.grams)} گرم` : '۱ سهم')}
                                        </td>
                                        <td className={`${densityStyles.tableCellPadding} font-mono text-center font-bold text-neutral-900`}>
                                          {toPersianDigits(Math.round(it.calories || 0))}
                                        </td>
                                        <td className={`${densityStyles.tableCellPadding} font-mono text-center text-rose-600`}>
                                          {toPersianDigits(Math.round(it.protein || 0))}
                                        </td>
                                        <td className={`${densityStyles.tableCellPadding} font-mono text-center text-amber-600`}>
                                          {toPersianDigits(Math.round(it.carbs || 0))}
                                        </td>
                                        <td className={`${densityStyles.tableCellPadding} font-mono text-center text-blue-600`}>
                                          {toPersianDigits(Math.round(it.fat || 0))}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-3 text-[11px] text-neutral-500 italic bg-neutral-50/40">
                          دستور تغذیه‌ای طبق ماکروهای تعیین‌شده رعایت گردد.
                        </div>
                      )}
                    </div>
                  )
                })}
            </div>
          )}

          {/* 5. Supplements Prescription Table */}
          {includeSupplements && effectiveSupplements.length > 0 && (
            <div className="space-y-3 pt-1 print-break-inside-avoid">
              <div
                className="flex items-center justify-between border-b-2 pb-1.5 font-black text-sm"
                style={{ borderColor: theme.primaryColor, color: theme.primaryColor }}
              >
                <div className="flex items-center gap-2">
                  <Icon name="sparkles" size={17} />
                  <span>پروتکل و نسخه مکمل‌های تخصصی ورزشی ({toPersianDigits(effectiveSupplements.length)} قلم)</span>
                </div>
                <span className="text-[10px] font-mono opacity-80 font-normal">
                  زمان‌بندی بیولوژیک جذب
                </span>
              </div>

              <div className="rounded-xl border border-neutral-200 overflow-hidden shadow-2xs">
                <div className="overflow-x-auto -mx-0.5 px-0.5 print:overflow-visible print:m-0 print:p-0">
                  <table className="w-full text-right border-collapse min-w-[540px] sm:min-w-full">
                    <thead>
                      <tr className="bg-neutral-100 border-b border-neutral-200 text-neutral-900 font-black text-[10.5px]">
                        <th className={`${densityStyles.tableCellPadding} text-center w-7`}>#</th>
                        <th className={`${densityStyles.tableCellPadding}`}>نام مکمل ورزشی / ویتامین</th>
                        <th className={`${densityStyles.tableCellPadding} text-center`}>دوز مصرفی</th>
                        <th className={`${densityStyles.tableCellPadding} text-center`}>زمان‌بندی دقیق مصرف</th>
                        <th className={`${densityStyles.tableCellPadding}`}>دستورالعمل و نحوه مصرف</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {effectiveSupplements.map((sup, sIdx) => (
                        <tr key={sIdx} className="hover:bg-neutral-50">
                          <td className={`${densityStyles.tableCellPadding} font-mono text-center font-bold text-neutral-500`}>
                            {toPersianDigits(sIdx + 1)}
                          </td>
                          <td className={`${densityStyles.tableCellPadding} font-black text-neutral-900`}>
                            <div>{sup.name}</div>
                            {sup.category && (
                              <span className="text-[9.5px] text-neutral-400 font-normal">
                                دسته‌بندی: {sup.category}
                              </span>
                            )}
                          </td>
                          <td className={`${densityStyles.tableCellPadding} font-mono text-center font-bold`} style={{ color: theme.primaryColor }}>
                            {sup.dosage || sup.dose || 'استاندارد'}
                          </td>
                          <td className={`${densityStyles.tableCellPadding} py-2 px-3 text-center font-bold text-neutral-800`}>
                            {sup.timing || 'همراه وعده غذایی'}
                          </td>
                          <td className={`${densityStyles.tableCellPadding} py-2 px-3 text-[10.5px] text-neutral-600`}>
                            {sup.method || 'همراه با یک لیوان آب خنک'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 6. Medical Safety Advice & Coach Signature / Official Stamp */}
          {includeSignature && (
            <div className="border-t-2 border-neutral-300 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print-break-inside-avoid">
              <div className="space-y-1 text-[10.5px] text-neutral-600 max-w-lg">
                <div className="font-extrabold text-neutral-800 flex items-center gap-1.5">
                  <Icon name="shield-check" size={14} className="text-emerald-600" />
                  <span>توصیه‌های ایمنی و سلامت فیزیولوژیک:</span>
                </div>
                <div>
                  ۱. گرم‌کردن سیستم مفصلی و قلبی‌عروقی پیش از شروع ست‌های سنگین الزامی است.
                </div>
                <div>
                  ۲. در صورت بروز هرگونه احساس درد مفصلی حاد یا افت فشار، فوراً تمرین را متوقف و به مربی اطلاع دهید.
                </div>
                <div>
                  ۳. هیدراتاسیون مداوم در حین تمرین و خواب باکیفیت (۷ الی ۸ ساعت) ضامن اثربخشی این پروتکل است.
                </div>
              </div>

              {/* Official Stamp & Sign Box */}
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto justify-center sm:justify-end">
                {/* Trainee Acceptance Box */}
                <div className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50/60 text-center w-full sm:w-auto min-w-[130px] space-y-1">
                  <div className="text-[9.5px] font-bold text-neutral-500">
                    امضای تعهد ورزشکار
                  </div>
                  <div className="h-8 border-b border-dashed border-neutral-300 flex items-end justify-center text-[9px] text-neutral-400">
                    محل امضا
                  </div>
                  <div className="text-[8.5px] text-neutral-400">
                    تعهد به اجرای دقیق
                  </div>
                </div>

                {/* Coach Official Stamp & Seal */}
                {customStampUrl ? (
                  <div className="p-2 rounded-xl border border-neutral-200 text-center w-full sm:w-auto">
                    <img
                      src={customStampUrl}
                      alt="مهر مربی"
                      className="w-24 h-24 object-contain mx-auto"
                    />
                    <div className="text-[9px] font-bold text-neutral-700 mt-1">{docCoachName}</div>
                  </div>
                ) : (
                  <div
                    className={`p-3 rounded-2xl border-2 border-dashed text-center w-full sm:w-auto min-w-[190px] space-y-1 ${theme.stampBorder}`}
                  >
                    <div className="text-[9px] font-bold tracking-wider uppercase opacity-80">
                      تأییدیه رسمی فدراسیونی و فنی
                    </div>
                    <div className="font-black text-sm text-neutral-900">
                      {docCoachName}
                    </div>
                    <div className="text-[9px] text-neutral-500 font-sans">
                      {coachTitle}
                    </div>
                    <div className="text-[9px] font-mono font-bold pt-0.5 text-emerald-700">
                      ✓ BioPod Verified Trainer
                    </div>
                    <div className="text-[8.5px] font-mono text-neutral-400">
                      کد ثبت: {docCode}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Document Footer */}
          <div className="border-t border-neutral-200 pt-2 flex items-center justify-between text-[9.5px] text-neutral-400 font-mono print-break-inside-avoid">
            <span>تولید شده توسط سامانه هوشمند BioPod High-Performance Platform • نسخه رسمی چاپی</span>
            <span>شناسه سند: {docCode} • تاریخ چاپ: {todayJalali}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
