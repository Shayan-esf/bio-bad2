import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import { Thumb } from '../../../../components/media/Media.jsx'
import { EXIDX } from '../../../../lib/exercise/exercises.js'
import TraineeMuscleAnalyticsSection from '../muscle-analytics/TraineeMuscleAnalyticsSection.jsx'
import WorkoutSetSchemePicker from '../../../../components/workout/WorkoutSetSchemePicker.jsx'

// ── Periodization Phases Master Spec ─────────────────────────────────────────
export const PERIODIZATION_PHASES = {
  hypertrophy: {
    id: 'hypertrophy',
    name: 'هایپرتروفی حجمی (Hypertrophy Block)',
    shortName: 'هایپرتروفی',
    badgeColor: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25',
    accent: '#f59e0b',
    icon: 'flame',
    rpeRange: '۷.۵ - ۹.۰',
    repRange: '۸ - ۱۲ تکرار',
    restSec: '۶۰ - ۹۰ ثانیه',
    desc: 'حداکثر سازگاری هایپرتروفیک، تمرکز بر ست‌های موثر MAV و استرس مکانیکی',
  },
  strength: {
    id: 'strength',
    name: 'قدرت و توان بیشینه (Strength Peak)',
    shortName: 'قدرت و توان',
    badgeColor: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25',
    accent: '#f43f5e',
    icon: 'target',
    rpeRange: '۸.۵ - ۱۰',
    repRange: '۳ - ۶ تکرار',
    restSec: '۱۲۰ - ۱۸۰ ثانیه',
    desc: 'افزایش فراخوانی واحدهای حرکتی عصبی (CNS)، بارهای ۸۰٪+ ۱RM و استراحت کامل',
  },
  density: {
    id: 'density',
    name: 'تفکیک و چگالی متابولیک (Metabolic Density)',
    shortName: 'چگالی متابولیک',
    badgeColor: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/25',
    accent: '#3b82f6',
    icon: 'bolt',
    rpeRange: '۸.۰ - ۹.۵',
    repRange: '۱۲ - ۲۰ تکرار',
    restSec: '۳۰ - ۴۵ ثانیه',
    desc: 'افزایش استرس متابولیک، پمپ عضلانی بالا، سوپرست‌های متراکم و چربی‌سوزی فعال',
  },
  deload: {
    id: 'deload',
    name: 'تخلیه و ریکاوری سیستماتیک (Deload / Recovery)',
    shortName: 'دیلود و ریکاوری',
    badgeColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
    accent: '#10b981',
    icon: 'shield',
    rpeRange: '۵.۵ - ۷.۰',
    repRange: '۸ - ۱۰ تکرار',
    restSec: '۹۰ - ۱۲۰ ثانیه',
    desc: 'کاهش ۵۰٪ حجم کار جهت تخلیه خستگی سیستم عصبی و ترمیم مفاصل و تاندون‌ها',
  },
}

// ── Biomechanical Contraindication Engine ────────────────────────────────────
function detectContraindication(exerciseName, traineeNotes) {
  if (!exerciseName || !traineeNotes) return null
  const ex = exerciseName.toLowerCase()
  const injuriesStr = (traineeNotes.injuries || '').toLowerCase()
  const prohibitedStr = (traineeNotes.prohibitedExercises || '').toLowerCase()

  // 1. Spine / Lower Back / Axial Load
  if (
    (injuriesStr.includes('کمر') || injuriesStr.includes('دیسک') || injuriesStr.includes('مهره') || injuriesStr.includes('l5') || injuriesStr.includes('spine')) &&
    (/ددلیفت|هالتر خم|اسکوات آزاد|deadlift|bent over row|good morning/i.test(ex))
  ) {
    return {
      severity: 'critical',
      type: 'spine',
      label: 'منع آسیب دیسک/کمر',
      cue: 'شاگرد دارای سابقه دیسک/کمر است. بار محوری مستقیم توصیه نمی‌شود؛ جایگزین با حرکات تکیه‌گاه‌دار یا کاهش بار شود.',
    }
  }

  // 2. Knee / Patellar / Achilles
  if (
    (injuriesStr.includes('زانو') || injuriesStr.includes('کشکک') || injuriesStr.includes('آشیل') || injuriesStr.includes('رباط') || injuriesStr.includes('knee')) &&
    (/اسکوات سنگین|جلو پا|لانج|squat|leg extension|lunge|jump/i.test(ex))
  ) {
    return {
      severity: 'warning',
      type: 'knee',
      label: 'احتیاط مفصل زانو/آشیل',
      cue: 'فشار برشی بالا روی تاندون پاتلار یا آشیل؛ کنترل زوایای زانو و اجتناب از قفل مفصل الزامی است.',
    }
  }

  // 3. Shoulder / Rotator Cuff / Impingement
  if (
    (injuriesStr.includes('شانه') || injuriesStr.includes('روتاتور') || injuriesStr.includes('کتف') || injuriesStr.includes('shoulder')) &&
    (/از پشت|کول هالتر|دیپ|behind neck|upright row|dip/i.test(ex))
  ) {
    return {
      severity: 'warning',
      type: 'shoulder',
      label: 'احتیاط روتاتور کاف شانه',
      cue: 'خطر گیرافتادگی شانه (Impingement)؛ ترجیحاً از دامنه حرکتی ایمن با دمبل یا سیم‌کش استفاده شود.',
    }
  }

  // 4. Prohibited Exercise List Exact/Fuzzy Match
  if (prohibitedStr) {
    const forbiddenParts = prohibitedStr.split(/[,،؛\n]/).map(s => s.trim()).filter(Boolean)
    for (const f of forbiddenParts) {
      if (f.length > 3 && ex.includes(f.toLowerCase())) {
        return {
          severity: 'critical',
          type: 'custom',
          label: 'حرکت در لیست ممنوعه شاگرد',
          cue: `این حرکت صراحتاً در لیست پرهیزهای پرونده قرار دارد: ${f}`,
        }
      }
    }
  }

  return null
}

// ── 1RM Estimation Helper ────────────────────────────────────────────────────
function estimateOneRmBase(exName) {
  const n = (exName || '').toLowerCase()
  if (n.includes('اسکوات') || n.includes('squat')) return 120
  if (n.includes('پرس سینه') || n.includes('bench')) return 90
  if (n.includes('ددلیفت') || n.includes('deadlift')) return 140
  if (n.includes('سرشانه') || n.includes('press') || n.includes('overhead')) return 60
  return 80
}

export default function WorkoutBuilderSection({
  selectedTrainee,
  activeDayIdx,
  setActiveDayIdx,
  onOpenTemplateModal,
  onSaveTemplate,
  onSendPlan,
  onAddWorkoutDay,
  onRemoveWorkoutDay,
  onOpenAddExerciseModal,
  onUpdateExerciseField,
  onRemoveExercise,
}) {
  const [showMuscleReport, setShowMuscleReport] = useState(true)
  const [selectedPhaseKey, setSelectedPhaseKey] = useState(selectedTrainee?.periodizationPhase || 'hypertrophy')
  const [currentWeek, setCurrentWeek] = useState(4)
  const [totalWeeks, setTotalWeeks] = useState(6)

  // 1RM Popover State: { exId, baseOneRm }
  const [activeOneRmCalc, setActiveOneRmCalc] = useState(null)
  // Caution Popover State: { exId, caution }
  const [activeCautionModal, setActiveCautionModal] = useState(null)

  const currentDay = (selectedTrainee.workoutDays || [])[activeDayIdx] || (selectedTrainee.workoutDays || [])[0]
  const activePhase = PERIODIZATION_PHASES[selectedPhaseKey] || PERIODIZATION_PHASES.hypertrophy

  // Physiological Deload Recommendation trigger
  const isDeloadRecommended = currentWeek >= 5 && selectedPhaseKey !== 'deload'

  const handleApply1RmPct = (exId, pct, baseKg) => {
    const calculatedKg = Math.round(((baseKg * pct) / 100) / 2.5) * 2.5
    onUpdateExerciseField(exId, 'load', `${calculatedKg}kg (${pct}% 1RM)`)
    setActiveOneRmCalc(null)
  }

  const handleToggleSuperset = (ex, groupKey = 'A') => {
    const isAlreadyInGroup = ex.supersetGroup === groupKey
    if (isAlreadyInGroup) {
      onUpdateExerciseField(ex.id, 'supersetGroup', null)
      onUpdateExerciseField(ex.id, 'supersetOrder', null)
      onUpdateExerciseField(ex.id, 'setType', 'normal')
    } else {
      onUpdateExerciseField(ex.id, 'supersetGroup', groupKey)
      onUpdateExerciseField(ex.id, 'supersetOrder', ex.supersetOrder || '1')
      onUpdateExerciseField(ex.id, 'setType', 'superset')
      if (!ex.interExerciseRestSec) onUpdateExerciseField(ex.id, 'interExerciseRestSec', 10)
      if (!ex.interRoundRestSec) onUpdateExerciseField(ex.id, 'interRoundRestSec', 90)
    }
  }

  const handleApplySetScheme = (exId, scheme) => {
    onUpdateExerciseField(exId, 'sets', scheme.sets)
    onUpdateExerciseField(exId, 'reps', scheme.reps)
    onUpdateExerciseField(exId, 'setScheme', scheme.display)
  }

  return (
    <div className="space-y-4 font-sans text-start">
      {/* 1. Periodization Header Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Icon name="dumbbell" size={17} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-[var(--label)] m-0">
                  تدوین و طراحی برنامه تمرینی اختصاصی
                </h2>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${activePhase.badgeColor}`}>
                  فاز فعلی: {activePhase.shortName}
                </span>
              </div>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                تنظیم جلسات، فازهای پریودایزیشن، باندلینگ سوپرست، بار 1RM و مانیتورینگ بیومکانیک آسیب
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowMuscleReport(v => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                showMuscleReport
                  ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                  : 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25 hover:bg-purple-500/20'
              }`}
            >
              <Icon name="activity" size={13} className={showMuscleReport ? 'text-white' : 'text-purple-500'} />
              <span>{showMuscleReport ? 'بستن آنالیز و نقشه عضلانی' : 'مشاهده نقشه و بالانس عضلانی'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenTemplateModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <Icon name="sparkles" size={13} className="text-amber-500" />
              <span>الگوهای آماده</span>
            </button>

            <button
              type="button"
              onClick={onSaveTemplate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <Icon name="bookmark" size={13} />
              <span>ذخیره الگو</span>
            </button>

            <button
              type="button"
              onClick={onSendPlan}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-amber-600 hover:bg-amber-500 text-white shadow-xs cursor-pointer transition-colors"
            >
              <Icon name="send" size={13} />
              <span>ارسال و همگام‌سازی با شاگرد</span>
            </button>
          </div>
        </div>

        {/* Periodization Phase Selector Tiles */}
        <div className="pt-2">
          <div className="text-[11px] font-bold text-[var(--label-3)] mb-2 flex items-center justify-between">
            <span>انتخاب فاز پریودایزیشن دوره (Block Periodization):</span>
            <div className="flex items-center gap-2">
              <span>گام دوره:</span>
              <span className="font-mono font-bold text-[var(--label)]">
                هفته {toPersianDigits(currentWeek)} از {toPersianDigits(totalWeeks)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {Object.keys(PERIODIZATION_PHASES).map(key => {
              const phase = PERIODIZATION_PHASES[key]
              const isSelected = selectedPhaseKey === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedPhaseKey(key)}
                  className={`p-2.5 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[var(--surface-2)] border-amber-500 shadow-xs ring-1 ring-amber-500/20'
                      : 'bg-[var(--surface-2)]/50 border-[var(--sep)] hover:border-[var(--label-3)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[var(--label)]">{phase.shortName}</span>
                    <Icon name={phase.icon} size={14} style={{ color: phase.accent }} />
                  </div>
                  <div className="text-[10px] text-[var(--label-3)] mt-1 line-clamp-1">{phase.desc}</div>
                  <div className="flex items-center justify-between mt-2 pt-1 border-t border-[var(--sep)] text-[10px] text-[var(--label-2)] font-mono">
                    <span>RPE: {phase.rpeRange}</span>
                    <span>{phase.repRange}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Deload Recommendation Alert Banner */}
        {isDeloadRecommended && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <Icon name="alertTriangle" size={16} className="shrink-0 text-amber-500" />
              <span>
                <strong>هشدار ریکاوری سیستم عصبی:</strong> شاگرد در هفته {toPersianDigits(currentWeek)} بارگیری سنگین است. توصیه می‌شود برای هفته آتی فاز دیلود را اعمال کنید تا از تجمع خستگی سیستم عصبی مرکزی (CNS) و آسیب تاندون‌ها جلوگیری شود.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPhaseKey('deload')}
              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] cursor-pointer shrink-0 transition-colors"
            >
              اعمال فاز ریکاوری (دیلود)
            </button>
          </div>
        )}

        {/* Plan Configuration Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[var(--sep)] text-xs">
          <div>
            <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">
              عنوان دوره تمرینی:
            </label>
            <input
              type="text"
              defaultValue={selectedTrainee.currentPlanName}
              className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">
              سیستم اسپلیت:
            </label>
            <select
              defaultValue={selectedTrainee.split}
              className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="Push / Pull / Legs (PPL)">Push / Pull / Legs (PPL)</option>
              <option value="بالاتنه / پایین‌تنه (Upper / Lower)">بالاتنه / پایین‌تنه (Upper / Lower)</option>
              <option value="اسپلیت ۴ روزه کلاسیک">اسپلیت ۴ روزه کلاسیک</option>
              <option value="فول بادی ۳ روزه اختصاصی">فول بادی ۳ روزه اختصاصی</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">
              جلسات در هفته:
            </label>
            <input
              type="number"
              defaultValue={selectedTrainee.daysPerWeek}
              className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Autoregulation Directives for Trainee */}
        <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-black text-[var(--label)] flex items-center gap-1.5">
              <Icon name="sliders" size={14} className="text-amber-500" />
              <span>دستورالعمل اتورگولاسیون مربی (Autoregulation & Swap Directives)</span>
            </span>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              فعال روی اپلیکیشن شاگرد
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-[11px]">
            <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)]">
              <input
                type="checkbox"
                defaultChecked={selectedTrainee?.allowAutoSwap !== false}
                className="rounded accent-amber-600"
              />
              <span className="font-bold text-[var(--label-2)]">مجوز جایگزینی هوشمند حرکات مشابه</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)]">
              <input
                type="checkbox"
                defaultChecked={true}
                className="rounded accent-amber-600"
              />
              <span className="font-bold text-[var(--label-2)]">دی‌لود خودکار در افت ریکاوری (زیر ۵۰٪)</span>
            </label>

            <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)]">
              <span className="text-[var(--label-3)] font-bold">سقف RIR مجاز:</span>
              <span className="font-black text-amber-600 dark:text-amber-400">۱ الی ۲ تکرار مانده به ناتوانی</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Days Tabs & Exercise List Card (Top Priority Workout Builder) */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4 min-h-[580px]">
        {/* Days Navigation Bar */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2 border-b border-[var(--sep)]">
          <div className="flex items-center gap-1.5">
            {(selectedTrainee.workoutDays || []).map((day, idx) => (
              <button
                key={day.dayId || idx}
                type="button"
                onClick={() => setActiveDayIdx(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeDayIdx === idx
                    ? 'bg-amber-600 text-white shadow-2xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {day.title.split(':')[0]}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onAddWorkoutDay}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] hover:bg-black/10 dark:hover:bg-white/10 text-[var(--label)] border border-[var(--sep)] cursor-pointer whitespace-nowrap"
          >
            <Icon name="plus" size={13} />
            <span>جلسه جدید</span>
          </button>
        </div>

        {/* Selected Day Header & Exercise Table */}
        {currentDay && (
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                  {currentDay.title}
                </h3>
                <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                  عضلات هدف: {currentDay.targetMuscles}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenAddExerciseModal}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-amber-600 hover:bg-amber-500 text-white shadow-xs cursor-pointer"
                >
                  <Icon name="plus" size={13} />
                  <span>افزودن حرکت</span>
                </button>

                {(selectedTrainee.workoutDays || []).length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemoveWorkoutDay(activeDayIdx)}
                    className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    title="حذف این روز"
                  >
                    <Icon name="trash" size={15} />
                  </button>
                )}
              </div>
            </div>

            {/* Exercises List (Desktop Table + Mobile Responsive Cards) */}
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--sep)] min-h-[500px] pb-40">
              <table className="w-full text-start text-xs border-collapse">
                <thead>
                  <tr className="bg-[var(--surface-2)] border-b border-[var(--sep)] text-[var(--label-3)] text-[11px] font-bold">
                    <th className="p-3 text-start">حرکت ورزشی و نکات مربی</th>
                    <th className="p-3 text-center w-28">ست و گروه</th>
                    <th className="p-3 text-center w-36">تکرار</th>
                    <th className="p-3 text-center w-16">RPE</th>
                    <th className="p-3 text-center w-24">استراحت</th>
                    <th className="p-3 text-center w-36">بار هدف (% 1RM)</th>
                    <th className="p-3 text-center w-16">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--sep)]">
                  {(currentDay.exercises || []).map((ex, exIdx) => {
                    const catEx = EXIDX[ex.id]
                    const contraindication = detectContraindication(ex.name, selectedTrainee?.notes)
                    const isSuperset = ex.supersetGroup || ex.setType === 'superset'
                    const baseOneRm = estimateOneRmBase(ex.name)

                    return (
                      <tr
                        key={ex.id || exIdx}
                        className={`transition-colors ${
                          isSuperset
                            ? 'bg-purple-500/5 hover:bg-purple-500/10 border-s-4 border-s-purple-500'
                            : 'hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                      >
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            {catEx ? (
                              <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0 border border-[var(--sep)] bg-[var(--surface-2)] flex items-center justify-center">
                                <Thumb ex={catEx} />
                              </div>
                            ) : (
                              <div className="w-9 h-9 rounded-lg shrink-0 border border-[var(--sep)] bg-amber-500/10 text-amber-600 flex items-center justify-center">
                                <Icon name="dumbbell" size={16} />
                              </div>
                            )}

                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-extrabold text-[var(--label)] text-xs truncate">
                                  {ex.name}
                                </span>

                                {/* Superset Badge (A1, A2, B1, B2) */}
                                {isSuperset && (
                                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-purple-600 text-white shadow-2xs">
                                    سوپرست {ex.supersetGroup || 'A'}{ex.supersetOrder || '1'}
                                  </span>
                                )}

                                {catEx?.t && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)]">
                                    {catEx.t}
                                  </span>
                                )}

                                {/* Biomechanical Caution Badge */}
                                {contraindication && (
                                  <button
                                    type="button"
                                    onClick={() => setActiveCautionModal({ exId: ex.id, exName: ex.name, ...contraindication })}
                                    className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md border cursor-pointer ${
                                      contraindication.severity === 'critical'
                                        ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30 animate-pulse'
                                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
                                    }`}
                                    title="مشاهده ملاحظات بیومکانیک آسیب"
                                  >
                                    <Icon name="alertTriangle" size={11} />
                                    <span>{contraindication.label}</span>
                                  </button>
                                )}
                              </div>

                              {ex.cue ? (
                                <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">
                                  نکته: {ex.cue}
                                </div>
                              ) : catEx?.eq ? (
                                <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">
                                  تجهیزات: {catEx.eq}
                                </div>
                              ) : null}

                              {/* Inter-Exercise Rest Cue for Superset */}
                              {isSuperset && (
                                <div className="text-[9.5px] text-purple-600 dark:text-purple-400 mt-0.5 font-bold flex items-center gap-1">
                                  <Icon name="bolt" size={11} />
                                  <span>انتقال سریع به حرکت بعدی (استراحت: {toPersianDigits(ex.interExerciseRestSec || 10)} ثانیه)</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Sets & Superset Order with Integrated Dropdown */}
                        <td className="p-2 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <WorkoutSetSchemePicker
                              mode="input"
                              type="number"
                              value={ex.sets}
                              onChange={val => onUpdateExerciseField(ex.id, 'sets', val)}
                              onSelect={scheme => handleApplySetScheme(ex.id, scheme)}
                              inputWidth="w-12"
                              placeholder="ست"
                            />
                            {/* Superset Toggle Button */}
                            <button
                              type="button"
                              onClick={() => handleToggleSuperset(ex, 'A')}
                              className={`p-1 rounded-md text-[10px] font-bold border transition-colors cursor-pointer shrink-0 ${
                                isSuperset
                                  ? 'bg-purple-600 text-white border-purple-600'
                                  : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)] hover:text-purple-600'
                              }`}
                              title={isSuperset ? 'خروج از سوپرست' : 'باندل کردن به عنوان سوپرست (A1/A2)'}
                            >
                              SS
                            </button>
                          </div>
                        </td>

                        {/* Reps with Integrated Dropdown */}
                        <td className="p-2 text-center">
                          <WorkoutSetSchemePicker
                            mode="input"
                            value={ex.reps}
                            onChange={val => onUpdateExerciseField(ex.id, 'reps', val)}
                            onSelect={scheme => handleApplySetScheme(ex.id, scheme)}
                            inputWidth="w-28"
                            placeholder="تکرار"
                          />
                        </td>

                        {/* RPE */}
                        <td className="p-2 text-center">
                          <input
                            type="text"
                            value={ex.rpe}
                            onChange={e => onUpdateExerciseField(ex.id, 'rpe', e.target.value)}
                            className="w-12 text-center py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-amber-600 dark:text-amber-400 focus:outline-none focus:border-amber-500"
                          />
                        </td>

                        {/* Rest Timer */}
                        <td className="p-2 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <input
                              type="number"
                              value={ex.restSec}
                              onChange={e => onUpdateExerciseField(ex.id, 'restSec', e.target.value)}
                              className="w-14 text-center py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] font-mono text-[var(--label)] focus:outline-none focus:border-amber-500"
                            />
                            <span className="text-[10px] text-[var(--label-3)]">ثانیه</span>
                          </div>
                        </td>

                        {/* Target Load & 1RM Calculator */}
                        <td className="p-2 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <input
                              type="text"
                              value={ex.load}
                              placeholder="مثلاً 85kg"
                              onChange={e => onUpdateExerciseField(ex.id, 'load', e.target.value)}
                              className="w-24 text-center py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
                            />
                            {/* % 1RM Calculator trigger */}
                            <button
                              type="button"
                              onClick={() => setActiveOneRmCalc(activeOneRmCalc?.exId === ex.id ? null : { exId: ex.id, baseOneRm })}
                              className="p-1 px-1.5 rounded-md text-[10px] font-black bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/25 hover:bg-purple-500/25 cursor-pointer"
                              title="محاسبه‌گر بار بر پایه درصد 1RM"
                            >
                              %1RM
                            </button>
                          </div>

                          {/* 1RM Quick Presets Popover */}
                          {activeOneRmCalc?.exId === ex.id && (
                            <div className="mt-2 p-2 rounded-xl bg-[var(--surface)] border border-purple-500/30 shadow-lg text-[10px] space-y-1.5 z-10 relative">
                              <div className="flex items-center justify-between font-bold text-[var(--label-2)] border-b border-[var(--sep)] pb-1">
                                <span>پایه 1RM تخمینی: {baseOneRm}kg</span>
                                <button
                                  type="button"
                                  onClick={() => setActiveOneRmCalc(null)}
                                  className="text-rose-500 hover:text-rose-600 font-black"
                                >
                                  ×
                                </button>
                              </div>
                              <div className="grid grid-cols-3 gap-1">
                                {[65, 70, 75, 80, 85, 90].map(pct => {
                                  const kg = Math.round(((baseOneRm * pct) / 100) / 2.5) * 2.5
                                  return (
                                    <button
                                      key={pct}
                                      type="button"
                                      onClick={() => handleApply1RmPct(ex.id, pct, baseOneRm)}
                                      className="p-1 rounded bg-[var(--surface-2)] hover:bg-purple-600 hover:text-white border border-[var(--sep)] font-mono transition-colors cursor-pointer text-center"
                                    >
                                      {pct}٪ ({kg}k)
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() => onRemoveExercise(ex.id)}
                            className="p-1 rounded-md text-[var(--label-3)] hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer transition-colors"
                            title="حذف حرکت"
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        </td>
                      </tr>
                    )
                  })}

                  {(!currentDay.exercises || currentDay.exercises.length === 0) && (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-xs text-[var(--label-3)]">
                        حرکتی برای این جلسه ثبت نشده است. روی «افزودن حرکت» کلیک کنید تا از ۱۰۰۰+ حرکت کاتالوگ اضافه نمایید.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="block md:hidden space-y-3">
              {(currentDay.exercises || []).map((ex, exIdx) => {
                const catEx = EXIDX[ex.id]
                const contraindication = detectContraindication(ex.name, selectedTrainee?.notes)
                const isSuperset = ex.supersetGroup || ex.setType === 'superset'
                const baseOneRm = estimateOneRmBase(ex.name)

                return (
                  <div
                    key={ex.id || exIdx}
                    className={`p-3 rounded-2xl border transition-all text-start space-y-2.5 ${
                      isSuperset
                        ? 'bg-purple-500/5 border-purple-500/30'
                        : 'bg-[var(--surface-2)]/60 border-[var(--sep)]'
                    }`}
                  >
                    {/* Header Row */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {catEx ? (
                          <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 border border-[var(--sep)] bg-[var(--surface)] flex items-center justify-center">
                            <Thumb ex={catEx} />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-lg shrink-0 border border-[var(--sep)] bg-amber-500/10 text-amber-600 flex items-center justify-center">
                            <Icon name="dumbbell" size={14} />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-extrabold text-[var(--label)] text-xs truncate">
                            {ex.name}
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                            {isSuperset && (
                              <span className="text-[9.5px] font-black px-1.5 py-0.2 rounded bg-purple-600 text-white">
                                سوپرست {ex.supersetGroup || 'A'}{ex.supersetOrder || '1'}
                              </span>
                            )}
                            {catEx?.t && (
                              <span className="text-[9.5px] px-1.5 py-0.2 rounded bg-[var(--surface)] text-[var(--label-2)] border border-[var(--sep)]">
                                {catEx.t}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleSuperset(ex, 'A')}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                            isSuperset
                              ? 'bg-purple-600 text-white border-purple-600'
                              : 'bg-[var(--surface)] text-[var(--label-3)] border-[var(--sep)]'
                          }`}
                        >
                          SS
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveExercise(ex.id)}
                          className="p-1 rounded text-[var(--label-3)] hover:text-rose-500 cursor-pointer"
                        >
                          <Icon name="trash" size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Biomechanical Caution Alert on mobile */}
                    {contraindication && (
                      <button
                        type="button"
                        onClick={() => setActiveCautionModal({ exId: ex.id, exName: ex.name, ...contraindication })}
                        className={`w-full flex items-center gap-1.5 text-[10.5px] font-bold p-1.5 rounded-lg border text-start ${
                          contraindication.severity === 'critical'
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                            : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
                        }`}
                      >
                        <Icon name="alertTriangle" size={12} className="shrink-0" />
                        <span className="truncate">{contraindication.label}</span>
                      </button>
                    )}

                    {/* Suggested Set Scheme Picker for Mobile */}
                    <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)]">
                      <span className="text-[10.5px] font-bold text-[var(--label-2)] flex items-center gap-1 shrink-0">
                        <Icon name="sparkles" size={12} className="text-emerald-500" />
                        <span>ست پیشنهادی:</span>
                      </span>
                      <WorkoutSetSchemePicker
                        value={ex.setScheme}
                        onSelect={scheme => handleApplySetScheme(ex.id, scheme)}
                      />
                    </div>

                    {/* Compact Inputs Grid */}
                    <div className="grid grid-cols-4 gap-1.5 text-[11px]">
                      <div className="p-1 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-center">
                        <span className="block text-[9.5px] text-[var(--label-3)] mb-0.5">ست</span>
                        <WorkoutSetSchemePicker
                          mode="input"
                          type="number"
                          value={ex.sets}
                          onChange={val => onUpdateExerciseField(ex.id, 'sets', val)}
                          onSelect={scheme => handleApplySetScheme(ex.id, scheme)}
                          inputWidth="w-full"
                          placeholder="ست"
                        />
                      </div>

                      <div className="p-1 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-center">
                        <span className="block text-[9.5px] text-[var(--label-3)] mb-0.5">تکرار</span>
                        <WorkoutSetSchemePicker
                          mode="input"
                          value={ex.reps}
                          onChange={val => onUpdateExerciseField(ex.id, 'reps', val)}
                          onSelect={scheme => handleApplySetScheme(ex.id, scheme)}
                          inputWidth="w-full"
                          placeholder="تکرار"
                        />
                      </div>

                      <div className="p-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-center">
                        <span className="block text-[9.5px] text-[var(--label-3)]">RPE</span>
                        <input
                          type="text"
                          value={ex.rpe}
                          onChange={e => onUpdateExerciseField(ex.id, 'rpe', e.target.value)}
                          className="w-full text-center font-bold text-amber-600 dark:text-amber-400 bg-transparent focus:outline-none"
                        />
                      </div>

                      <div className="p-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-center">
                        <span className="block text-[9.5px] text-[var(--label-3)]">استراحت</span>
                        <input
                          type="number"
                          value={ex.restSec}
                          onChange={e => onUpdateExerciseField(ex.id, 'restSec', e.target.value)}
                          className="w-full text-center font-mono font-bold text-[var(--label)] bg-transparent focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Target Load & 1RM Row on Mobile */}
                    <div className="flex items-center gap-1.5">
                      <div className="flex-1 flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)]">
                        <span className="text-[10px] text-[var(--label-3)]">وزن هدف:</span>
                        <input
                          type="text"
                          value={ex.load}
                          placeholder="مثلاً 85kg"
                          onChange={e => onUpdateExerciseField(ex.id, 'load', e.target.value)}
                          className="text-left font-bold text-xs text-[var(--label)] bg-transparent focus:outline-none w-24"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveOneRmCalc(activeOneRmCalc?.exId === ex.id ? null : { exId: ex.id, baseOneRm })}
                        className="px-2.5 py-1.5 rounded-xl text-[10.5px] font-black bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/25 shrink-0"
                      >
                        %1RM
                      </button>
                    </div>

                    {/* Mobile 1RM popover */}
                    {activeOneRmCalc?.exId === ex.id && (
                      <div className="p-2 rounded-xl bg-[var(--surface)] border border-purple-500/30 shadow-md text-[10px] space-y-1.5">
                        <div className="flex items-center justify-between font-bold text-[var(--label-2)] border-b border-[var(--sep)] pb-1">
                          <span>پایه 1RM تخمینی: {baseOneRm}kg</span>
                          <button
                            type="button"
                            onClick={() => setActiveOneRmCalc(null)}
                            className="text-rose-500 font-black"
                          >
                            ×
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          {[65, 70, 75, 80, 85, 90].map(pct => {
                            const kg = Math.round(((baseOneRm * pct) / 100) / 2.5) * 2.5
                            return (
                              <button
                                key={pct}
                                type="button"
                                onClick={() => handleApply1RmPct(ex.id, pct, baseOneRm)}
                                className="p-1 rounded bg-[var(--surface-2)] hover:bg-purple-600 hover:text-white border border-[var(--sep)] font-mono transition-colors text-center"
                              >
                                {pct}٪ ({kg}k)
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}

              {(!currentDay.exercises || currentDay.exercises.length === 0) && (
                <div className="p-6 text-center text-xs text-[var(--label-3)] rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]/40">
                  حرکتی برای این جلسه ثبت نشده است. روی «افزودن حرکت» کلیک کنید.
                </div>
              )}
            </div>
          </div>
        )}

        {!currentDay && (
          <div className="text-center py-10 px-4 rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 mx-auto flex items-center justify-center text-xl">
              🏋️‍♂️
            </div>
            <h4 className="text-sm font-extrabold text-[var(--label)] m-0">
              هنوز جلسه‌ای برای این شاگرد طراحی نشده است
            </h4>
            <p className="text-xs text-[var(--label-3)] max-w-sm mx-auto">
              می‌توانید یک جلسه جدید ایجاد کنید یا از الگوهای استاندارد تمرینی (PPL، بالاتنه/پایین‌تنه) استفاده نمایید.
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={onAddWorkoutDay}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-xs cursor-pointer"
              >
                <Icon name="plus" size={13} />
                <span>ایجاد اولین جلسه</span>
              </button>
              <button
                type="button"
                onClick={onOpenTemplateModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label)] cursor-pointer"
              >
                <Icon name="sparkles" size={13} className="text-amber-500" />
                <span>استفاده از الگوهای آماده</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Trainee Muscle Distribution & Biomechanics Heatmap Section (Placed after workout builder) */}
      {showMuscleReport && (
        <div className="pt-1">
          <TraineeMuscleAnalyticsSection
            selectedTrainee={selectedTrainee}
            activeDayIdx={activeDayIdx}
          />
        </div>
      )}

      {/* 4. Biomechanical Caution Modal / Sheet */}
      {activeCautionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-[var(--surface)] border border-rose-500/30 shadow-xl rounded-2xl p-5 w-full max-w-md space-y-4 text-start font-sans">
            <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <Icon name="alertTriangle" size={18} />
                <h3 className="text-sm font-extrabold m-0">
                  هشدار بیومکانیک آسیب: {activeCautionModal.exName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveCautionModal(null)}
                className="p-1 rounded-lg text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
              >
                <Icon name="x" size={16} />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-700 dark:text-rose-300 leading-relaxed space-y-2">
              <div className="font-bold flex items-center gap-1.5">
                <span>دسته‌بندی محدودیت:</span>
                <span className="underline">{activeCautionModal.label}</span>
              </div>
              <p className="m-0">{activeCautionModal.cue}</p>
            </div>

            <div className="text-xs text-[var(--label-3)] space-y-1">
              <div><strong>سوابق ثبت‌شده در پرونده:</strong> {selectedTrainee?.notes?.injuries || 'ندارد'}</div>
              <div><strong>پرهیزهای اعلامی مربی:</strong> {selectedTrainee?.notes?.prohibitedExercises || 'ندارد'}</div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--sep)]">
              <button
                type="button"
                onClick={() => setActiveCautionModal(null)}
                className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
              >
                بستن و بررسی مجدد
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateExerciseField(activeCautionModal.exId, 'cue', `ملاحظه مربی: با وزنه سبک و تمرکز بر قوس ایمن اجرا شود`)
                  setActiveCautionModal(null)
                }}
                className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-black shadow-xs cursor-pointer"
              >
                تایید مربی و افزودن نکته احتیاطی
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
