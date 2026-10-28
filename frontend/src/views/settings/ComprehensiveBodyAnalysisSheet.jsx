import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../components/ui/Icon.jsx'
import { toPersianDigits, PERSIAN_MONTHS } from '../../lib/i18n/persian-date.js'
import {
  profileOf,
  withProfileUpdated,
  calculateBMI,
  calculateBMR,
  FITNESS_GOALS,
  OCCUPATION_OPTIONS,
  GYM_MACHINES_OPTIONS,
  CHALLENGE_OPTIONS,
  EXPERIENCE_YEARS_OPTIONS,
  DAILY_ACTIVITY_INTENSITY_OPTIONS,
  DIETARY_STYLE_OPTIONS,
  WORKOUT_LOCATION_OPTIONS,
  ACCESSIBLE_EQUIPMENT_OPTIONS,
  MUSCLE_ZONES_FRONT,
  MUSCLE_ZONES_BACK,
  INJURY_BODY_CARDS,
  SUPPLEMENT_OPTIONS,
  BLOOD_TYPES,
  getFirstIncompleteStep,
  TOTAL_QUESTIONNAIRE_QUESTIONS,
  getQuestionnaireStats,
  PROGRESSIVE_TIERS,
} from '../../lib/profile/profile-model.js'
import HeightStadiometerRuler from '../../components/pickers/HeightStadiometerRuler.jsx'
import TactileWeightScaleDial from '../../components/pickers/TactileWeightScaleDial.jsx'
import CircadianSkyDial from '../../components/pickers/CircadianSkyDial.jsx'
import WorkoutDurationStopwatchDial from '../../components/pickers/WorkoutDurationStopwatchDial.jsx'
import { CharacterAvatar, AVATAR_CHARACTERS } from '../../lib/profile/avatar-bank.jsx'
import { useCompanionStore } from '../../domains/companion/store/companion-store.js'
import { syncProfileFields } from '../../lib/profile/profile-sync.js'
import { useStore } from '../../store/core/useStore.js'
import { buildTailoredTrialPlan, applyTrialPlanToStore } from '../../lib/workout/trial-plan.js'
import { grantProfileBonus } from '../../lib/subscription/subscription.js'
import BodyMeasurementMap from '../progress/components/BodyMeasurementMap.jsx'
import BodyMap from '../../components/charts/BodyMap.jsx'
import Cute3dMascotSvg from '../../components/ui/Cute3dMascotSvg.jsx'
import { readHealthProfile, readWorkoutHistory, requestHealthPermissions } from '../../lib/app/health-provider.js'
import { getPersianDate } from '../../lib/i18n/persian-date.js'
import { inferDeviceEnvironment } from '../../lib/app/device-environment.js'
import { vibrate } from '../../lib/app/sound.js'

// Mapping between BodyMap SVG slugs and questionnaire focus muscle IDs
const BODYMAP_SLUG_TO_FOCUS = {
  deltoids: 'shoulders',
  chest: 'chest',
  biceps: 'biceps',
  forearm: 'biceps',
  abs: 'abs',
  obliques: 'abs',
  serratus: 'abs',
  quadriceps: 'quads',
  adductors: 'quads',
  'hip-flexors': 'quads',
  calves: 'calves',
  tibialis: 'calves',
  trapezius: 'traps',
  'upper-back': 'traps',
  lats: 'lats',
  triceps: 'triceps',
  'lower-back': 'lower_back',
  gluteal: 'glutes',
  hamstring: 'hamstrings',
}

const FOCUS_TO_BODYMAP_SLUGS = {
  shoulders: ['deltoids'],
  chest: ['chest'],
  biceps: ['biceps', 'forearm'],
  abs: ['abs', 'obliques', 'serratus'],
  quads: ['quadriceps', 'adductors', 'hip-flexors'],
  calves: ['calves', 'tibialis'],
  calves_back: ['calves', 'tibialis'],
  traps: ['trapezius', 'upper-back'],
  lats: ['lats'],
  triceps: ['triceps'],
  lower_back: ['lower-back'],
  glutes: ['gluteal'],
  hamstrings: ['hamstring'],
}

/**
 * Expandable Circadian Time Picker with Presets and Steppers
 */
function TimePickerField({ label, icon, iconTint, value, onChange, presets, isOpen, onToggle }) {
  const [val, setVal] = useState(value || '07:00')
  useEffect(() => {
    if (value) setVal(value)
  }, [value])

  const [hStr, mStr] = (val || '07:00').split(':')
  const hNum = parseInt(hStr, 10) || 0
  const mNum = parseInt(mStr, 10) || 0

  const adjustHour = delta => {
    const nextH = (hNum + delta + 24) % 24
    const newTime = `${String(nextH).padStart(2, '0')}:${String(mNum).padStart(2, '0')}`
    setVal(newTime)
    onChange(newTime)
  }

  const adjustMinute = delta => {
    const nextM = (mNum + delta + 60) % 60
    const newTime = `${String(hNum).padStart(2, '0')}:${String(nextM).padStart(2, '0')}`
    setVal(newTime)
    onChange(newTime)
  }

  const pickPreset = p => {
    setVal(p)
    onChange(p)
  }

  return (
    <div className="p-3.5 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-2 text-start transition-all">
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        className="flex items-center justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-2.5">
          <span
            className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0"
            style={{ background: `${iconTint}20`, color: iconTint }}
          >
            <Icon name={icon} style={{ fontSize: 16 }} />
          </span>
          <div>
            <div className="text-[11px] font-bold text-[var(--label-3)]">{label}</div>
            <div className="text-[18px] font-black font-mono text-[var(--label)] tabular-nums">
              {toPersianDigits(val)}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[11.5px] font-black text-[#0284C7] dark:text-sky-400 bg-[#0284C7]/10 px-2.5 py-1 rounded-xl">
          <span>{isOpen ? 'بستن' : 'تغییر'}</span>
          <Icon name={isOpen ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 11 }} />
        </div>
      </div>

      {isOpen && (
        <div className="pt-2.5 border-t border-black/5 dark:border-white/10 space-y-3">
          {/* Quick Presets */}
          <div>
            <div className="text-[10px] text-[var(--label-3)] font-bold mb-1.5">میان‌برهای پیشنهادی:</div>
            <div className="flex flex-wrap gap-1.5">
              {presets.map(p => {
                const sel = val === p
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => pickPreset(p)}
                    className={`px-2.5 py-1 rounded-xl text-[11.5px] font-mono font-black cursor-pointer transition-all ${
                      sel
                        ? 'bg-[#0284C7] text-white shadow-xs'
                        : 'bg-[var(--surface-3)] text-[var(--label-2)] hover:bg-[var(--surface-card)]'
                    }`}
                  >
                    {toPersianDigits(p)}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Stepper Controls for Hour & Minute */}
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="p-2 rounded-2xl bg-[var(--surface-card)] space-y-1">
              <span className="text-[10px] text-[var(--label-3)] font-bold">تنظیم ساعت</span>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustHour(-1)}
                  className="w-7 h-7 rounded-lg bg-[var(--surface-3)] hover:bg-[var(--surface-2)] font-bold text-xs cursor-pointer flex items-center justify-center"
                >
                  -
                </button>
                <span className="font-mono font-black text-sm tabular-nums">
                  {toPersianDigits(String(hNum).padStart(2, '0'))}
                </span>
                <button
                  type="button"
                  onClick={() => adjustHour(+1)}
                  className="w-7 h-7 rounded-lg bg-[var(--surface-3)] hover:bg-[var(--surface-2)] font-bold text-xs cursor-pointer flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>

            <div className="p-2 rounded-2xl bg-[var(--surface-card)] space-y-1">
              <span className="text-[10px] text-[var(--label-3)] font-bold">تنظیم دقیقه</span>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustMinute(-15)}
                  className="w-7 h-7 rounded-lg bg-[var(--surface-3)] hover:bg-[var(--surface-2)] font-bold text-xs cursor-pointer flex items-center justify-center"
                >
                  -
                </button>
                <span className="font-mono font-black text-sm tabular-nums">
                  {toPersianDigits(String(mNum).padStart(2, '0'))}
                </span>
                <button
                  type="button"
                  onClick={() => adjustMinute(+15)}
                  className="w-7 h-7 rounded-lg bg-[var(--surface-3)] hover:bg-[var(--surface-2)] font-bold text-xs cursor-pointer flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Direct Input & Close Button */}
          <div className="flex items-center justify-between pt-1">
            <input
              type="time"
              value={val}
              onChange={e => {
                if (e.target.value) {
                  setVal(e.target.value)
                  onChange(e.target.value)
                }
              }}
              className="text-[12px] font-mono px-2.5 py-1 rounded-xl bg-[var(--surface-3)] text-[var(--label)] border border-black/5 dark:border-white/5 cursor-pointer"
            />
            <button
              type="button"
              onClick={onToggle}
              className="px-3.5 py-1 rounded-xl bg-[#0284C7] text-white text-[11px] font-black cursor-pointer shadow-xs"
            >
              ثبت زمان
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// Re-export for external consumers
export { getFirstIncompleteStep }

/**
 * Solar Hijri (شمسی) Birth Date Picker with year/month/day selectors and Persian age display
 */
export function PersianBirthDatePicker({ value, onChange }) {
  const parts = String(value || '1375/01/01').split('/')
  const initialYear = parseInt(parts[0], 10) || 1375
  const initialMonth = parseInt(parts[1], 10) || 1
  const initialDay = parseInt(parts[2], 10) || 1

  const [year, setYear] = useState(initialYear)
  const [month, setMonth] = useState(initialMonth)
  const [day, setDay] = useState(initialDay)
  const [showPicker, setShowPicker] = useState(false)

  useEffect(() => {
    const p = String(value || '').split('/')
    if (p.length === 3) {
      const y = parseInt(p[0], 10)
      const m = parseInt(p[1], 10)
      const d = parseInt(p[2], 10)
      if (y && m && d) {
        setYear(y)
        setMonth(m)
        setDay(d)
      }
    }
  }, [value])

  const handleAutofillBday = (raw) => {
    if (!raw) return
    try {
      const pd = getPersianDate(raw)
      if (pd?.year && pd?.month && pd?.day) {
        updateDate(pd.year, pd.month, pd.day)
      }
    } catch {}
  }

  const updateDate = (y, m, d) => {
    const formatted = `${y}/${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}`
    onChange(formatted)
  }

  const handleYearChange = y => {
    setYear(y)
    updateDate(y, month, day)
  }
  const handleMonthChange = m => {
    setMonth(m)
    updateDate(year, m, day)
  }
  const handleDayChange = d => {
    setDay(d)
    updateDate(year, month, d)
  }

  const approxAge = Math.max(10, Math.min(100, 1403 - year))
  const monthName = PERSIAN_MONTHS[month - 1] || 'فروردین'

  return (
    <div className="space-y-1.5 text-start">
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-bold text-[var(--label-3)]">تاریخ تولد (تقویم شمسی)</label>
        <span className="text-[11px] font-black text-[#0284C7] dark:text-sky-400 font-mono">
          سن تقریبی: {toPersianDigits(approxAge)} سال
        </span>
      </div>

      {/* Hidden input allowing browser/OS autofill for birth date */}
      <input
        type="date"
        name="bday"
        autoComplete="bday"
        tabIndex={-1}
        className="sr-only opacity-0 absolute pointer-events-none w-0 h-0"
        onChange={e => handleAutofillBday(e.target.value)}
        aria-hidden="true"
      />

      <div
        role="button"
        tabIndex={0}
        onClick={() => setShowPicker(prev => !prev)}
        className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 flex items-center justify-between cursor-pointer hover:bg-[var(--surface-3)] transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon name="calendar" style={{ fontSize: 16 }} className="text-[#0284C7]" />
          <span className="text-[14px] font-black font-mono text-[var(--label)]">
            {toPersianDigits(`${day} ${monthName} ${year}`)}
          </span>
        </div>
        <span className="text-[11px] font-bold bg-[#0284C7]/10 text-[#0284C7] dark:text-sky-300 px-2.5 py-1 rounded-xl">
          {showPicker ? 'بستن تقویم' : 'انتخاب تاریخ'}
        </span>
      </div>

      {showPicker && (
        <div className="p-3 rounded-2xl bg-[var(--surface-card)] border border-[#0284C7]/30 shadow-sm grid grid-cols-3 gap-2 text-center animate-fadeIn">
          <div>
            <label className="text-[10px] font-bold text-[var(--label-3)] block mb-1">روز</label>
            <select
              value={day}
              onChange={e => handleDayChange(Number(e.target.value))}
              className="w-full p-2 rounded-xl bg-[var(--surface-2)] text-[12px] font-black text-[var(--label)] border border-black/5 text-center font-mono cursor-pointer"
            >
              {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                <option key={d} value={d}>{toPersianDigits(d)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold text-[var(--label-3)] block mb-1">ماه</label>
            <select
              value={month}
              onChange={e => handleMonthChange(Number(e.target.value))}
              className="w-full p-2 rounded-xl bg-[var(--surface-2)] text-[12px] font-black text-[var(--label)] border border-black/5 text-center cursor-pointer"
            >
              {PERSIAN_MONTHS.map((m, idx) => (
                <option key={idx + 1} value={idx + 1}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold text-[var(--label-3)] block mb-1">سال</label>
            <select
              value={year}
              onChange={e => handleYearChange(Number(e.target.value))}
              className="w-full p-2 rounded-xl bg-[var(--surface-2)] text-[12px] font-black text-[var(--label)] border border-black/5 text-center font-mono cursor-pointer"
            >
              {Array.from({ length: 65 }, (_, i) => 1403 - 10 - i).map(y => (
                <option key={y} value={y}>{toPersianDigits(y)}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  )
}

// Steps that can be deferred with just-in-time unlocking in their dedicated views
export const DEFERRED_STEPS = {
  7: { name: 'اندازه‌گیری ابعاد بدن', path: '/measurements' },
  8: { name: 'پایشگر خواب و ریکاوری', path: '/sleep' },
  9: { name: 'برنامه رژیم غذایی', path: '/diet-plan' },
  14: { name: 'نقشه عضلات و تقارن', path: '/muscles' },
  15: { name: 'پرونده سلامت و پیشگیری از آسیب', path: '/health' },
  16: { name: 'مکمل‌ها و تغذیه ورزشی', path: '/nutrition' },
}

export const QUICK_STEP_INDICES = [0, 1, 2, 4, 5, 6, 10]

export const STEP_HEADERS = [
  { index: 0, titleFa: 'شغل و سبک زندگی', subtitleFa: 'کارت چیه و فعالیتت چطوره؟', category: 'لایف‌استایل', icon: 'person' },
  { index: 1, titleFa: 'مشخصات فردی و هویت', subtitleFa: 'نام، جنسیت و تاریخ تولد', category: 'پروفایل', icon: 'person' },
  { index: 2, titleFa: 'بزرگ‌ترین چالش ورزشی', subtitleFa: 'مهم‌ترین مانع و چالش تناسب اندام', category: 'انگیزش', icon: 'target' },
  { index: 3, titleFa: 'سابقه و تجربه تمرین', subtitleFa: 'سابقه ورزش و آشنایی با تمرینات', category: 'سطح بدنی', icon: 'chartLine' },
  { index: 4, titleFa: 'هدف اصلی از ورزش', subtitleFa: 'چشم‌انداز و اولویت بدنی', category: 'هدف‌گذاری', icon: 'trophy' },
  { index: 5, titleFa: 'قد و ساختار بدنی', subtitleFa: 'محاسبه استادیومتری و تناسب طولی', category: 'آنتروپومتری', icon: 'ruler' },
  { index: 6, titleFa: 'وزن، هدف وزنی و BMI', subtitleFa: 'محاسبه شاخص توده بدنی و نقطه بهینه', category: 'آنتروپومتری', icon: 'scale' },
  { index: 7, titleFa: 'اندازه‌گیری ابعاد بدن', subtitleFa: 'سایز سینه، دور کمر، بازو و ران', category: 'سایزگیری', icon: 'ruler' },
  { index: 8, titleFa: 'پایش خواب و ریکاوری', subtitleFa: 'ساعت خواب و ریتم شبانه‌روزی', category: 'ریکاوری', icon: 'moon' },
  { index: 9, titleFa: 'سبک و الگوی تغذیه', subtitleFa: 'رژیم غذایی و عادات خورد و خوراک', category: 'تغذیه', icon: 'plate' },
  { index: 10, titleFa: 'محل تمرین و امکانات', subtitleFa: 'امکانات ورزشی و محیط تمرین', category: 'امکانات', icon: 'house' },
  { index: 11, titleFa: 'دستگاه‌های بدنسازی', subtitleFa: 'تجهیزات و ماشین‌های تمرینی منتخب', category: 'تجهیزات', icon: 'machine' },
  { index: 12, titleFa: 'روزهای تمرین در هفته', subtitleFa: 'برنامه هفتگی تمرینات', category: 'زمان‌بندی', icon: 'calendar' },
  { index: 13, titleFa: 'مدت هر جلسه تمرینی', subtitleFa: 'کرونومتر مدت زمان بهینه هر جلسه', category: 'زمان‌بندی', icon: 'clock' },
  { index: 14, titleFa: 'عضلات هدف و تقارن', subtitleFa: 'نقشه تمرکز و اولویت رشد عضلات', category: 'آناتومی', icon: 'layers' },
  { index: 15, titleFa: 'پرونده سلامت و آسیب', subtitleFa: 'سوابق آسیب‌دیدگی و محدودیت‌ها', category: 'سلامت', icon: 'shield' },
  { index: 16, titleFa: 'مکمل‌ها و تغذیه ورزشی', subtitleFa: 'مکمل‌های مصرفی و ریکاوری پیشرفته', category: 'مکمل‌ها', icon: 'sparkles' },
]

export const LIST_SELECTION_REACTIONS = {
  occupation: {
    student: {
      tag: 'سرت با درس گرمه',
      title: 'هم درس، هم تمرین.',
      subtitle: 'جلسه‌های کوتاه و بدون وسیله؛ توی هر فاصله‌ای جا می‌شن.',
      desc: 'برنامه رو سبک و انعطاف‌پذیر می‌چینیم تا بدون لطمه به درست، پرانرژی و متناسب با وقتت جلو بری.',
    },
    desk_job: {
      tag: 'نشستن طولانی',
      title: 'رفع خستگی و رهایی ستون فقرات.',
      subtitle: 'حرکات اصلاحی و کششی ضدقوز.',
      desc: 'برنامه‌ای ویژه برای رهایی از سفتی گردن و شانه و افزایش گردش خون در طول روز.',
    },
    physical_job: {
      tag: 'کار پرتحرک و ایستاده',
      title: 'ریکاوری عضلات، انرژی پایدار.',
      subtitle: 'کاهش فشار روی مفاصل و زانوها.',
      desc: 'تمرکز روی تقویت مفاصل و ریکاوری تا در محیط کار احساس سبکی و قدرت کنی.',
    },
    business_owner: {
      tag: 'ذهن پرمشغله',
      title: 'بیشترین بازدهی در کمترین زمان.',
      subtitle: 'تمرین‌های هدفمند و فوق‌سریع.',
      desc: 'برنامه‌ای هماهنگ با تقویم فشرده و مشغله‌های مدیریتی‌ات بدون اتلاف حتی یک دقیقه.',
    },
    homemaker: {
      tag: 'تلاش مداوم در خانه',
      title: 'وقت طلایی، فقط برای خودت.',
      subtitle: 'تمرینات شاداب و دلنشین خانگی.',
      desc: 'جلسات بدون نیاز به دستگاه‌های سنگین، برای ساختن بدنی ورزیده و شاداب در منزل.',
    },
    shift_worker: {
      tag: 'ساعات متغیر',
      title: 'برنامه شناور، سازگار با ریتمت.',
      subtitle: 'هر موقع از شبانه‌روز که فرصت داشتی.',
      desc: 'مربی با برنامه حاضر منتظرته تا با هر الگوی شیفتی، ریتم ورزشت حفظ بشه.',
    },
    retired: {
      tag: 'سلامت مفاصل و آرامش',
      title: 'سرزندگی مداوم و جوانی بدن.',
      subtitle: 'تمرینات اصولی، ملایم و کنترل‌شده.',
      desc: 'برای حفظ تعادل، سلامت استخوان‌ها و نشاط روزمره در کمال ایمنی.',
    },
    job_seeker: {
      tag: 'شروع یک تحول نو',
      title: 'انرژی مثبت و نظم ذهنی.',
      subtitle: 'ورزش روزانه، بهترین محرک اعتمادبه‌نفس.',
      desc: 'ساختن آمادگی بدنی و ذهنی برای بهترین استفاده از فرصت‌های جدید زندگی.',
    },
    life_transition: {
      tag: 'فصل تازه زندگی',
      title: 'شروع قدرتمند و تحول نو.',
      subtitle: 'ساختن عادات پایدار و ورزیدگی.',
      desc: 'برنامه‌ریزی منعطف برای تطبیق با شرایط جدید زندگی و افزایش انرژی روزانه.',
    },
    other: {
      tag: 'ریتم شخصی تو',
      title: 'طراحی کاملاً اختصاصی.',
      subtitle: 'برای روزهای منحصربه‌فرد تو.',
      desc: 'برنامه‌ای منعطف که خودش را با سبک زندگی و شیوه کار اختصاصی‌ات هماهنگ می‌کند.',
    },
  },
  challenge: {
    time: {
      tag: 'مدیریت هوشمند زمان',
      title: 'جلسات فشرده ۲۰ تا ۳۰ دقیقه‌ای.',
      subtitle: 'حداکثر اثر در کمترین زمان ممکن.',
      desc: 'برنامه‌ای بهینه تا حتی در پرمشغله‌ترین روزها هم ریتم تمرینت پایدار بماند.',
    },
    lack_of_time: {
      tag: 'مدیریت هوشمند زمان',
      title: 'جلسات فشرده ۲۰ تا ۳۰ دقیقه‌ای.',
      subtitle: 'حداکثر اثر در کمترین زمان ممکن.',
      desc: 'برنامه‌ای بهینه تا حتی در پرمشغله‌ترین روزها هم ریتم تمرینت پایدار بماند.',
    },
    motivation: {
      tag: 'انگیزه و پایبندی',
      title: 'قدم‌های کوچک، نتایج بزرگ.',
      subtitle: 'پایش مستمر و مربی همیشه همراه.',
      desc: 'با شکستن مسیر به هدف‌های کوتاه‌مدت، اشتیاقت در طول مسیر پایدار خواهد ماند.',
    },
    lack_of_motivation: {
      tag: 'انگیزه و پایبندی',
      title: 'قدم‌های کوچک، نتایج بزرگ.',
      subtitle: 'پایش مستمر و مربی همیشه همراه.',
      desc: 'با شکستن مسیر به هدف‌های کوتاه‌مدت، اشتیاقت در طول مسیر پایدار خواهد ماند.',
    },
    cost: {
      tag: 'اقتصادی و باکیفیت',
      title: 'تخصصی‌ترین مربی، بدون هزینه گزاف.',
      subtitle: 'تمام ابزارهای پریمیوم در دسترس تو.',
      desc: 'نیازی به صرف هزینه‌های سنگین نیست؛ با بالاترین استاندارد علمی کنارت هستیم.',
    },
    equipment: {
      tag: 'باشگاه در هر فضا',
      title: 'تمرین مؤثر با وسایل در دسترس.',
      subtitle: 'سازگار با امکانات موجود شما.',
      desc: 'برنامه به صورت کاملاً هوشمند بر اساس تجهیزات فعلی شما بهینه‌سازی می‌شود.',
    },
    no_gym_access: {
      tag: 'باشگاه در خانه تو',
      title: 'تمرین مؤثر بدون وسایل گران.',
      subtitle: 'فقط با وزن بدن، کش و دمبل خانگی.',
      desc: 'حرکات قدرتی و چربی‌سوزی عالی که در هر فضایی به سادگی قابل اجرا هستند.',
    },
    coach: {
      tag: 'مربی هوشمند همراه',
      title: 'هدایت علمی، گام به گام.',
      subtitle: 'پاسخ به ابهامات و بازطراحی دوره‌ای برنامه.',
      desc: 'هیچ‌وقت در باشگاه یا تمرین سردرگم نمی‌مانی؛ مسیر کاملاً مشخص و علمی است.',
    },
    consistency: {
      tag: 'استمرار و ریتم پایدار',
      title: 'عادت‌سازی، نه فشار طاقت‌فرسا.',
      subtitle: 'پیگیری روزانه و انگیزه‌بخشی مداوم.',
      desc: 'با تکنیک‌های روانشناسی ورزشی، ورزش به بخش لذت‌بخش و ثابت روزت تبدیل می‌شود.',
    },
    joint_pain: {
      tag: 'محافظت از مفاصل',
      title: 'ورزش ایمن و توانبخشی حرکتی.',
      subtitle: 'تمرینات اصلاحی بدون ضربه سنگین.',
      desc: 'تمام حرکات آسیب‌رسان فیلتر و تمرکز روی پایداری و تقویت تاندون‌ها قرار می‌گیرد.',
    },
    nutrition_confusion: {
      tag: 'تغذیه شفاف و علمی',
      title: 'بدون رژیم‌های سخت و غیرواقعی.',
      subtitle: 'تعادل کالری و ماکروها با سفره خانوادگی.',
      desc: 'راهنمای شفاف و گام‌به‌گام برای اینکه با لذت غذا بخوری و به هدفت برسی.',
    },
    plateaus: {
      tag: 'شکستن استپ بدنی',
      title: 'شوک به عضلات و پیشرفت نو.',
      subtitle: 'تغییر هوشمند متغیرهای تمرین و بار.',
      desc: 'بدنت را از حالت سازگاری خارج کرده و فاز جدیدی از رشد و چربی‌سوزی را کلید می‌زنیم.',
    },
    other: {
      tag: 'پشتیبانی اختصاصی',
      title: 'مسیر متناسب با شرایط تو.',
      subtitle: 'راهکارهای شخصی‌سازی شده.',
      desc: 'برای هر مانعی راه‌حل علمی و ساده‌ای در نظر گرفته‌ایم تا بدون دغدغه پیش بروی.',
    },
  },
  experience: {
    under_1y: {
      tag: 'شروع پرانرژی',
      title: 'قدم اول؛ محکم و استاندارد.',
      subtitle: 'یادگیری فرم صحیح و بیومکانیک حرکات.',
      desc: 'از پایه‌ای‌ترین اصول شروع می‌کنیم تا پایه‌های قدرتت کاملاً ایمن ساخته شود.',
    },
    beginner: {
      tag: 'شروع پرانرژی',
      title: 'قدم اول؛ محکم و استاندارد.',
      subtitle: 'یادگیری فرم صحیح و بیومکانیک حرکات.',
      desc: 'از پایه‌ای‌ترین اصول شروع می‌کنیم تا پایه‌های قدرتت کاملاً ایمن ساخته شود.',
    },
    '1_to_2y': {
      tag: 'مسیر روبه‌رشد',
      title: 'پتانسیل عالی برای تحول بدنی.',
      subtitle: 'ایجاد اضافه بار تدریجی و فرم‌گیری عضلات.',
      desc: 'سرعت پیشرفت بدنت در این مرحله فوق‌العاده است و خیلی زود متوجه تغییرات می‌شوی.',
    },
    under_one_year: {
      tag: 'مسیر روبه‌رشد',
      title: 'پتانسیل عالی برای تحول بدنی.',
      subtitle: 'ایجاد اضافه بار تدریجی و فرم‌گیری عضلات.',
      desc: 'سرعت پیشرفت بدنت در این مرحله فوق‌العاده است و خیلی زود متوجه تغییرات می‌شوی.',
    },
    '2_to_4y': {
      tag: 'ورزشکار باتجربه',
      title: 'بهینه‌سازی و تفکیک حرفه‌ای.',
      subtitle: 'ارتقای رکوردها و تقارن عضلانی.',
      desc: 'برنامه را برای شکستن روتین‌های تکراری و ساختن فیزیکی متمایز تنظیم می‌کنیم.',
    },
    one_to_three_years: {
      tag: 'ورزشکار باتجربه',
      title: 'بهینه‌سازی و تفکیک حرفه‌ای.',
      subtitle: 'ارتقای رکوردها و تقارن عضلانی.',
      desc: 'برنامه را برای شکستن روتین‌های تکراری و ساختن فیزیکی متمایز تنظیم می‌کنیم.',
    },
    over_4y: {
      tag: 'سطح پیشرفته',
      title: 'پریودایزیشن تخصصی.',
      subtitle: 'مدیریت خستگی، ریکاوری و اوج توانایی.',
      desc: 'استراتژی‌های پیشرفته تمرینی برای رسیدن به بالاترین سقف پتانسیل ژنتیکی.',
    },
    over_three_years: {
      tag: 'سطح پیشرفته',
      title: 'پریودایزیشن تخصصی.',
      subtitle: 'مدیریت خستگی، ریکاوری و اوج توانایی.',
      desc: 'استراتژی‌های پیشرفته تمرینی برای رسیدن به بالاترین سقف پتانسیل ژنتیکی.',
    },
  },
  goal: {
    hypertrophy: {
      tag: 'عضله‌سازی و هایپرتروفی',
      title: 'کمی قوی‌تر، عضلانی‌تر.',
      subtitle: 'پنجره طلایی هایپرتروفی.',
      desc: 'تمرکز بر بار پیش‌رونده و حجم تمرینی بهینه برای ساختن توده عضلانی باکیفیت.',
    },
    muscle_hypertrophy: {
      tag: 'عضله‌سازی و هایپرتروفی',
      title: 'کمی قوی‌تر، عضلانی‌تر.',
      subtitle: 'پنجره طلایی هایپرتروفی.',
      desc: 'تمرکز بر بار پیش‌رونده و حجم تمرینی بهینه برای ساختن توده عضلانی باکیفیت.',
    },
    fat_loss: {
      tag: 'چربی‌سوزی و تفکیک',
      title: 'کمی سبک‌تر و چابک‌تر.',
      subtitle: 'سوزاندن چربی‌ها همراه با حفظ کامل عضلات.',
      desc: 'ترکیب تمرینات قدرتی و متناوب برای بالا بردن سوخت‌وساز در طول ۲۴ ساعت شبانه‌روز.',
    },
    fat_loss_tone: {
      tag: 'چربی‌سوزی و تفکیک',
      title: 'کمی سبک‌تر و چابک‌تر.',
      subtitle: 'سوزاندن چربی‌ها همراه با حفظ کامل عضلات.',
      desc: 'ترکیب تمرینات قدرتی و متناوب برای بالا بردن سوخت‌وساز در طول ۲۴ ساعت شبانه‌روز.',
    },
    strength: {
      tag: 'قدرت و توان بدنی',
      title: 'قدرت پولادین و انفجاری.',
      subtitle: 'افزایش رکوردهای حرکات پایه‌ای.',
      desc: 'تمرکز روی حرکات ترکیبی و سیستم عصبی-عضلانی برای تقویت حداکثر توان بدن.',
    },
    strength_power: {
      tag: 'قدرت و توان بدنی',
      title: 'قدرت پولادین و انفجاری.',
      subtitle: 'افزایش رکوردهای حرکات پایه‌ای.',
      desc: 'تمرکز روی حرکات ترکیبی و سیستم عصبی-عضلانی برای تقویت حداکثر توان بدن.',
    },
    fitness: {
      tag: 'تندرستی و شادابی',
      title: 'سلامت پایدار و انرژی بالا.',
      subtitle: 'سرزندگی و آرامش در تمام طول روز.',
      desc: 'تقویت سلامت قلب و عروق، افزایش انعطاف‌پذیری و دفع استرس‌های روزمره.',
    },
    general_health: {
      tag: 'تندرستی و شادابی',
      title: 'سلامت پایدار و انرژی بالا.',
      subtitle: 'سرزندگی و آرامش در تمام طول روز.',
      desc: 'تقویت سلامت قلب و عروق، افزایش انعطاف‌پذیری و دفع استرس‌های روزمره.',
    },
    recovery: {
      tag: 'ریکاوری و خواب عمیق',
      title: 'آرامش اعصاب و ترمیم سلولی.',
      subtitle: 'کاهش کورتیزول و بهبود خواب شبانه.',
      desc: 'تمرکز بر تکنیک‌های ضد استرس، افزایش انعطاف‌پذیری و بازسازی کامل بافت‌های خسته.',
    },
    endurance_stamina: {
      tag: 'استقامت و چابکی',
      title: 'نفس گرم و استقامت طولانی.',
      subtitle: 'بدنی خستگی‌ناپذیر در فعالیت‌های طولانی.',
      desc: 'ارتقای ظرفیت ریوی و توان هوازی بالا برای لذت بردن از چالش‌های پرتحرک.',
    },
  },
  diet: {
    normal_balanced: {
      tag: 'تغذیه متعادل',
      title: 'سفره سلامت و متنوع.',
      subtitle: 'بدون حذف بی‌دلیل غذاهای موردعلاقه.',
      desc: 'تعادل دقیق پروتئین، کربوهیدرات و چربی‌های مفید بر مبنای غذاهای اصیل روزمره.',
    },
    high_protein: {
      tag: 'پروتئین بالا',
      title: 'سوخت عضله‌سازی و سیری پایدار.',
      subtitle: 'تسریع ریکاوری و حفظ بافت عضلانی.',
      desc: 'تأمین بهینه اسیدهای آمینه ضروری برای رشد تارهای عضلانی و کاهش ذخایر چربی.',
    },
    keto: {
      tag: 'لوکرب و کتوژنیک',
      title: 'چربی‌سوزی متابولیک.',
      subtitle: 'کنترل اشتها و ثبات سطح انرژی.',
      desc: 'تطبیق متابولیسم برای بهره‌گیری موثر از ذخایر چربی بدون احساس افت قند خون.',
    },
    low_carb_keto: {
      tag: 'لوکرب و کتوژنیک',
      title: 'چربی‌سوزی متابولیک.',
      subtitle: 'کنترل اشتها و ثبات سطح انرژی.',
      desc: 'تطبیق متابولیسم برای بهره‌گیری موثر از ذخایر چربی بدون احساس افت قند خون.',
    },
    vegetarian: {
      tag: 'گیاه‌خواری',
      title: 'سلامت سبز و پاک.',
      subtitle: 'ترکیب هوشمند منابع پروتئین گیاهی.',
      desc: 'برنامه‌ای غنی از حبوبات، سویا و دانه‌ها برای تأمین کلیه پروتئین‌ها و املاح ضروری.',
    },
    vegan: {
      tag: 'تغذیه گیاهی کامل (Vegan)',
      title: 'تغذیه کاملاً گیاهی و پاک.',
      subtitle: 'تنوع منابع گیاهی و آمینو اسیدها.',
      desc: 'طراحی تخصصی برای تأمین کامل پروتئین، ویتامین B12 و آهن بدون افت انرژی.',
    },
    fasting: {
      tag: 'فستینگ متناوب',
      title: 'هماهنگی با پنجره تغذیه.',
      subtitle: 'تنظیم ساعت تمرین با زمان وعده‌ها.',
      desc: 'استفاده حداکثری از حساسیت انسولینی و پاکسازی سلولی در زمان‌بندی هوشمند غذا.',
    },
    none: {
      tag: 'سفره آزاد و متنوع',
      title: 'رژیم متعادل و بدون محدودیت خاص.',
      subtitle: 'کنترل هوشمند کالری و پرس غذاها.',
      desc: 'بدون حذف هیچ گروه غذایی، با تنظیم هوشمندانه مقدار مصرف به وزن ایده‌آل برس.',
    },
    other: {
      tag: 'سبک اختصاصی تغذیه',
      title: 'رژیم هماهنگ با سبک زندگی شما.',
      subtitle: 'تعادل درشت‌مغذی‌ها متناسب با بدن.',
      desc: 'برنامه غذایی بر اساس ترجیحات و عادات غذایی شخصی‌تان بهینه‌سازی می‌شود.',
    },
  },
  location: {
    commercial_gym: {
      tag: 'باشگاه بدنسازی',
      title: 'دسترسی کامل به امکانات.',
      subtitle: 'استفاده از تمام هالترها، دمبل‌ها و دستگاه‌ها.',
      desc: 'برنامه‌ای متنوع با حرکات آزاد و ایزوله برای فرم‌دهی دقیق به تمام زوایای عضلات.',
    },
    gym: {
      tag: 'باشگاه بدنسازی',
      title: 'دسترسی کامل به امکانات.',
      subtitle: 'استفاده از تمام هالترها، دمبل‌ها و دستگاه‌ها.',
      desc: 'برنامه‌ای متنوع با حرکات آزاد و ایزوله برای فرم‌دهی دقیق به تمام زوایای عضلات.',
    },
    home_gym: {
      tag: 'باشگاه خانگی (Home Gym)',
      title: 'استفاده حداکثری از وسایل شخصی.',
      subtitle: 'تمرین در آرامش با تجهیزات خانگی.',
      desc: 'برنامه بر اساس تجهیزات اختصاصی شما چیده می‌شود تا بالاترین بهره را ببری.',
    },
    private_gym: {
      tag: 'باشگاه خصوصی',
      title: 'محیط متمرکز و بدون شلوغی.',
      subtitle: 'اجرای دقیق سوپرست‌ها و برنامه‌های فشرده.',
      desc: 'بهره‌گیری کامل از خلوتی سالن برای استراحت‌های زمان‌بندی شده دقیق.',
    },
    home: {
      tag: 'تمرین در منزل',
      title: 'باشگاه خصوصی در اتاق تو.',
      subtitle: 'راحت، در دسترس و بدون اتلاف زمان رفت‌وآمد.',
      desc: 'طراحی تخصصی با وزن بدن، کش و وسایل ساده خانگی با بیشترین بازدهی ممکن.',
    },
    outdoor: {
      tag: 'فضای باز و پارک',
      title: 'ورزش در هوای آزاد.',
      subtitle: 'طراوت، کلیستنیکس و تمرینات پویا.',
      desc: 'تمرینات عملکردی و پرانرژی در دل طبیعت و فضاهای باز شهری.',
    },
    outdoors: {
      tag: 'فضای باز و پارک',
      title: 'ورزش در هوای آزاد.',
      subtitle: 'طراوت، کلیستنیکس و تمرینات پویا.',
      desc: 'تمرینات عملکردی و پرانرژی در دل طبیعت و فضاهای باز شهری.',
    },
  },
  workoutDays: {
    1: {
      tag: 'شروع حساب‌شده',
      title: 'یک جلسه طلایی فول‌بادی.',
      subtitle: 'تمرکز روی حرکات مادر و پربازده.',
      desc: 'ایجاد انگیزه اولیه و حفظ تعادل بدنی بدون احساس فشار بیش از حد.',
    },
    2: {
      tag: 'تمرین سبک و موثر',
      title: 'دو جلسه فشرده و باکیفیت.',
      subtitle: 'تحریک کامل عضلات در دو نوبت مجزا.',
      desc: 'بهترین تقسیم‌بندی برای افراد پرمشغله با ریکاوری عالی در طول هفته.',
    },
    3: {
      tag: 'تعادل ایده‌آل',
      title: 'فرمول طلایی فیتنس.',
      subtitle: 'سه روز در هفته، بهترین نسبت تمرین به استراحت.',
      desc: 'محبوب‌ترین الگوی ورزشی جهان برای پیشرفت مداوم و همیشگی.',
    },
    4: {
      tag: 'ریتم پیشرفته',
      title: 'تفکیک هوشمند عضلات.',
      subtitle: 'اسپلیت بالاتنه و پایین‌تنه با تمرکز بالا.',
      desc: 'ایجاد اضافه بار هدفمند و فرصت کافی برای ریکاوری فیبرهای عضلانی.',
    },
    5: {
      tag: 'تعهد سطح بالا',
      title: 'پیشرفت سریع و فیزیک حرفه‌ای.',
      subtitle: 'تفکیک تخصصی بخش‌های مختلف بدن.',
      desc: 'سرعت بالای تغییرات بدنی همراه با برنامه‌ریزی دقیق استراحت فعال.',
    },
    6: {
      tag: 'سطح قهرمانی',
      title: 'نهایت انگیزه و نظم پولادین.',
      subtitle: 'اسپلیت فشاری/کششی/پا در اوج شدت.',
      desc: 'برنامه‌ریزی تخصصی با مدیریت دقیق بار کاری تا بدنت وارد فاز بیش‌تمرینی نشود.',
    },
    7: {
      tag: 'زندگی ورزشی روزانه',
      title: 'ورزش به عنوان ریتم همیشگی زندگی.',
      subtitle: 'تلفیق قدرت، هوازی، کشش و موبیلیتی.',
      desc: 'جلسات سنگین در کنار روزهای ملایم یوگا و پیاده‌روی برای شادابی مداوم بدن.',
    },
  },
}

/**
 * Comprehensive 17-step Body & Fitness Analysis Flow (آنالیز جامع ۱۷ مرحله‌ای فیتنس و فیزیولوژی)
 * Accessible on-demand for deep physical modeling and AI routine prescription.
 * Supports progressive profiling ('quick' mode = 7 day-1 core steps, 'full' mode = 17 comprehensive steps).
 */
export default function ComprehensiveBodyAnalysisSheet({
  S,
  update,
  toast,
  close,
  isFa = true,
  startAtStep = null,
  mode = 'full',
}) {
  const user = useStore(s => s.user)
  const currentProfile = useMemo(() => profileOf(S, user), [S, user])

  const hasCompletedAnalysis = useMemo(() => {
    return Boolean(
      currentProfile?.fullAnalysisDone ||
      currentProfile?.deepProfileDone ||
      getQuestionnaireStats(currentProfile)?.isComplete
    )
  }, [currentProfile])

  const [profilingMode, setProfilingMode] = useState(mode || 'full') // 'quick' | 'full'
  const isQuickMode = profilingMode === 'quick'

  const activeStepsList = useMemo(() => {
    return isQuickMode ? QUICK_STEP_INDICES : Array.from({ length: 17 }, (_, i) => i)
  }, [isQuickMode])

  // Current Step: 0 to 16 (display 1 to 17) - Auto resume to first unfilled step if startAtStep is null/undefined
  const initialStep = useMemo(() => {
    if (typeof startAtStep === 'number' && startAtStep >= 0 && startAtStep < 17) {
      return startAtStep
    }
    const firstIncomplete = getFirstIncompleteStep(currentProfile)
    if (isQuickMode && !QUICK_STEP_INDICES.includes(firstIncomplete)) {
      return QUICK_STEP_INDICES.find(idx => idx >= firstIncomplete) ?? 0
    }
    return firstIncomplete
  }, [startAtStep, currentProfile, isQuickMode])

  const [step, setStep] = useState(initialStep)

  // 1. Occupation & Lifestyle (کارت چیه؟)
  const [occupation, setOccupation] = useState(currentProfile.occupation || currentProfile.specialty || 'student')

  // 2. Identity & Solar Birth Date
  const [fullName, setFullName] = useState(currentProfile.fullName || '')
  const [gender, setGender] = useState(currentProfile.gender || 'male')
  const [mascotName, setMascotName] = useState(currentProfile.mascotName || 'فندق')
  const [mascotColor, setMascotColor] = useState(currentProfile.mascotColor || 'blue')
  const [avatarId, setAvatarId] = useState(currentProfile.avatarId || 'lion_beast')
  const [birthDate, setBirthDate] = useState(currentProfile.birthDate || '1375/01/01')
  const [bloodType, setBloodType] = useState(currentProfile.bloodType || '')

  // 3. Biggest Challenge
  const [biggestChallenge, setBiggestChallenge] = useState(currentProfile.biggestChallenge || 'consistency')

  // 4. Training Experience
  const [trainingExperience, setTrainingExperience] = useState(currentProfile.trainingExperienceRange || '1_to_2y')

  // 5. Weekly Workout Days (1 to 7) & Derived Daily Activity
  const [workoutDays, setWorkoutDays] = useState(currentProfile.workoutDaysPerWeek || 4)
  const dailyActivity = useMemo(() => {
    const d = Number(workoutDays) || 4
    if (d <= 2) return 'light'
    if (d <= 4) return 'moderate'
    if (d <= 6) return 'heavy'
    return 'extreme'
  }, [workoutDays])

  // 6. Fitness Goal
  const [goal, setGoal] = useState(currentProfile.goal || 'hypertrophy')

  // 7. Height & Body Frame
  const [heightUnit, setHeightUnit] = useState('metric') // 'metric' | 'imperial'
  const [heightCm, setHeightCm] = useState(currentProfile.heightCm || 178)

  // 8. Weight, Target Weight, Blood Type & BMI
  const [weightKg, setWeightKg] = useState(currentProfile.weightKg || 76)
  const [targetWeightKg, setTargetWeightKg] = useState(currentProfile.targetWeightKg || currentProfile.weightKg || 78)

  // 9. Body Measurements (Optional)
  const [measurements, setMeasurements] = useState(currentProfile.bodyMeasurements || {})
  const [activeMeasurementKey, setActiveMeasurementKey] = useState('chest')

  // 10. Circadian Rhythm & Sleep
  const [wakeTime, setWakeTime] = useState(currentProfile.wakeTime || '07:00')
  const [sleepTime, setSleepTime] = useState(currentProfile.sleepTime || '23:00')
  const [openTimePicker, setOpenTimePicker] = useState(null) // 'wake' | 'sleep' | null

  // 11. Dietary Style
  const [dietaryStyle, setDietaryStyle] = useState(currentProfile.dietaryStyle || 'none')

  // 12. Workout Location
  const [workoutLocation, setWorkoutLocation] = useState(currentProfile.workoutLocation || 'commercial_gym')

  // 13. Preferred Gym Machines & Accessible Equipment
  const [preferredMachines, setPreferredMachines] = useState(
    Array.isArray(currentProfile.preferredMachines) && currentProfile.preferredMachines.length
      ? currentProfile.preferredMachines
      : ['barbell_racks', 'dumbbells', 'cables']
  )
  const [equipment, setEquipment] = useState(
    Array.isArray(currentProfile.accessibleEquipment) && currentProfile.accessibleEquipment.length
      ? currentProfile.accessibleEquipment
      : ['barbell', 'dumbbell', 'machines']
  )

  // 14. Workout Duration per Session
  const [sessionDuration, setSessionDuration] = useState(currentProfile.sessionDurationMinutes || currentProfile.sessionDuration || 60)

  // 16. Target Muscle Focus (Front & Back View + Interactive SVG BodyMap)
  const [muscleTab, setMuscleTab] = useState('map') // 'map' | 'list'
  const [muscleView, setMuscleView] = useState('front') // 'front' | 'back'
  const [focusMuscles, setFocusMuscles] = useState(
    Array.isArray(currentProfile.focusMuscles) && currentProfile.focusMuscles.length
      ? currentProfile.focusMuscles
      : ['chest', 'shoulders']
  )

  // Dynamic Heatmap load mapping for BodyMap SVG
  const bodyMapLoad = useMemo(() => {
    const load = {}
    focusMuscles.forEach(id => {
      const slugs = FOCUS_TO_BODYMAP_SLUGS[id] || [id]
      slugs.forEach(s => {
        load[s] = 12
      })
    })
    return load
  }, [focusMuscles])

  // 17. Injuries & Limitations (Yes/No + Image Cards)
  const [hasInjuries, setHasInjuries] = useState(currentProfile.hasInjuries || false)
  const [injuryZones, setInjuryZones] = useState(
    Array.isArray(currentProfile.injuryZones) ? currentProfile.injuryZones : []
  )

  // 18. Supplements & Recovery
  const [supplements, setSupplements] = useState(
    Array.isArray(currentProfile.supplements) && currentProfile.supplements.length
      ? currentProfile.supplements
      : ['whey', 'creatine']
  )

  // Calculations
  const bmiInfo = useMemo(() => calculateBMI(Number(heightCm), Number(weightKg)), [heightCm, weightKg])
  const bmrValue = useMemo(() => calculateBMR(Number(heightCm), Number(weightKg), gender, birthDate), [heightCm, weightKg, gender, birthDate])

  const TOTAL_STEPS = activeStepsList.length
  const currentStepPos = activeStepsList.includes(step) ? activeStepsList.indexOf(step) : 0
  const currentStepNum = currentStepPos + 1
  const progressPercent = Math.round((currentStepNum / TOTAL_STEPS) * 100)
  const isFirstStep = currentStepPos <= 0
  const isLastStep = currentStepPos >= activeStepsList.length - 1

  const currentMeta = STEP_HEADERS[step] || {
    titleFa: isFa ? `مرحله ${toPersianDigits(currentStepNum)}` : `Step ${currentStepNum}`,
    subtitleFa: '',
    category: isFa ? 'آنالیز بدن' : 'Body Analysis',
    icon: 'clipboard',
  }

  const toggleMultiItem = (list, setList, id) => {
    setList(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  const toggleSupplement = (id) => {
    setSupplements(prev => {
      if (id === 'none') {
        return prev.includes('none') ? [] : ['none']
      }
      const filtered = prev.filter(x => x !== 'none')
      return filtered.includes(id) ? filtered.filter(x => x !== id) : [...filtered, id]
    })
  }

  const toggleMachine = (machineId) => {
    const isSelected = preferredMachines.includes(machineId)
    const nextMachines = isSelected
      ? preferredMachines.filter(x => x !== machineId)
      : [...preferredMachines, machineId]
    setPreferredMachines(nextMachines)

    const opt = (GYM_MACHINES_OPTIONS || []).find(m => m.id === machineId)
    if (!isSelected && opt?.equipment?.length) {
      setEquipment(prev => {
        const nextSet = new Set(prev)
        opt.equipment.forEach(eq => nextSet.add(eq))
        return Array.from(nextSet)
      })
    }
  }

  // Synchronize filled data to store immediately so settings and biometrics reflect changes in real-time
  const [healthImporting, setHealthImporting] = useState(false)
  const handleImportAppleHealth = async () => {
    setHealthImporting(true)
    try {
      await requestHealthPermissions()
      const data = await readHealthProfile()
      if (!data) {
        toast?.(isFa ? 'اطلاعاتی از Apple Health دریافت نشد یا دسترسی غیرفعال است.' : 'No data received from Apple Health or permission not granted.')
        return
      }
      const importedFields = []
      if (data.biologicalSex === 'male' || data.biologicalSex === 'female') {
        setGender(data.biologicalSex)
        importedFields.push(isFa ? 'جنسیت' : 'gender')
      }
      if (data.birthDate) {
        try {
          const pd = getPersianDate(data.birthDate)
          if (pd?.year && pd?.month && pd?.day) {
            setBirthDate(`${pd.year}/${String(pd.month).padStart(2, '0')}/${String(pd.day).padStart(2, '0')}`)
            importedFields.push(isFa ? 'تاریخ تولد' : 'birth date')
          }
        } catch {}
      }
      if (data.heightCm && Number(data.heightCm) > 0) {
        setHeightCm(Math.round(Number(data.heightCm)))
        importedFields.push(isFa ? 'قد' : 'height')
      }
      if (data.weightKg && Number(data.weightKg) > 0) {
        setWeightKg(Math.round(Number(data.weightKg) * 10) / 10)
        importedFields.push(isFa ? 'وزن' : 'weight')
      }

      // Read past workout history to infer experience years & weekly frequency
      const history = await readWorkoutHistory().catch(() => null)
      if (history) {
        if (history.experienceYearsRange) {
          setTrainingExperience(history.experienceYearsRange)
          importedFields.push(isFa ? 'سابقه ورزشی' : 'workout experience')
        }
        if (history.inferredWorkoutDaysPerWeek) {
          setWorkoutDays(history.inferredWorkoutDaysPerWeek)
          importedFields.push(isFa ? 'روزهای تمرین هفتگی' : 'weekly workout days')
        }
      }

      if (importedFields.length) {
        toast?.(isFa ? `اطلاعات (${importedFields.join('، ')}) با موفقیت از Apple Health فراخوانی شد.` : `Successfully imported (${importedFields.join(', ')}) from Apple Health.`)
      } else {
        toast?.(isFa ? 'داده‌ای در Apple Health ثبت نشده بود.' : 'No profile metrics found in Apple Health.')
      }
    } catch (e) {
      toast?.((isFa ? 'خطا در ارتباط با Apple Health: ' : 'Apple Health error: ') + (e?.message || ''))
    } finally {
      setHealthImporting(false)
    }
  }

  const syncCurrentDataToStore = (overrides = {}) => {
    if (!update) return
    const fName = String(fullName || '').trim() || currentProfile.fullName || ''
    const updates = {
      occupation,
      specialty: occupation,
      specialtyOther: currentProfile.specialtyOther || '',
      preferredMachines,
      sports: currentProfile.sports || ['بدنسازی'],
      fullName: fName,
      gender,
      mascotName,
      mascotColor,
      avatarId,
      birthDate: String(birthDate || '').trim(),
      bloodType: bloodType || currentProfile.bloodType || '',
      biggestChallenge,
      trainingExperienceRange: trainingExperience,
      dailyActivityIntensity: dailyActivity,
      goal,
      heightCm: Number(heightCm) > 0 ? Number(heightCm) : null,
      weightKg: Number(weightKg) > 0 ? Number(weightKg) : null,
      targetWeightKg: Number(targetWeightKg) > 0 ? Number(targetWeightKg) : null,
      bodyMeasurements: measurements,
      wakeTime,
      sleepTime,
      dietaryStyle,
      workoutLocation,
      accessibleEquipment: equipment,
      workoutDaysPerWeek: Number(workoutDays) || 3,
      sessionDurationMinutes: Number(sessionDuration) || 60,
      sessionDuration: Number(sessionDuration) || 60,
      focusMuscles,
      hasInjuries,
      injuryZones: hasInjuries ? injuryZones : [],
      supplements,
      ...overrides,
    }

    try {
      syncProfileFields({
        mascotName,
        mascotColor,
        gender,
        age: Number(updates.age) || undefined,
        occupation,
        dailyActivityLevel: dailyActivity,
        goal,
        heightCm: Number(heightCm) > 0 ? Number(heightCm) : undefined,
        weightKg: Number(weightKg) > 0 ? Number(weightKg) : undefined,
        targetWeightKg: Number(targetWeightKg) > 0 ? Number(targetWeightKg) : undefined,
        workoutDaysPerWeek: Number(workoutDays) || 3,
        workoutLocation,
        sessionDurationMinutes: Number(sessionDuration) || 60,
        focusMuscles,
        injuries: hasInjuries ? injuryZones : [],
        dietaryStyle,
        waistCm: measurements?.waist,
        wristCm: measurements?.wrist,
      }, update)
    } catch {}

    update(s => {
      const next = withProfileUpdated(s, updates)
      Object.assign(s, next)

      // Auto-activate equipment profile and filtering
      if (Array.isArray(equipment) && equipment.length > 0) {
        const activeId = s.activeEquipId || 'default'
        const profiles = Array.isArray(s.equipProfiles) ? [...s.equipProfiles] : []
        const pIdx = profiles.findIndex(p => p.id === activeId)
        if (pIdx >= 0) {
          profiles[pIdx] = {
            ...profiles[pIdx],
            equipment: [...equipment],
            accV: 1,
          }
        } else {
          profiles.unshift({
            id: activeId,
            name: 'تجهیزات من',
            equipment: [...equipment],
            accV: 1,
          })
        }
        s.equipProfiles = profiles
        s.activeEquipId = activeId
        s.equipFilterOn = true
      }
    })
  }

  // Auto-sync whenever user leaves or component unmounts
  useEffect(() => {
    return () => {
      syncCurrentDataToStore()
    }
  }, [
    occupation, preferredMachines, fullName, gender, mascotName, mascotColor, avatarId, birthDate, bloodType, biggestChallenge,
    trainingExperience, dailyActivity, goal, heightCm, weightKg, targetWeightKg,
    measurements, wakeTime, sleepTime, dietaryStyle, workoutLocation, equipment,
    workoutDays, sessionDuration, focusMuscles, hasInjuries, injuryZones, supplements
  ])

  const handleClose = () => {
    vibrate(6)
    syncCurrentDataToStore()
    if (close) close()
  }

  const handleResetToStart = () => {
    vibrate(10)
    syncCurrentDataToStore()
    setStep(activeStepsList[0] || 0)
  }

  const handlePrev = () => {
    vibrate(8)
    syncCurrentDataToStore()
    if (isQuickMode) {
      const prevPos = Math.max(0, currentStepPos - 1)
      setStep(activeStepsList[prevPos])
    } else {
      setStep(s => Math.max(0, s - 1))
    }
  }

  const handleNext = () => {
    vibrate(8)
    syncCurrentDataToStore()
    if (isQuickMode) {
      if (currentStepPos >= activeStepsList.length - 1) {
        handleComplete()
        return
      }
      const nextPos = Math.min(activeStepsList.length - 1, currentStepPos + 1)
      setStep(activeStepsList[nextPos])
    } else {
      setStep(s => Math.min(TOTAL_STEPS - 1, s + 1))
    }
  }

  // Handle Final Submit
  const handleComplete = () => {
    const finalUpdates = {
      fullAnalysisDone: true,
      deepProfileDone: true,
    }
    syncCurrentDataToStore(finalUpdates)

    let bonusResult = null

    update(s => {
      // Grant +20 days bonus if not claimed yet (total 30 days)
      if (!s.subscription) s.subscription = {}
      bonusResult = grantProfileBonus(s.subscription)
      if (bonusResult?.granted && bonusResult.sub) {
        s.subscription = bonusResult.sub
      }

      // Auto load fitting trial plan if user has no routines
      if (!Array.isArray(s.routines) || s.routines.length === 0) {
        const trialPlan = buildTailoredTrialPlan({
          occupation,
          specialty: occupation,
          preferredMachines,
          sports: currentProfile.sports || ['بدنسازی'],
          fullName: String(fullName || '').trim() || currentProfile.fullName,
          gender,
          mascotName,
          mascotColor,
          avatarId,
          birthDate: String(birthDate || '').trim(),
          bloodType: bloodType || currentProfile.bloodType,
          biggestChallenge,
          trainingExperienceRange: trainingExperience,
          dailyActivityIntensity: dailyActivity,
          goal,
          heightCm: Number(heightCm) || null,
          weightKg: Number(weightKg) || null,
          targetWeightKg: Number(targetWeightKg) || null,
          bodyMeasurements: measurements,
          wakeTime,
          sleepTime,
          dietaryStyle,
          workoutLocation,
          accessibleEquipment: equipment,
          workoutDaysPerWeek: Number(workoutDays) || 3,
          sessionDurationMinutes: Number(sessionDuration) || 60,
          sessionDuration: Number(sessionDuration) || 60,
          focusMuscles,
          hasInjuries,
          injuryZones: hasInjuries ? injuryZones : [],
          supplements,
        }, s)
        if (trialPlan) {
          applyTrialPlanToStore(
            fn => { fn(s) },
            trialPlan,
            null,
            isFa
          )
        }
      }
    })

    if (toast) {
      if (bonusResult?.granted) {
        toast(isFa ? '🎉 تبریک! آنالیز بدن تکمیل شد و ۲۰ روز اشتراک هدیه (مجموعاً ۳۰ روز اشتراک رایگان) فعال گردید!' : 'Profile completed! 20 bonus trial days added (total 30 days).')
      } else {
        toast(isFa ? 'آنالیز ۱۷ مرحله‌ای با موفقیت ذخیره شد و پرونده بیومتریک تکمیل گردید!' : '17-step fitness analysis completed successfully!')
      }
    }
    if (close) close()
  }

  // Active automatic character reaction state for list questions
  const [activeReaction, setActiveReaction] = useState(null)
  const reactionTimerRef = useRef(null)
  const handleNextRef = useRef(handleNext)
  handleNextRef.current = handleNext

  const dismissReactionNow = useCallback(() => {
    if (reactionTimerRef.current) {
      clearTimeout(reactionTimerRef.current)
      reactionTimerRef.current = null
    }
    setActiveReaction(null)
    if (handleNextRef.current) {
      handleNextRef.current()
    }
  }, [])

  const handleListSelect = useCallback((field, key, updaterFn) => {
    updaterFn()
    const reactionData = LIST_SELECTION_REACTIONS[field]?.[key]
    if (reactionData) {
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current)
      setActiveReaction(reactionData)
      reactionTimerRef.current = setTimeout(() => {
        setActiveReaction(null)
        if (handleNextRef.current) {
          handleNextRef.current()
        }
      }, 2200)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current)
    }
  }, [])

  return (
    <div
      dir="rtl"
      className="comprehensive-analysis-sheet w-full max-w-xl mx-auto text-start select-none flex-1 flex flex-col min-h-0 h-full overflow-hidden pt-1 pb-1"
    >
      {/* 1. Header Bar with Step Badge, Nav Chevrons, Quick Jump & Close */}
      <header className="shrink-0 pb-2.5 border-b border-black/5 dark:border-white/10 mb-2 space-y-2">
        {/* Top Control Bar */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Chevron Nav on Right (Start in RTL) - Explicit LTR with clean directional arrows */}
          <div className="flex items-center gap-1" dir="ltr">
               {/* Right Button (>): always NEXT / مرحله بعد */}
            <button
              type="button"
              disabled={isLastStep}
              onClick={handleNext}
              aria-label="مرحله بعد"
              title="مرحله بعد"
              className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)] active:scale-90 disabled:opacity-25 disabled:pointer-events-none cursor-pointer transition-all shadow-2xs"
            >
              <Icon name="chevronRight" className="w-3.5 h-3.5" />
            </button>
            {/* Left Button (<): always PREVIOUS / مرحله قبل */}
            <button
              type="button"
              disabled={isFirstStep}
              onClick={handlePrev}
              aria-label="مرحله قبل"
              title="مرحله قبل"
              className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)] active:scale-90 disabled:opacity-25 disabled:pointer-events-none cursor-pointer transition-all shadow-2xs"
            >
              <Icon name="chevronLeft" className="w-3.5 h-3.5" />
            </button>

          </div>

          {/* Mode Switcher Pill: سریع (۷ مرحله) vs جامع (۱۷ مرحله) */}
          <div className="flex bg-[var(--surface-2)] p-0.5 sm:p-1 rounded-2xl border border-black/5 dark:border-white/10 text-[10.5px] sm:text-[11px] font-bold shadow-inner">
            <button
              type="button"
              onClick={() => {
                vibrate(10)
                setProfilingMode('quick')
                if (!QUICK_STEP_INDICES.includes(step)) {
                  const closest = [...QUICK_STEP_INDICES].reverse().find(i => i <= step) ?? QUICK_STEP_INDICES[0]
                  setStep(closest)
                }
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-xl cursor-pointer transition-all duration-200 flex items-center gap-1 sm:gap-1.5 ${
                isQuickMode
                  ? 'bg-[#0284C7] text-white shadow-xs font-black'
                  : 'text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              <span className="text-amber-300">⚡</span>
              <span>سریع</span>
              <span className={`text-[9px] font-mono px-1 rounded-full ${isQuickMode ? 'bg-white/20 text-white' : 'bg-black/5 dark:bg-white/10 text-[var(--label-3)]'}`}>
                {toPersianDigits(QUICK_STEP_INDICES.length)}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                vibrate(10)
                setProfilingMode('full')
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-xl cursor-pointer transition-all duration-200 flex items-center gap-1 sm:gap-1.5 ${
                !isQuickMode
                  ? 'bg-[var(--surface-card)] text-[#0284C7] dark:text-sky-400 shadow-xs font-black border border-black/5 dark:border-white/10'
                  : 'text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              <span>📋</span>
              <span>جامع</span>
              <span className={`text-[9px] font-mono px-1 rounded-full ${!isQuickMode ? 'bg-sky-500/15 text-[#0284C7] dark:text-sky-300' : 'bg-black/5 dark:bg-white/10 text-[var(--label-3)]'}`}>
                {toPersianDigits(17)}
              </span>
            </button>
          </div>

          {/* Right Section in RTL: Step Badge & Close */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* Step Counter Badge with restart button */}
            <button
              type="button"
              onClick={handleResetToStart}
              title={currentStepNum > 1 ? 'ویرایش از ابتدا (شروع از مرحله ۱)' : 'مرحله فعلی'}
              className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-sky-600 to-[#0284C7] hover:from-sky-700 hover:to-blue-600 active:scale-95 text-white font-black text-[12px] shadow-xs tabular-nums tracking-wide flex items-center justify-center gap-1 cursor-pointer transition-all"
            >
              <span dir="ltr">
                {currentStepNum} / {TOTAL_STEPS}
              </span>
              {currentStepNum > 1 && (
                <Icon name="refresh" className="w-2.5 h-2.5 opacity-80" />
              )}
            </button>

            {/* Close Button on Left (End in RTL) */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="بستن"
              title="بستن"
              className="w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)] active:scale-90 flex items-center justify-center cursor-pointer transition-all shadow-2xs"
            >
              <Icon name="xmark" className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Step Context Banner: Current Step Title, Category & Progress % */}
        <div className="flex items-center justify-between gap-2 px-1 py-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-xl bg-[#0284C7]/10 dark:bg-sky-500/15 text-[#0284C7] dark:text-sky-400 flex items-center justify-center shrink-0 border border-[#0284C7]/20">
              <Icon name={currentMeta.icon} className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[12.5px] font-black text-[var(--label)] truncate">
                  {currentMeta.titleFa}
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--label-3)] text-[9.5px] font-bold shrink-0">
                  {currentMeta.category}
                </span>
              </div>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-500/10 text-[#0284C7] dark:text-sky-400 text-[11px] font-black tabular-nums">
            <span>{toPersianDigits(progressPercent)}٪</span>
            <span className="text-[9.5px] font-normal text-[var(--label-3)]">پیشرفت</span>
          </div>
        </div>

        {/* Interactive Segmented Step Track for Quick Jumping */}
        <div className="w-full pt-0.5">
          <div className="flex items-center gap-1 w-full" dir="rtl">
            {activeStepsList.map((stepIdx, pos) => {
              const isCompleted = pos < currentStepPos
              const isCurrent = pos === currentStepPos
              const meta = STEP_HEADERS[stepIdx] || { titleFa: `مرحله ${pos + 1}` }
              return (
                <button
                  key={stepIdx}
                  type="button"
                  onClick={() => {
                    vibrate(8)
                    syncCurrentDataToStore()
                    setStep(stepIdx)
                  }}
                  title={`${toPersianDigits(pos + 1)}. ${meta.titleFa}`}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-200 cursor-pointer ${
                    isCurrent
                      ? 'bg-[#0284C7] ring-2 ring-[#0284C7]/30 scale-y-125'
                      : isCompleted
                      ? 'bg-[#0284C7]/60 hover:bg-[#0284C7]/80'
                      : 'bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20'
                  }`}
                />
              )
            })}
          </div>
        </div>
      </header>

      {/* 2. Scrollable Body Content */}
      <main className="flex-1 min-h-0 overflow-y-auto px-1 pb-2">
        {/* Deferred step helper alert */}
        {!activeReaction && DEFERRED_STEPS[step] && (
          <div className="mb-3 p-2.5 rounded-2xl bg-[#0284C7]/10 border border-[#0284C7]/25 flex items-center justify-between text-start text-[11px] font-bold text-[#0284C7] dark:text-sky-300">
            <div className="flex items-center gap-1.5 min-w-0">
              <Icon name="info" style={{ fontSize: 13 }} className="shrink-0" />
              <span className="truncate">
                این فیلد برای بخش «{DEFERRED_STEPS[step].name}» است؛ می‌توانید اکنون آن را رد کنید.
              </span>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="shrink-0 px-2.5 py-1 rounded-xl bg-[#0284C7]/15 hover:bg-[#0284C7]/25 text-[#0284C7] dark:text-sky-200 text-[10.5px] font-black cursor-pointer transition-all"
            >
              رد کردن این مرحله ➔
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* Reaction Screen overlay on list option selection */}
          {activeReaction && (
            <motion.div
              key="active-selection-reaction"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={dismissReactionNow}
              className="w-full flex-1 min-h-[360px] flex flex-col items-center justify-center text-center p-6 cursor-pointer select-none space-y-4 my-auto"
              dir="rtl"
            >
              {/* Mascot 3D badge */}
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-sky-400/20 via-[#0284C7]/15 to-blue-500/25 border border-[#0284C7]/30 flex items-center justify-center shadow-md relative">
                <Cute3dMascotSvg size={52} mood="happy" idPrefix="choiceReactionMascot" />
                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#0284C7]" />
                </span>
              </div>

              {/* Tag */}
              {activeReaction.tag && (
                <span className="text-[12px] font-black px-3.5 py-1 rounded-full bg-[#0284C7]/15 text-[#0284C7] dark:text-sky-300 border border-[#0284C7]/25 shadow-xs">
                  {activeReaction.tag}
                </span>
              )}

              {/* Title & Subtitle */}
              <div className="space-y-1.5 max-w-sm">
                <h3 className="text-[22px] sm:text-[25px] font-black text-[var(--label)] leading-snug tracking-tight m-0">
                  {activeReaction.title}
                </h3>
                {activeReaction.subtitle && (
                  <div className="text-[15px] sm:text-[16.5px] font-bold text-[var(--label-2)] leading-normal">
                    {activeReaction.subtitle}
                  </div>
                )}
              </div>

              {/* Description */}
              {activeReaction.desc && (
                <p className="text-[12.5px] text-[var(--label-3)] leading-relaxed max-w-xs font-medium m-0">
                  {activeReaction.desc}
                </p>
              )}

              {/* Auto-advance progress indicator */}
              <div className="pt-3 flex flex-col items-center gap-1.5">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#0284C7]/10 text-[11px] text-[#0284C7] dark:text-sky-400 font-black">
                  <span>در حال رفتن به مرحله بعد</span>
                  <Icon name="arrowLeft" style={{ fontSize: 11 }} />
                </div>
                <span className="text-[9.5px] text-[var(--label-3)] opacity-70">
                  (برای عبور سریع روی صفحه ضربه بزنید)
                </span>
              </div>
            </motion.div>
          )}

          {/* STEP 1 / 17: شغل و سبک زندگی شما (کارت چیه؟) */}
          {!activeReaction && step === 0 && (
            <motion.div key="s0" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3.5">
              {/* Upfront Value Proposition & Incentive Gift Card */}
              {!hasCompletedAnalysis && (
                <div className="p-4 rounded-3xl bg-gradient-to-br from-sky-500/15 via-[#0284C7]/10 to-blue-500/15 border border-[#0284C7]/30 shadow-xs text-start">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[18px]">🎁</span>
                    <span className="text-[13px] font-black text-[#0284C7] dark:text-sky-400">
                      {isFa ? 'هدیه ویژه تکمیل پرونده: آنالیز ۱۰۰٪ رایگان بدن' : 'Free Comprehensive Body Analysis Gift'}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[var(--label)] leading-relaxed font-bold">
                    {isFa
                      ? 'با پاسخ به این ۱۷ پرسش کوتاه، کارنامه جامع فیزیولوژی، ترکیب بدنی (LBM و چربی)، کالری متابولیک (BMR & TDEE) و برنامه ماکروها را رایگان دریافت کنید.'
                      : 'Complete these 17 quick steps to unlock your free full body composition, BFP, metabolic burn and personalized macros report.'}
                  </p>
                  <div className="mt-2.5 pt-2 border-t border-black/5 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[var(--label-2)]">
                    <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                      <Icon name="refresh" style={{ fontSize: 11 }} />
                      {isFa ? 'به‌روزرسانی دوره‌ای رایگان هر ۳ هفته یک‌بار' : 'Free renewal every 3 weeks'}
                    </span>
                    <span className="text-[#0284C7] font-bold">
                      {isFa ? '⚡ نسخه تخصصی هوش مصنوعی به زودی' : '⚡ Advanced AI analysis coming soon'}
                    </span>
                  </div>
                </div>
              )}

              <div className="text-center space-y-1">
                <span className="text-[12px] font-bold text-[var(--label-3)]">کمی دربارهٔ تو</span>
                <h2 className="text-[20px] font-black text-[var(--label)]">کارت چیه؟</h2>
                <p className="text-[11.5px] text-[var(--label-2)] font-bold">
                  برای اینکه برنامه با وقتت جور باشه
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {OCCUPATION_OPTIONS.map(opt => {
                  const sel = occupation === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleListSelect('occupation', opt.id, () => setOccupation(opt.id))}
                      className={`p-3.5 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                        sel
                          ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                          : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                          <Icon name={opt.icon || 'person'} style={{ fontSize: 15 }} />
                        </div>
                        <div className="truncate">
                          <div className="text-[13px] font-black truncate">{opt.labelFa}</div>
                          {opt.descFa && <div className="text-[10px] text-[var(--label-3)] truncate mt-0.5">{opt.descFa}</div>}
                        </div>
                      </div>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mr-1 ${sel ? 'bg-[#0284C7] border-[#0284C7]' : 'border-black/20 dark:border-white/20'}`}>
                        {sel && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 2 / 18: مشخصات فردی و هویت */}
          {!activeReaction && step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4 text-center">
              <div className="space-y-1">
                <h2 className="text-[19px] font-black text-[var(--label)]">مشخصات فردی و هویت</h2>
                <p className="text-[11.5px] text-[var(--label-3)]">
                  اطلاعات فردی برای دقت در محاسبات متابولیک و فیزیولوژی
                </p>
              </div>

              {/* Apple Health Quick Sync Button */}
              <div className="max-w-sm mx-auto pt-1">
                <button
                  type="button"
                  onClick={handleImportAppleHealth}
                  disabled={healthImporting}
                  className="w-full py-2.5 px-3 rounded-2xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 border border-black/10 dark:border-white/10 flex items-center justify-center gap-2 text-[12px] font-black text-[var(--label)] transition-all cursor-pointer shadow-xs active:scale-[0.99]"
                >
                  <Icon name="heart" style={{ fontSize: 15 }} className="text-rose-500" />
                  <span>{healthImporting ? 'در حال دریافت اطلاعات...' : 'تکمیل خودکار از Apple Health (سن، جنسیت، قد، وزن)'}</span>
                </button>
              </div>

              {/* Personal Details Form */}
              <div className="space-y-3 text-start max-w-sm mx-auto pt-1">
                <div>
                  <label className="text-[11px] font-bold text-[var(--label-3)]">نام و نام خانوادگی</label>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="نام کامل"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 text-[13px] font-bold text-[var(--label)] mt-1 focus:border-[#0284C7] outline-none transition-colors"
                  />
                </div>

                {/* Gender */}
                <div>
                  <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">جنسیت</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setGender('male')}
                      className={`p-3 rounded-2xl border text-start flex flex-col justify-between cursor-pointer transition-all ${
                        gender === 'male'
                          ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                          : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-2">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${gender === 'male' ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                          <Icon name="person" style={{ fontSize: 16 }} />
                        </div>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${gender === 'male' ? 'bg-[#0284C7] border-[#0284C7]' : 'border-black/20 dark:border-white/20'}`}>
                          {gender === 'male' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                      </div>
                      <div>
                        <div className="text-[13.5px] font-black">آقا</div>
                        <div className="text-[10px] text-[var(--label-3)] mt-0.5 leading-snug">فرمول متابولیسم آقایان</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setGender('female')}
                      className={`p-3 rounded-2xl border text-start flex flex-col justify-between cursor-pointer transition-all ${
                        gender === 'female'
                          ? 'bg-rose-500/15 border-rose-500 ring-1 ring-rose-500 text-rose-500'
                          : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-2">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${gender === 'female' ? 'bg-rose-500 text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                          <Icon name="person" style={{ fontSize: 16 }} />
                        </div>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${gender === 'female' ? 'bg-rose-500 border-rose-500' : 'border-black/20 dark:border-white/20'}`}>
                          {gender === 'female' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                      </div>
                      <div>
                        <div className="text-[13.5px] font-black">بانو</div>
                        <div className="text-[10px] text-[var(--label-3)] mt-0.5 leading-snug">فرمول متابولیسم بانوان</div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Persian Solar Birth Date Picker */}
                <PersianBirthDatePicker value={birthDate} onChange={setBirthDate} />
              </div>
            </motion.div>
          )}

          {/* STEP 3 / 18: بزرگترین چالش برای رسیدن به هدفتان */}
          {!activeReaction && step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                بزرگترین چالش شما برای رسیدن به هدفتان چیست؟
              </h2>
              <div className="space-y-2 pt-2">
                {CHALLENGE_OPTIONS.map(opt => {
                  const sel = biggestChallenge === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleListSelect('challenge', opt.id, () => setBiggestChallenge(opt.id))}
                      className={`w-full p-3 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                        sel ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7] font-black' : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                          <Icon name={opt.icon || 'sparkles'} style={{ fontSize: 14 }} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-black truncate">{opt.labelFa}</div>
                          {opt.descFa && <div className="text-[10px] text-[var(--label-3)] truncate mt-0.5">{opt.descFa}</div>}
                        </div>
                      </div>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mr-1 ${sel ? 'bg-[#0284C7] border-[#0284C7]' : 'border-black/20 dark:border-white/20'}`}>
                        {sel && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 4 / 17: چقدر تجربه تمرین دارید؟ */}
          {!activeReaction && step === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <div className="text-center space-y-1">
                <h2 className="text-[18px] font-black text-[var(--label)] leading-snug">
                  چقدر تجربه تمرین دارید؟
                </h2>
                <p className="text-[11.5px] text-[var(--label-3)]">
                  سطح سابقه ورزشی برای تنظیم دقیق شدت و حجم برنامه‌ها
                </p>
              </div>
              <div className="space-y-2 pt-1">
                {EXPERIENCE_YEARS_OPTIONS.map(opt => {
                  const sel = trainingExperience === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleListSelect('experience', opt.id, () => setTrainingExperience(opt.id))}
                      className={`w-full p-3 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                        sel
                          ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                          : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                          <Icon name={opt.icon || 'dumbbell'} style={{ fontSize: 16 }} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[13.5px] font-black">{opt.labelFa}</span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                              {opt.levelFa}
                            </span>
                          </div>
                          <div className="text-[10.5px] text-[var(--label-3)] mt-0.5 truncate">{opt.descFa}</div>
                        </div>
                      </div>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mr-1.5 ${sel ? 'bg-[#0284C7] border-[#0284C7]' : 'border-black/20 dark:border-white/20'}`}>
                        {sel && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 5 / 17: هدف اصلی تمرین */}
          {!activeReaction && step === 4 && (
            <motion.div key="s4" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                هدف اصلی شما از تمرین چیست؟
              </h2>
              <div className="space-y-2 pt-2">
                {FITNESS_GOALS.map(g => {
                  const sel = goal === g.id
                  const accentColor = g.color || '#0284C7'
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => handleListSelect('goal', g.id, () => setGoal(g.id))}
                      className={`w-full p-3 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                        sel
                          ? 'ring-1 shadow-xs'
                          : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                      }`}
                      style={{
                        backgroundColor: sel ? `${accentColor}18` : undefined,
                        borderColor: sel ? accentColor : undefined,
                        boxShadow: sel ? `0 0 0 1px ${accentColor}` : undefined,
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all"
                          style={{
                            backgroundColor: sel ? accentColor : 'var(--surface-3)',
                            color: sel ? '#ffffff' : 'var(--label-2)',
                          }}
                        >
                          <Icon name={g.icon || 'dumbbell'} style={{ fontSize: 16 }} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[13.5px] font-black text-[var(--label)]">{g.labelFa}</span>
                            {g.badgeFa && (
                              <span
                                className="text-[10px] font-bold px-1.5 py-0.5 rounded-md"
                                style={{
                                  backgroundColor: sel ? `${accentColor}28` : 'var(--surface-3)',
                                  color: sel ? accentColor : 'var(--label-3)',
                                }}
                              >
                                {g.badgeFa}
                              </span>
                            )}
                          </div>
                          <div className="text-[10.5px] text-[var(--label-3)] mt-0.5 truncate">{g.desc}</div>
                        </div>
                      </div>
                      <div
                        className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mr-1.5 transition-colors"
                        style={{
                          borderColor: sel ? accentColor : 'var(--border-subtle, rgba(128,128,128,0.3))',
                          backgroundColor: sel ? accentColor : 'transparent',
                        }}
                      >
                        {sel && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 6 / 17: قد و استایل بدنی */}
          {!activeReaction && step === 5 && (
            <motion.div key="s5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4 text-center">
              <div className="space-y-1">
                <h2 className="text-[19px] font-black text-[var(--label)]">قد و ساختار بدنی</h2>
                <p className="text-[11.5px] text-[var(--label-3)]">
                  استادیومتر هوشمند با سیلئوت تطبیق‌پذیر بدنی بر اساس جنسیت
                </p>
              </div>

              <HeightStadiometerRuler
                value={heightCm}
                onChange={setHeightCm}
                gender={gender}
                unit={heightUnit}
                onUnitChange={setHeightUnit}
              />
            </motion.div>
          )}

          {/* STEP 7 / 17: وزن، وزن هدف، گروه خونی و شاخص BMI */}
          {!activeReaction && step === 6 && (
            <motion.div key="s6" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
              <div className="text-center space-y-1">
                <h2 className="text-[19px] font-black text-[var(--label)]">وزن، وزن هدف و گروه خونی</h2>
                <p className="text-[11.5px] text-[var(--label-3)]">
                  ترازوی عقربه‌ای هپتیک با تحلیل دلتای هدف و محدوده ایده‌آل
                </p>
              </div>

              <TactileWeightScaleDial
                weight={weightKg}
                targetWeight={targetWeightKg}
                onWeightChange={setWeightKg}
                onTargetWeightChange={setTargetWeightKg}
                heightCm={heightCm}
                gender={gender}
              />

              {/* Blood Type Selector */}
              <div className="p-3.5 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2 max-w-sm mx-auto">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-bold text-[var(--label)]">گروه خونی (اختیاری)</span>
                  {bloodType && (
                    <span className="text-[11px] font-black text-rose-500 font-mono">
                      {bloodType}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(BLOOD_TYPES || ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).map(bt => (
                    <button
                      key={bt}
                      type="button"
                      onClick={() => setBloodType(b => (b === bt ? '' : bt))}
                      className={`py-1.5 rounded-xl text-[12px] font-black font-mono transition-all cursor-pointer ${
                        bloodType === bt
                          ? 'bg-rose-500 text-white shadow-xs'
                          : 'bg-[var(--surface-3)] text-[var(--label-2)] hover:bg-[var(--surface-card)]'
                      }`}
                    >
                      {bt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live BMI Preview Card */}
              <div className="p-4 rounded-3xl bg-emerald-500/10 border border-emerald-500/25 space-y-2 text-center max-w-sm mx-auto">
                <div className="text-[12px] font-black text-emerald-600 dark:text-emerald-400">
                  پیش‌نمایش شاخص توده بدنی (BMI)
                </div>
                <div className="inline-flex items-center gap-3 bg-[var(--surface-card)] px-5 py-2.5 rounded-2xl shadow-sm border border-emerald-500/30">
                  <div className="text-start">
                    <div className="text-[13px] font-black text-emerald-600 dark:text-emerald-400">{bmiInfo.labelFa}</div>
                    <div className="text-[10px] text-[var(--label-3)]">وضعیت سلامت وزنی</div>
                  </div>
                  <div className="text-[24px] font-black font-mono text-emerald-500 tabular-nums">
                    {bmiInfo.bmi}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 8 / 17: اندازه‌گیری اعضای بدن (اختیاری) با کامپوننت جامع BodyMeasurementMap */}
          {!activeReaction && step === 7 && (
            <motion.div key="s7" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <div className="text-center space-y-1">
                <h2 className="text-[18px] font-black text-[var(--label)]">اندازه‌گیری اعضای بدن (اختیاری)</h2>
                <p className="text-[11px] text-[var(--label-3)]">
                  روی هر بخش از نقشه آناتومیک بدن کلیک کنید و ابعاد را ثبت کنید (یا اکنون رد کنید).
                </p>
              </div>

              <BodyMeasurementMap
                className="!my-0"
                selected={activeMeasurementKey}
                onSelectMetric={setActiveMeasurementKey}
                measurements={measurements}
                onMeasurementChange={(key, val) => {
                  setMeasurements(prev => ({ ...prev, [key]: val }))
                }}
              />
            </motion.div>
          )}

          {/* STEP 9 / 17: ریتم خواب و بیداری با فیلدهای بازشونده و استپر زمان */}
          {!activeReaction && step === 8 && (
            <motion.div key="s8" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
              <div className="text-center space-y-1">
                <h2 className="text-[18px] font-black text-[var(--label)]">زمان خواب و بیداری روزانه</h2>
                <p className="text-[11px] text-[var(--label-3)]">
                  دایره ۲۴ ساعته شبانه‌روزی با تحلیل ریکاوری و زمان بهینه کافئین و ورزش
                </p>
              </div>

              <CircadianSkyDial
                wakeTime={wakeTime}
                sleepTime={sleepTime}
                onWakeChange={setWakeTime}
                onSleepChange={setSleepTime}
              />
            </motion.div>
          )}

          {/* STEP 10 / 17: آیا رژیم غذایی خاصی دارید؟ */}
          {!activeReaction && step === 9 && (
            <motion.div key="s9" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <div className="text-center space-y-1">
                <h2 className="text-[18px] font-black text-[var(--label)] leading-snug">
                  آیا رژیم غذایی خاصی دارید؟
                </h2>
                <p className="text-[11.5px] text-[var(--label-3)]">
                  الگوی تغذیه برای تطبیق هوشمند کالری، درشت‌مغذی‌ها و زمان‌بندی وعده‌ها
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {DIETARY_STYLE_OPTIONS.map(opt => {
                  const sel = dietaryStyle === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleListSelect('diet', opt.id, () => setDietaryStyle(opt.id))}
                      className={`p-3 rounded-2xl border text-start flex flex-col justify-between cursor-pointer transition-all ${
                        sel
                          ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                          : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1.5">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                          <Icon name={opt.icon || 'utensils'} style={{ fontSize: 15 }} />
                        </div>
                        {opt.badgeFa && (
                          <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-3)]'}`}>
                            {opt.badgeFa}
                          </span>
                        )}
                      </div>
                      <div>
                        <div className="text-[13px] font-black truncate">{opt.labelFa}</div>
                        {opt.descFa && (
                          <div className="text-[9.5px] text-[var(--label-3)] mt-0.5 line-clamp-2 leading-tight">
                            {opt.descFa}
                          </div>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 11 / 17: کجا می‌توانید تمرین کنید؟ */}
          {!activeReaction && step === 10 && (
            <motion.div key="s10" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <div className="text-center space-y-1">
                <h2 className="text-[18px] font-black text-[var(--label)] leading-snug">
                  کجا می‌توانید تمرین کنید؟
                </h2>
                <p className="text-[11.5px] text-[var(--label-3)]">
                  تجهیزات و حرکات متناسب با فضای ورزشی شما شخصی‌سازی می‌شود
                </p>
              </div>
              <div className="space-y-2 pt-1">
                {WORKOUT_LOCATION_OPTIONS.map(opt => {
                  const sel = workoutLocation === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleListSelect('location', opt.id, () => setWorkoutLocation(opt.id))}
                      className={`w-full p-3 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                        sel
                          ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                          : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                          <Icon name={opt.icon || 'dumbbell'} style={{ fontSize: 16 }} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-black">{opt.labelFa}</span>
                            {opt.badgeFa && (
                              <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-3)]'}`}>
                                {opt.badgeFa}
                              </span>
                            )}
                          </div>
                          {opt.descFa && (
                            <div className="text-[10px] text-[var(--label-3)] mt-0.5 truncate">{opt.descFa}</div>
                          )}
                        </div>
                      </div>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mr-1.5 ${sel ? 'bg-[#0284C7] border-[#0284C7]' : 'border-black/20 dark:border-white/20'}`}>
                        {sel && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 12 / 17: کدوم دستگاه‌ها کار می‌کنی؟ (با فعال‌سازی خودکار تجهیزات) */}
          {!activeReaction && step === 11 && (
            <motion.div key="s11" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
              <div className="text-center space-y-1">
                <h2 className="text-[19px] font-black text-[var(--label)] leading-snug">
                  کدوم دستگاه‌ها کار می‌کنی؟
                </h2>
                <p className="text-[11.5px] text-[var(--label-3)]">
                  دستگاه‌های موردعلاقه‌ات را انتخاب کن؛ تجهیزات متناسب خودکار برایت فیلتر و فعال می‌شوند
                </p>
              </div>

              {/* Gym Machine Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 max-h-[46vh] overflow-y-auto px-0.5">
                {GYM_MACHINES_OPTIONS.map(opt => {
                  const sel = preferredMachines.includes(opt.id)
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleMachine(opt.id)}
                      className={`p-3 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                        sel
                          ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                          : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                          <Icon name={opt.icon || 'figureStrength'} style={{ fontSize: 15 }} />
                        </div>
                        <span className="text-[12.5px] font-black truncate">{opt.labelFa}</span>
                      </div>
                      <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mr-1.5 ${sel ? 'bg-[#0284C7] border-[#0284C7] text-white' : 'border-black/20 dark:border-white/20'}`}>
                        {sel && <Icon name="check" style={{ fontSize: 10 }} />}
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Auto-synced Accessible Equipment Badges */}
              <div className="p-3.5 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-[var(--label)] flex items-center gap-1.5">
                    <span className="text-emerald-500">⚡</span>
                    <span>تجهیزات فعال‌شده (خودکار + دستی):</span>
                  </span>
                  <span className="text-[10px] text-[var(--label-3)] font-mono">
                    {toPersianDigits(equipment.length)} مورد
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-[18vh] overflow-y-auto">
                  {ACCESSIBLE_EQUIPMENT_OPTIONS.map(eq => {
                    const active = equipment.includes(eq.id)
                    return (
                      <button
                        key={eq.id}
                        type="button"
                        onClick={() => toggleMultiItem(equipment, setEquipment, eq.id)}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-black cursor-pointer transition-all flex items-center gap-1.5 ${
                          active
                            ? 'bg-[#0284C7] text-white shadow-xs'
                            : 'bg-[var(--surface-3)] text-[var(--label-3)] hover:text-[var(--label)]'
                        }`}
                      >
                        {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        <span>{eq.labelFa}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 13 / 17: چند روز در هفته می‌توانید تمرین کنید؟ (۱ تا ۷ روز) */}
          {!activeReaction && step === 12 && (
            <motion.div key="s12" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
              <div className="text-center space-y-1">
                <h2 className="text-[18px] font-black text-[var(--label)] leading-snug">
                  چند روز در هفته می‌توانید تمرین کنید؟
                </h2>
                <p className="text-[11.5px] text-[var(--label-3)]">
                  انتخاب فرکانس تمرین و سیستم اسپلیت بر اساس سبک زندگی و زمان آزاد شما
                </p>
              </div>

              {/* Number Strip (1 to 7) */}
              <div className="flex items-center justify-between gap-1.5 p-1.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                {[1, 2, 3, 4, 5, 6, 7].map(d => {
                  const sel = workoutDays === d
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => handleListSelect('workoutDays', d, () => setWorkoutDays(d))}
                      className={`flex-1 py-2.5 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all ${
                        sel
                          ? 'bg-[#0284C7] text-white font-black shadow-md ring-1 ring-[#0284C7] scale-[1.03]'
                          : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <span className="text-[16px] font-mono font-black leading-none">{d}</span>
                      <span className="text-[9.5px] font-bold mt-1 opacity-80">روز</span>
                    </button>
                  )
                })}
              </div>

              {/* Preset Split Guidance Cards */}
              <div className="space-y-2 pt-1">
                {[
                  {
                    id: 'light',
                    days: 2,
                    matches: workoutDays <= 2,
                    icon: 'figureRun',
                    title: '۱ تا ۲ روز · روتین سبک و تندرستی',
                    badge: 'سبک',
                    desc: 'تمرین فول‌بادی هفتگی، بهبود انعطاف، تحرک مفصلی و سلامت عمومی',
                  },
                  {
                    id: 'optimal',
                    days: 4,
                    matches: workoutDays === 3 || workoutDays === 4,
                    icon: 'dumbbell',
                    title: '۳ تا ۴ روز · هایپرتروفی (پیشنهاد مربی)',
                    badge: 'طلایی',
                    desc: 'اسپلیت بالاتنه/پایین‌تنه یا فول‌بادی — بهترین تعادل رشد عضله و ریکاوری',
                  },
                  {
                    id: 'advanced',
                    days: 5,
                    matches: workoutDays === 5 || workoutDays === 6,
                    icon: 'bolt',
                    title: '۵ تا ۶ روز · اسپلیت پیشرفته PPL',
                    badge: 'پیشرفته',
                    desc: 'پوش / پول / لگ تفکیکی با حجم بهینه برای رشد عضلانی حداکثری',
                  },
                  {
                    id: 'pro',
                    days: 7,
                    matches: workoutDays === 7,
                    icon: 'trophy',
                    title: '۷ روز · سطح فشرده و ورزشکار قهرمانی',
                    badge: 'پرفشار',
                    desc: 'حجم روزانه همراه با ریکاوری فعال، نیازمند خواب کافی و تغذیه دقیق',
                  },
                ].map(preset => {
                  const sel = preset.matches
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleListSelect('workoutDays', preset.days, () => setWorkoutDays(preset.days))}
                      className={`w-full p-3 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                        sel
                          ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                          : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                          <Icon name={preset.icon} style={{ fontSize: 16 }} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-black">{preset.title}</span>
                            <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-3)]'}`}>
                              {preset.badge}
                            </span>
                          </div>
                          <div className="text-[10px] text-[var(--label-3)] mt-0.5 truncate">{preset.desc}</div>
                        </div>
                      </div>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mr-1.5 ${sel ? 'bg-[#0284C7] border-[#0284C7]' : 'border-black/20 dark:border-white/20'}`}>
                        {sel && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 14 / 17: مدت زمان هر جلسه تمرین با کرونومتر گردان */}
          {!activeReaction && step === 13 && (
            <motion.div key="s13" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
              <div className="text-center space-y-1">
                <h2 className="text-[18px] font-black text-[var(--label)] leading-snug">
                  مدت زمان هر جلسه تمرین شما چقدر باشد؟
                </h2>
                <p className="text-[11px] text-[var(--label-3)]">
                  کرونومتر هوشمند با تفکیک فیزیولوژیک هایپرتروفی و جلسات سنگین
                </p>
              </div>

              <WorkoutDurationStopwatchDial
                value={sessionDuration}
                onChange={setSessionDuration}
              />
            </motion.div>
          )}

          {/* STEP 15 / 17: کدام عضلات تمرکز اصلی شماست؟ (تب‌بندی نقشه تصویری بدن / فهرست عضلات) */}
          {!activeReaction && step === 14 && (
            <motion.div key="s14" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3 text-center">
              <h2 className="text-[18px] font-black text-[var(--label)]">کدام عضلات تمرکز اصلی شماست؟</h2>

              {/* Tab Selector: نقشه تصویری بدن / فهرست کارت‌ها */}
              <div className="flex justify-center">
                <div className="flex bg-[var(--surface-2)] p-1 rounded-2xl text-[12px] font-black border border-black/5 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => setMuscleTab('map')}
                    className={`px-4 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer transition-all ${
                      muscleTab === 'map' ? 'bg-[#0284C7] text-white shadow-xs' : 'text-[var(--label-3)]'
                    }`}
                  >
                    <Icon name="sparkles" style={{ fontSize: 13 }} />
                    <span>نقشه تصویری بدن</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMuscleTab('list')}
                    className={`px-4 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer transition-all ${
                      muscleTab === 'list' ? 'bg-[#0284C7] text-white shadow-xs' : 'text-[var(--label-3)]'
                    }`}
                  >
                    <Icon name="bars" style={{ fontSize: 13 }} />
                    <span>فهرست عضلات</span>
                  </button>
                </div>
              </div>

              {muscleTab === 'map' ? (
                <div className="space-y-3">
                  <p className="text-[11px] text-[var(--label-3)]">
                    برای انتخاب یا حذف هر عضله، مستقیماً روی نقشه بدن ضربه بزنید:
                  </p>
                  <div className="p-3 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                    <BodyMap
                      body={gender || 'male'}
                      load={bodyMapLoad}
                      onMuscle={slug => {
                        const targetId = BODYMAP_SLUG_TO_FOCUS[slug] || slug
                        toggleMultiItem(focusMuscles, setFocusMuscles, targetId)
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {/* View Toggle: نمای جلو / نمای پشت */}
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => setMuscleView(v => (v === 'front' ? 'back' : 'front'))}
                      className="px-4 py-1.5 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-[var(--label)] font-black text-[12px] flex items-center gap-2 cursor-pointer transition-all"
                    >
                      <Icon name="refresh" style={{ fontSize: 12 }} />
                      <span>{muscleView === 'front' ? 'نمای پشت' : 'نمای جلو'}</span>
                    </button>
                  </div>

                  {/* Muscle Selection Cards Grid */}
                  <div className="grid grid-cols-2 gap-2 pt-1 text-start">
                    {(muscleView === 'front' ? MUSCLE_ZONES_FRONT : MUSCLE_ZONES_BACK).map(m => {
                      const sel = focusMuscles.includes(m.id)
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleMultiItem(focusMuscles, setFocusMuscles, m.id)}
                          className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                            sel ? 'bg-[#0284C7] text-white font-black border-[#0284C7] shadow-xs' : 'bg-[var(--surface-2)] border-transparent text-[var(--label)]'
                          }`}
                        >
                          <span className="text-[12.5px] font-black">{m.labelFa}</span>
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${sel ? 'bg-white text-[#0284C7]' : 'border-black/20 dark:border-white/20'}`}>
                            {sel && <Icon name="check" style={{ fontSize: 9 }} />}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Selected Muscle Pills */}
              <div className="pt-2 space-y-1.5">
                <div className="text-[11px] text-[var(--label-3)] font-bold">
                  {focusMuscles.length > 0
                    ? `${toPersianDigits(focusMuscles.length)} عضله در کانون تمرکز شما:`
                    : 'هیچ عضله‌ای انتخاب نشده (حداقل یک عضله انتخاب کنید)'}
                </div>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {focusMuscles.map(mId => {
                    const allZones = [...MUSCLE_ZONES_FRONT, ...MUSCLE_ZONES_BACK]
                    const found = allZones.find(z => z.id === mId)
                    const label = found?.labelFa || mId
                    return (
                      <span
                        key={mId}
                        onClick={() => toggleMultiItem(focusMuscles, setFocusMuscles, mId)}
                        className="px-2.5 py-1 rounded-xl bg-[#0284C7]/15 text-[#0284C7] text-[11px] font-black flex items-center gap-1 cursor-pointer hover:bg-rose-500 hover:text-white transition-all"
                        title="کلیک برای حذف"
                      >
                        <span>{label}</span>
                        <span className="text-[9px]">✕</span>
                      </span>
                    )
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 16 / 17: آیا آسیب دیدگی خاصی دارید؟ (بله/خیر با کارت‌های تصویری، مطابق عکس ۴) */}
          {!activeReaction && step === 15 && (
            <motion.div key="s15" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                آیا آسیب دیدگی خاصی دارید؟
              </h2>

              {/* Yes / No Toggle (مطابق عکس ۴) */}
              <div className="flex justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setHasInjuries(false)}
                  className={`px-6 py-2 rounded-xl text-[13px] font-black cursor-pointer border ${!hasInjuries ? 'bg-[var(--surface-card)] border-black/15 dark:border-white/15 shadow-sm' : 'bg-transparent border-transparent text-[var(--label-3)]'}`}
                >
                  خیر
                </button>
                <button
                  type="button"
                  onClick={() => setHasInjuries(true)}
                  className={`px-6 py-2 rounded-xl text-[13px] font-black cursor-pointer border ${hasInjuries ? 'bg-[#0284C7]/20 border-[#0284C7] text-[#0284C7] shadow-sm' : 'bg-transparent border-transparent text-[var(--label-3)]'}`}
                >
                  بله
                </button>
              </div>

              {/* 9 Injury Cards Grid (گردن، مچ پا، مچ دست، لگن، ستون فقرات، شانه، زانو، آرنج، سایر، مطابق عکس ۴) */}
              {hasInjuries && (
                <div className="grid grid-cols-3 gap-2 pt-2">
                  {INJURY_BODY_CARDS.map(card => {
                    const sel = injuryZones.includes(card.id)
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => toggleMultiItem(injuryZones, setInjuryZones, card.id)}
                        className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all ${
                          sel ? 'bg-red-500/15 border-red-500 text-red-500 font-black shadow-xs' : 'bg-[var(--surface-2)] border-transparent text-[var(--label)]'
                        }`}
                      >
                        <Icon name={card.icon} style={{ fontSize: 16 }} className={sel ? 'text-red-500' : 'text-[var(--label-3)]'} />
                        <span className="text-[12px] font-black">{card.labelFa}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* STEP 17 / 17: مکمل‌ها و ذخیره پرونده جامع */}
          {!activeReaction && step === 16 && (
            <motion.div key="s16" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <div className="text-center space-y-1">
                <h2 className="text-[18px] font-black text-[var(--label)] leading-snug">
                  مکمل‌ها و تغذیه ورزشی
                </h2>
                <p className="text-[11.5px] text-[var(--label-3)]">
                  مکمل‌های مصرفی برای تنظیم دوز، ریکاوری و هشدارهای سلامتی
                </p>
              </div>

              {/* Regular Supplements Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 max-h-[36vh] overflow-y-auto px-0.5">
                {SUPPLEMENT_OPTIONS.filter(s => s.id !== 'none').map(s => {
                  const sel = supplements.includes(s.id)
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleSupplement(s.id)}
                      className={`p-2.5 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                        sel
                          ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                          : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                          <Icon name={s.icon || 'sparkles'} style={{ fontSize: 14 }} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[12.5px] font-black truncate">{s.labelFa}</span>
                            {s.badgeFa && (
                              <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded shrink-0 ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-3)]'}`}>
                                {s.badgeFa}
                              </span>
                            )}
                          </div>
                          {s.descFa && (
                            <div className="text-[9.5px] text-[var(--label-3)] mt-0.5 truncate">{s.descFa}</div>
                          )}
                        </div>
                      </div>
                      <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mr-1.5 ${sel ? 'bg-[#0284C7] border-[#0284C7] text-white' : 'border-black/20 dark:border-white/20'}`}>
                        {sel && <Icon name="check" style={{ fontSize: 10 }} />}
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Natural Athlete Full-Width Option */}
              {(() => {
                const noneOpt = SUPPLEMENT_OPTIONS.find(s => s.id === 'none')
                if (!noneOpt) return null
                const sel = supplements.includes('none')
                return (
                  <button
                    type="button"
                    onClick={() => toggleSupplement('none')}
                    className={`w-full p-3 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                      sel
                        ? 'bg-emerald-500/15 border-emerald-500 ring-1 ring-emerald-500 text-emerald-600 dark:text-emerald-400'
                        : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-emerald-500 text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                        <Icon name="leaf" style={{ fontSize: 16 }} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[13px] font-black">{noneOpt.labelFa}</span>
                          <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md ${sel ? 'bg-emerald-500 text-white' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'}`}>
                            طبیعی (Natural)
                          </span>
                        </div>
                        <div className="text-[10px] text-[var(--label-3)] mt-0.5 truncate">{noneOpt.descFa}</div>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mr-1.5 ${sel ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-black/20 dark:border-white/20'}`}>
                      {sel && <Icon name="check" style={{ fontSize: 10 }} />}
                    </div>
                  </button>
                )
              })()}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 3. Action Footer (دکمه ادامه) */}
      <footer className="shrink-0 pt-2 border-t border-black/5 dark:border-white/10 mt-auto">
        {activeReaction ? (
          <button
            type="button"
            onClick={dismissReactionNow}
            className="w-full h-12 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-[14px] font-black flex items-center justify-center gap-2 shadow-sm hover:brightness-105 active:scale-[0.99] cursor-pointer transition-all"
          >
            <span>عبور سریع به مرحله بعد</span>
            <Icon name="chevronRight" style={{ fontSize: 13 }} />
          </button>
        ) : !isLastStep ? (
          <div className="flex items-center gap-2">
            {DEFERRED_STEPS[step] && (
              <button
                type="button"
                onClick={handleNext}
                className="flex-1 h-12 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] text-[11.5px] font-black flex items-center justify-center gap-1 transition-all cursor-pointer border border-black/5 dark:border-white/5 truncate px-2"
              >
                <span>تکمیل بعداً در {DEFERRED_STEPS[step].name}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              className={`${DEFERRED_STEPS[step] ? 'flex-1' : 'w-full'} h-12 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-[14px] font-black flex items-center justify-center gap-2 shadow-sm hover:brightness-105 active:scale-[0.99] cursor-pointer transition-all`}
            >
              <span>ادامه</span>
              <Icon name="chevronRight" style={{ fontSize: 13 }} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleComplete}
            className="w-full h-12 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-[14px] font-black flex items-center justify-center gap-2 shadow-md hover:brightness-105 active:scale-[0.99] cursor-pointer"
          >
            <Icon name="check" style={{ fontSize: 15 }} />
            <span>تکمیل و ثبت پرونده بیومتریک جامع</span>
          </button>
        )}
      </footer>
    </div>
  )
}
