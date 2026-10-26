import { useState, useRef, useMemo } from 'react'
import { toPersianDigits, formatPersianDateLong } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import BioPodLogo from '../../../../components/ui/BioPodLogo.jsx'

const MEAL_LABELS = {
  breakfast: 'صبحانه',
  morningSnack: 'میان‌وعده صبح',
  lunch: 'ناهار',
  afternoonSnack: 'میان‌وعده عصر',
  dinner: 'شام',
  snack: 'میان‌وعده',
  bedtimeSnack: 'قبل خواب',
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
  coachTitle = 'مربی رسمی فدراسیون بدنسازی و پرورش اندام',
}) {
  const fileInputRef = useRef(null)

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
  const [showConfigPanel, setShowConfigPanel] = useState(false)
  const [copied, setCopied] = useState(false)

  // Section Visibility Toggles
  const [includeWorkouts, setIncludeWorkouts] = useState(true)
  const [includeDiet, setIncludeDiet] = useState(true)
  const [includeSupplements, setIncludeSupplements] = useState(true)
  const [includeBiometrics, setIncludeBiometrics] = useState(true)
  const [includeBranding, setIncludeBranding] = useState(true)
  const [includeSignature, setIncludeSignature] = useState(true)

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

  const handleCopyText = () => {
    let text = `📋 برنامه رسمی ورزشی و تغذیه\n`
    text += `🏛 ${docGymName}\n`
    text += `👤 مربی / صادرکننده: ${docCoachName}\n`
    text += `🏋️‍♂️ ورزشکار: ${targetPerson?.name || 'ورزشکار'}\n`
    text += `📅 تاریخ صدور: ${todayJalali}\n\n`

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

    text += `\n⚠️ یادداشت: گرم‌کردن پیش از تمرین و رعایت فاز منفی حرکات ضروری است.`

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      {/* Container Card */}
      <div className="bg-[var(--surface,#ffffff)] border border-[var(--sep)] shadow-2xl rounded-2xl w-full max-w-4xl max-h-[94vh] flex flex-col font-sans text-start overflow-hidden">

        {/* Modal Top Bar (Non-printable) */}
        <div className="p-3.5 sm:p-4 border-b border-[var(--sep)] flex items-center justify-between flex-wrap gap-2 print:hidden bg-[var(--surface,#1c1c1e)] text-[var(--label,#ffffff)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-500/15 text-orange-500 flex items-center justify-center shrink-0">
              <Icon name="file" size={19} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold m-0">
                خروجی رسمی برنامه ورزشی و تغذیه (PDF & Print)
              </h3>
              <p className="text-[11px] sm:text-xs opacity-70 m-0">
                سربرگ اختصاصی با لوگوی برند، تفکیک وعده‌های رژیم، جدول تمرین و نسخه مکمل
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setShowConfigPanel(prev => !prev)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                showConfigPanel
                  ? 'bg-orange-500/20 text-orange-400 border-orange-500/40'
                  : 'bg-[var(--surface-2,#2c2c2e)] text-[var(--label)] border-[var(--sep)] hover:bg-white/5'
              }`}
              title="تنظیمات بخش‌ها و لوگوی اختصاصی"
            >
              <Icon name="adjustments" size={13} />
              <span>شخصی‌سازی سند</span>
            </button>

            <button
              type="button"
              onClick={handleCopyText}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2,#2c2c2e)] text-[var(--label)] border border-[var(--sep)] hover:bg-white/5 cursor-pointer transition-colors"
            >
              <Icon name={copied ? 'check' : 'copy'} size={13} className={copied ? 'text-emerald-500' : ''} />
              <span>{copied ? 'متن کپی شد!' : 'کپی پیام'}</span>
            </button>

            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30 hover:bg-blue-500/25 cursor-pointer"
            >
              <Icon name="share" size={13} />
              <span>اشتراک</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-orange-600 hover:bg-orange-500 text-white shadow-xs cursor-pointer transition-colors"
            >
              <Icon name="printer" size={14} />
              <span>چاپ / دانلود PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] hover:bg-white/5 cursor-pointer ml-1"
              aria-label="بستن"
            >
              <Icon name="x" size={18} />
            </button>
          </div>
        </div>

        {/* Customization & Settings Panel (Expandable, Non-printable) */}
        {showConfigPanel && (
          <div className="p-4 bg-[var(--surface-2,#2c2c2e)] border-b border-[var(--sep)] print:hidden space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2 font-black text-orange-400">
              <span className="flex items-center gap-1.5">
                <Icon name="sliders" size={14} />
                <span>شخصی‌سازی سربرگ، لوگو و بخش‌های قابل صدور</span>
              </span>
              <span className="text-[10.5px] opacity-75 font-normal">
                تغییرات فوراً در پیش‌نمایش اعمال می‌شوند
              </span>
            </div>

            {/* Section Checkboxes */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold block opacity-80">انتخاب بخش‌های مورد نظر در خروجی:</span>
              <div className="flex flex-wrap gap-2.5">
                {[
                  { label: 'برنامه تمرین', val: includeWorkouts, set: setIncludeWorkouts, icon: 'dumbbell' },
                  { label: 'رژیم غذایی و وعده‌ها', val: includeDiet, set: setIncludeDiet, icon: 'apple' },
                  { label: 'مکمل‌های ورزشی', val: includeSupplements, set: setIncludeSupplements, icon: 'sparkles' },
                  { label: 'مشخصات بیومتریک', val: includeBiometrics, set: setIncludeBiometrics, icon: 'user' },
                  { label: 'سربرگ و لوگو', val: includeBranding, set: setIncludeBranding, icon: 'badge-check' },
                  { label: 'مهر و امضای مربی', val: includeSignature, set: setIncludeSignature, icon: 'pencil' },
                ].map((sec, sIdx) => (
                  <label
                    key={sIdx}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border cursor-pointer select-none transition-all ${
                      sec.val
                        ? 'bg-orange-500/15 border-orange-500/40 text-orange-400 font-bold'
                        : 'bg-[var(--surface,#1c1c1e)] border-[var(--sep)] text-[var(--label-3)] opacity-60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={sec.val}
                      onChange={e => sec.set(e.target.checked)}
                      className="accent-orange-500"
                    />
                    <Icon name={sec.icon} size={13} />
                    <span>{sec.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Brand Fields & Logo */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
              <div>
                <label className="block text-[10px] opacity-75 mb-1 font-bold">نام باشگاه / برند:</label>
                <input
                  type="text"
                  value={docGymName}
                  onChange={e => setDocGymName(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-orange-500"
                  placeholder="نام برند یا باشگاه"
                />
              </div>

              <div>
                <label className="block text-[10px] opacity-75 mb-1 font-bold">نام مربی / صادرکننده:</label>
                <input
                  type="text"
                  value={docCoachName}
                  onChange={e => setDocCoachName(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-orange-500"
                  placeholder="نام مربی یا مؤلف"
                />
              </div>

              <div>
                <label className="block text-[10px] opacity-75 mb-1 font-bold">اعتبار و طول دوره:</label>
                <input
                  type="text"
                  value={cycleDuration}
                  onChange={e => setCycleDuration(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-orange-500"
                  placeholder="مثلاً ۴ هفته"
                />
              </div>

              <div>
                <label className="block text-[10px] opacity-75 mb-1 font-bold">لوگوی اختصاصی برند:</label>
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
                        ? 'bg-orange-500 text-white'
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
                          ? 'bg-orange-500 text-white'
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

        {/* Printable Paper Canvas */}
        <div
          id="biopod-plan-printable-canvas"
          className="p-5 sm:p-8 overflow-y-auto space-y-6 text-xs bg-white text-neutral-900 select-text print:p-0 print:m-0 print:bg-white print:text-neutral-900 print:shadow-none"
          dir="rtl"
          style={{
            fontFamily: 'Vazirmatn, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          {/* Printable CSS Rules Inject */}
          <style>{`
            @media print {
              @page {
                size: A4 portrait;
                margin: 10mm 12mm 12mm 12mm;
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
            <div className="border-b-2 border-orange-500 pb-3 flex items-center justify-between flex-wrap gap-3 print-break-inside-avoid">
              <div className="flex items-center gap-3">
                {customLogoUrl ? (
                  <img
                    src={customLogoUrl}
                    alt="Brand Logo"
                    className="w-12 h-12 sm:w-14 sm:h-14 object-contain rounded-xl border border-neutral-200"
                  />
                ) : (
                  <BioPodLogo size={46} interactive={false} />
                )}
                <div className="space-y-0.5">
                  <div className="text-base sm:text-lg font-black text-orange-600 tracking-tight">
                    {docGymName}
                  </div>
                  <div className="text-[11.5px] font-bold text-neutral-700">
                    {docSubtitle}
                  </div>
                  <div className="text-[11px] text-neutral-500">
                    صادرکننده و ناظر فنی: <b className="font-extrabold text-neutral-800">{docCoachName}</b>
                    {coachPhone && <span className="mr-2">| تماس: {coachPhone}</span>}
                  </div>
                </div>
              </div>

              <div className="text-left text-[11px] space-y-1 font-mono text-neutral-600">
                <div>تاریخ صدور: <b className="font-bold text-neutral-900">{todayJalali}</b></div>
                <div>کد پرونده: <b className="font-bold text-neutral-900">{docCode}</b></div>
                <div className="text-[10px] text-emerald-600 font-bold">
                  اعتبار دوره: {cycleDuration}
                </div>
              </div>
            </div>
          )}

          {/* 2. Trainee Demographics & Biometrics Strip */}
          {includeBiometrics && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-neutral-50 border border-neutral-200 print-break-inside-avoid text-[11px]">
              <div>
                <span className="text-neutral-500 block text-[10px]">نام ورزشکار:</span>
                <span className="font-extrabold text-xs text-neutral-900">{targetPerson?.name || 'شاگرد اختصاصی'}</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px]">سن و جنسیت:</span>
                <span className="font-bold text-neutral-800">
                  {toPersianDigits(targetPerson?.age || 26)} سال ({targetPerson?.gender === 'female' ? 'بانو' : 'آقا'})
                </span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px]">وزن و درصد چربی:</span>
                <span className="font-mono font-bold text-neutral-800">
                  {toPersianDigits(targetPerson?.weightKg || 75)} kg
                  {targetPerson?.bodyFatPct ? ` (٪${toPersianDigits(targetPerson.bodyFatPct)})` : ''}
                </span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px]">هدف پروتکل:</span>
                <span className="font-bold text-orange-600">{targetPerson?.goal || 'هایپرتروفی و توان بیشینه'}</span>
              </div>
              {targetPerson?.medicalNotes && (
                <div className="col-span-2 sm:col-span-4 pt-1.5 border-t border-neutral-200/80 text-[10.5px] text-rose-700 flex items-center gap-1.5">
                  <span className="font-bold">ملاحظات و آسیب‌دیدگی:</span>
                  <span>{targetPerson.medicalNotes}</span>
                </div>
              )}
            </div>
          )}

          {/* 3. Workout Routines Table */}
          {includeWorkouts && effectiveRoutines.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b-2 border-orange-500 pb-1.5 font-black text-sm text-orange-600 print-break-inside-avoid">
                <Icon name="dumbbell" size={17} />
                <span>جدول زمان‌بندی و پروتکل حرکات تمرینی ({toPersianDigits(effectiveRoutines.length)} جلسه)</span>
              </div>

              <div className="space-y-4">
                {effectiveRoutines.map((routine, rIdx) => {
                  const exercises = routine.exercises || routine.ex || []
                  return (
                    <div
                      key={routine.id || rIdx}
                      className="rounded-xl border border-neutral-200 overflow-hidden print-break-inside-avoid"
                    >
                      <div className="bg-neutral-100 px-3.5 py-2 font-bold flex items-center justify-between text-xs text-neutral-900 border-b border-neutral-200">
                        <span className="flex items-center gap-2 font-black">
                          <span className="w-5 h-5 rounded-md bg-orange-600 text-white flex items-center justify-center text-[10px] font-mono">
                            {toPersianDigits(rIdx + 1)}
                          </span>
                          <span>{routine.name || `جلسه تمرینی ${toPersianDigits(rIdx + 1)}`}</span>
                        </span>
                        <span className="text-[11px] text-neutral-500 font-mono">
                          {toPersianDigits(exercises.length)} حرکت
                        </span>
                      </div>

                      <table className="w-full text-[11px] text-right border-collapse">
                        <thead>
                          <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600">
                            <th className="py-2 px-2.5 font-bold w-7 text-center">#</th>
                            <th className="py-2 px-3 font-bold">نام حرکت تمرینی</th>
                            <th className="py-2 px-3 font-bold text-center">ست</th>
                            <th className="py-2 px-3 font-bold text-center">تکرار</th>
                            <th className="py-2 px-3 font-bold text-center">RPE / شدت</th>
                            <th className="py-2 px-3 font-bold text-center">استراحت</th>
                            <th className="py-2 px-3 font-bold text-center">سوپرست</th>
                            <th className="py-2 px-3 font-bold">نکات تکنیکی مربی</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {exercises.map((ex, eIdx) => {
                            const superset = ex.supersetGroup || ex.sg
                            return (
                              <tr key={eIdx} className="hover:bg-neutral-50/60">
                                <td className="py-2 px-2.5 font-mono text-center text-neutral-500">
                                  {toPersianDigits(eIdx + 1)}
                                </td>
                                <td className="py-2 px-3 font-bold text-neutral-900">
                                  <div>{ex.name}</div>
                                  {ex.secondaryMuscle && (
                                    <div className="text-[9.5px] text-neutral-400 font-normal">
                                      عضله هدف: {ex.secondaryMuscle}
                                    </div>
                                  )}
                                </td>
                                <td className="py-2 px-3 font-mono text-center font-bold text-neutral-900">
                                  {toPersianDigits(ex.sets || 3)}
                                </td>
                                <td className="py-2 px-3 font-mono text-center font-bold text-neutral-900">
                                  {toPersianDigits(ex.reps || 10)}
                                </td>
                                <td className="py-2 px-3 font-mono text-center text-neutral-700">
                                  {toPersianDigits(ex.rpe || 8)}
                                </td>
                                <td className="py-2 px-3 font-mono text-center text-neutral-700">
                                  {toPersianDigits(ex.restSec || 60)}s
                                </td>
                                <td className="py-2 px-3 text-center">
                                  {superset ? (
                                    <span className="px-1.5 py-0.5 rounded-md bg-purple-100 text-purple-800 font-bold text-[10px]">
                                      {superset}
                                    </span>
                                  ) : (
                                    <span className="text-neutral-300">–</span>
                                  )}
                                </td>
                                <td className="py-2 px-3 text-[10px] text-neutral-600">
                                  {ex.notes || ex.note || ex.cue || 'کنترل فاز منفی (۲ ثانیه) و انقباض قله'}
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* 4. Nutrition & Meal Breakdown Section */}
          {includeDiet && (normalizedWeeklyDays.length > 0 || nutrition) && (
            <div className="space-y-4 pt-1">
              <div className="flex items-center gap-2 border-b-2 border-emerald-600 pb-1.5 font-black text-sm text-emerald-700 print-break-inside-avoid">
                <Icon name="apple" size={17} />
                <span>برنامه غذایی روزانه، اهداف درشت‌مغذی‌ها و جزئیات وعده‌ها</span>
              </div>

              {/* Macro Summary Tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center print-break-inside-avoid">
                <div className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50">
                  <span className="text-[10px] text-neutral-500 block">انرژی کل روزانه</span>
                  <span className="font-mono font-black text-sm text-emerald-700">
                    {toPersianDigits(nutrition?.targetCalories || normalizedWeeklyDays[0]?.targetKcal || 2200)} kcal
                  </span>
                </div>
                <div className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50">
                  <span className="text-[10px] text-neutral-500 block">پروتئین هدف</span>
                  <span className="font-mono font-black text-sm text-rose-600">
                    {toPersianDigits(nutrition?.proteinGrams || normalizedWeeklyDays[0]?.proteinGrams || 150)}g
                  </span>
                </div>
                <div className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50">
                  <span className="text-[10px] text-neutral-500 block">کربوهیدرات</span>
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
                                <span className="font-black text-emerald-800">
                                  {MEAL_LABELS[slotKey] || slotKey}
                                </span>
                                <span className="text-[10px] text-neutral-500 font-mono">
                                  {toPersianDigits(items.length)} قلم غذا
                                </span>
                              </div>
                              <table className="w-full text-[10.5px] text-right border-collapse">
                                <thead>
                                  <tr className="bg-neutral-50/70 border-b border-neutral-200 text-neutral-500">
                                    <th className="py-1.5 px-3 font-bold">نام ماده غذایی</th>
                                    <th className="py-1.5 px-3 font-bold text-center">مقدار / واحد</th>
                                    <th className="py-1.5 px-3 font-bold text-center">کالری (kcal)</th>
                                    <th className="py-1.5 px-3 font-bold text-center">پروتئین (g)</th>
                                    <th className="py-1.5 px-3 font-bold text-center">کربوهیدرات (g)</th>
                                    <th className="py-1.5 px-3 font-bold text-center">چربی (g)</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-100">
                                  {items.map((it, itIdx) => (
                                    <tr key={itIdx} className="hover:bg-neutral-50/50">
                                      <td className="py-1.5 px-3 font-bold text-neutral-900">{it.name}</td>
                                      <td className="py-1.5 px-3 font-mono text-center text-neutral-700">
                                        {it.portion || (it.grams ? `${toPersianDigits(it.grams)} گرم` : '۱ سهم')}
                                      </td>
                                      <td className="py-1.5 px-3 font-mono text-center font-bold text-neutral-900">
                                        {toPersianDigits(Math.round(it.calories || 0))}
                                      </td>
                                      <td className="py-1.5 px-3 font-mono text-center text-rose-600">
                                        {toPersianDigits(Math.round(it.protein || 0))}
                                      </td>
                                      <td className="py-1.5 px-3 font-mono text-center text-amber-600">
                                        {toPersianDigits(Math.round(it.carbs || 0))}
                                      </td>
                                      <td className="py-1.5 px-3 font-mono text-center text-blue-600">
                                        {toPersianDigits(Math.round(it.fat || 0))}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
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
              <div className="flex items-center gap-2 border-b-2 border-amber-500 pb-1.5 font-black text-sm text-amber-800">
                <Icon name="sparkles" size={17} />
                <span>پروتکل و نسخه مکمل‌های تخصصی ورزشی ({toPersianDigits(effectiveSupplements.length)} قلم)</span>
              </div>

              <div className="rounded-xl border border-neutral-200 overflow-hidden">
                <table className="w-full text-[11px] text-right border-collapse">
                  <thead>
                    <tr className="bg-amber-50 border-b border-neutral-200 text-amber-950 font-black">
                      <th className="py-2 px-2.5 text-center w-7">#</th>
                      <th className="py-2 px-3">نام مکمل ورزشی / ویتامین</th>
                      <th className="py-2 px-3 text-center">دوز مصرفی</th>
                      <th className="py-2 px-3 text-center">زمان‌بندی دقیق مصرف</th>
                      <th className="py-2 px-3">دستورالعمل و نحوه مصرف</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {effectiveSupplements.map((sup, sIdx) => (
                      <tr key={sIdx} className="hover:bg-neutral-50">
                        <td className="py-2 px-2.5 font-mono text-center font-bold text-amber-800">
                          {toPersianDigits(sIdx + 1)}
                        </td>
                        <td className="py-2 px-3 font-black text-neutral-900">
                          <div>{sup.name}</div>
                          {sup.category && (
                            <span className="text-[9.5px] text-neutral-400 font-normal">
                              دسته‌بندی: {sup.category}
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-3 font-mono text-center font-bold text-amber-700">
                          {sup.dosage || sup.dose || 'استاندارد'}
                        </td>
                        <td className="py-2 px-3 text-center font-bold text-neutral-800">
                          {sup.timing || 'همراه وعده غذایی'}
                        </td>
                        <td className="py-2 px-3 text-[10.5px] text-neutral-600">
                          {sup.method || 'همراه با یک لیوان آب خنک'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. Medical Safety Advice & Coach Signature / Stamp */}
          {includeSignature && (
            <div className="border-t-2 border-neutral-300 pt-4 flex items-center justify-between flex-wrap gap-4 print-break-inside-avoid">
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
              <div className="p-3 rounded-xl border-2 border-dashed border-orange-400 bg-orange-50/40 text-center min-w-[210px] space-y-1">
                <div className="text-[10px] font-bold text-orange-700 tracking-wider uppercase">
                  تأییدیه رسمی مربیگری
                </div>
                <div className="font-black text-sm text-neutral-900">
                  {docCoachName}
                </div>
                <div className="text-[9.5px] text-neutral-500 font-sans">
                  {coachTitle}
                </div>
                <div className="text-[9px] font-mono text-emerald-700 font-bold pt-1">
                  ✓ BioPod Certified Protocol
                </div>
              </div>
            </div>
          )}

          {/* Document Footer */}
          <div className="border-t border-neutral-200 pt-2 flex items-center justify-between text-[9.5px] text-neutral-400 font-mono print-break-inside-avoid">
            <span>تولید شده توسط سامانه هوشمند BioPod High-Performance Platform</span>
            <span>تاریخ چاپ: {todayJalali}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
