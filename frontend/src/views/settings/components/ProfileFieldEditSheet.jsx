import React, { useState } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { vibrate } from '../../../lib/app/sound.js'
import HeightStadiometerRuler from '../../../components/pickers/HeightStadiometerRuler.jsx'
import TactileWeightScaleDial from '../../../components/pickers/TactileWeightScaleDial.jsx'
import WorkoutDurationStopwatchDial from '../../../components/pickers/WorkoutDurationStopwatchDial.jsx'
import {
  FITNESS_GOALS,
  OCCUPATION_OPTIONS,
  DAILY_ACTIVITY_INTENSITY_OPTIONS,
  WORKOUT_LOCATION_OPTIONS,
  DIETARY_STYLE_OPTIONS,
  INJURY_BODY_CARDS,
  MUSCLE_ZONES_FRONT,
  MUSCLE_ZONES_BACK,
} from '../../../lib/profile/profile-model.js'
import { NAME_SUGGESTIONS } from '../../../domains/companion/store/companion-store.js'

export const PACE_OPTIONS = [
  { value: 250, title: '۲۵۰ گرم در هفته', subtitle: 'پیوسته و آسان، کمترین فشار' },
  { value: 500, title: '۵۰۰ گرم در هفته', subtitle: 'استاندارد طلایی فیتنس و حفظ عضله' },
  { value: 750, title: '۷۵۰ گرم در هفته', subtitle: 'سریع و هدفمند، نیازمند اراده' },
  { value: 1000, title: '۱ کیلوگرم در هفته', subtitle: 'فشرده و پرچالش، نیازمند کنترل دقیق' },
]

export const PREVIOUS_JOURNEY_OPTIONS = [
  { id: 'reached_lost', titleFa: 'رسیدم و بیشتر می‌خوام', subtitleFa: 'قبلاً به نتیجه رسیدم و حالا می‌خوام ارتقاش بدم', icon: 'trophy' },
  { id: 'first_time', titleFa: 'اولین بارمه', subtitleFa: 'شروع تازه از نقطه صفر با هدایت گام‌به‌گام', icon: 'sparkles' },
  { id: 'reached_relapsed', titleFa: 'رسیدم ولی برگشتم', subtitleFa: 'تجربه داشتم اما بعد از وقفه وزنم برگشته', icon: 'refresh' },
  { id: 'consistent', titleFa: 'مداوم در حال تمرینم', subtitleFa: 'به‌طور پیوسته تمرین می‌کنم و برنامه جدید می‌خوام', icon: 'figureRun' },
]

export const INTENSITY_OPTIONS = [
  { id: 'light', titleFa: 'آرام و ملایم', subtitleFa: 'تمرین سبک، بدون فشار زیاد و استرس', icon: 'sun' },
  { id: 'moderate', titleFa: 'متناسب و پایدار', subtitleFa: 'تعادل عالی بین انرژی و ریکاوری', icon: 'heart' },
  { id: 'challenging', titleFa: 'یه کم چالشی', subtitleFa: 'عرق‌ریزی دلچسب و خروج از ناحیه امن', icon: 'bolt' },
  { id: 'extreme', titleFa: 'نهایت توان و سنگین', subtitleFa: 'تمرین پرفشار تا آخرین تکرار ممکن', icon: 'flame' },
]

export const FITNESS_LEVEL_OPTIONS = [
  { id: 'beginner', titleFa: 'تازه‌کار و مبتدی', subtitleFa: 'کمتر از ۶ ماه سابقه تمرین جدی', icon: 'seedling' },
  { id: 'intermediate', titleFa: 'متوسط', subtitleFa: 'بین ۶ ماه تا ۲ سال سابقه منظم', icon: 'dumbbell' },
  { id: 'advanced', titleFa: 'پیشرفته', subtitleFa: 'بیش از ۲ سال سابقه با تسلط بر حرکات', icon: 'bolt' },
  { id: 'pro', titleFa: 'حرفه‌ای و قهرمانی', subtitleFa: 'سابقه تمرین سنگین و مسابقه‌ای', icon: 'trophy' },
]

export const ALLERGY_CHIPS = [
  { id: 'nuts', label: 'آجیل و مغزها' },
  { id: 'dairy', label: 'لبنیات و لاکتوز' },
  { id: 'gluten', label: 'گلوتن / گندم' },
  { id: 'egg', label: 'تخم‌مرغ' },
  { id: 'eggs', label: 'تخم‌مرغ' },
  { id: 'soy', label: 'سویا' },
  { id: 'seafood', label: 'غذاهای دریایی' },
  { id: 'none', label: 'هیچ حساسیتی ندارم' },
]

export const DAILY_MEAL_OPTIONS = [
  { id: '1-2', label: '۱ تا ۲ وعده' },
  { id: '3', label: '۳ وعده' },
  { id: '4-5', label: '۴ تا ۵ وعده' },
  { id: 'irregular', label: 'نامنظمه' },
]

export const FOCUS_MUSCLE_OPTIONS = [
  { id: 'all', label: 'کل بدن (Full Body)' },
  { id: 'chest', label: 'سینه' },
  { id: 'shoulders_back', label: 'سرشانه و پشت' },
  { id: 'shoulders', label: 'سرشانه' },
  { id: 'back', label: 'زیربغل و پشت' },
  { id: 'arms', label: 'بازو' },
  { id: 'biceps', label: 'جلو بازو' },
  { id: 'triceps', label: 'پشت بازو' },
  { id: 'abs', label: 'شکم و پهلو' },
  { id: 'legs', label: 'پا' },
  { id: 'quads', label: 'چهار سر ران' },
  { id: 'hamstrings', label: 'پشت ران' },
  { id: 'glutes', label: 'باسن (گلوت)' },
  { id: 'calves', label: 'ساق پا' },
]

export const ALL_GOAL_OPTIONS = [
  { id: 'lose_weight', labelFa: 'کم کردن وزن', desc: 'کاهش درصد چربی و سبک‌تر شدن بدن', icon: 'flame' },
  { id: 'gain_weight', labelFa: 'اضافه کردن وزن', desc: 'افزایش وزن و حجم عضلانی', icon: 'figureStrength' },
  { id: 'maintain', labelFa: 'حفظ وزن و تناسب', desc: 'تثبیت وزن فعلی و سلامت پایدار', icon: 'heart' },
  ...FITNESS_GOALS,
]

export const DISLIKED_FOOD_CHIPS = [
  { id: 'fish', label: 'ماهی و میگو' },
  { id: 'eggplant', label: 'بادمجان' },
  { id: 'celery', label: 'کرفس' },
  { id: 'mushrooms', label: 'قارچ' },
  { id: 'broccoli', label: 'بروکلی' },
  { id: 'liver', label: 'جگر' },
  { id: 'onion', label: 'پیاز خام' },
]

export const COOKING_PREF_OPTIONS = [
  { id: 'quick', titleFa: 'آشپزی سریع و فوری', subtitleFa: 'وعده‌های زیر ۱۵ دقیقه با حداقل ظروف' },
  { id: 'moderate', titleFa: 'معمولی و روزمره', subtitleFa: 'آشپزی خانگی متداول' },
  { id: 'chef', titleFa: 'علاقه‌مند به آشپزی', subtitleFa: 'آماده کردن غذاهای خوش‌طعم و متنوع' },
  { id: 'prep', titleFa: 'میل پرپ هفتگی', subtitleFa: 'پخت یکباره غذا برای چند روز' },
]

export const MEAL_VARIETY_OPTIONS = [
  { id: 'high', titleFa: 'تنوع بالا هر روز', subtitleFa: 'تغییر طعم و مواد اولیه در طول هفته' },
  { id: 'balanced', titleFa: 'تنوع متعادل', subtitleFa: 'ترکیبی از غذاهای ثابت و جدید' },
  { id: 'fixed', titleFa: 'ساده و ثابت', subtitleFa: 'غذای مشابه و تکراری برای راحتی کار' },
]

export default function ProfileFieldEditSheet({
  fieldKey,
  title,
  subtitle,
  initialValue,
  profile,
  onSave,
  close,
  onJumpToQuestionnaire,
}) {
  const [val, setVal] = useState(initialValue)

  const handleSaveAndClose = (overrideVal = null) => {
    const toSave = overrideVal !== null ? overrideVal : val
    vibrate(10)
    onSave(toSave)
    close()
  }

  return (
    <div className="p-4 sm:p-5 max-w-lg mx-auto select-none">
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-black/5 dark:border-white/10">
        <div>
          <h2 className="text-[17px] font-black text-[var(--label)]">{title}</h2>
          {subtitle && (
            <p className="text-[11.5px] text-[var(--label-2)] mt-0.5 font-medium">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={close}
          className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer"
        >
          <Icon name="x" style={{ fontSize: 14 }} />
        </button>
      </div>

      {/* Body Controls by Field Key */}
      <div className="py-2">
        {/* 1. Gender */}
        {fieldKey === 'gender' && (
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'male', label: 'پسر (آقا)', icon: 'person', color: 'from-blue-500/20 to-sky-500/20 border-blue-500/40 text-blue-600 dark:text-blue-400' },
              { id: 'female', label: 'دختر (خانم)', icon: 'heart', color: 'from-pink-500/20 to-rose-500/20 border-pink-500/40 text-pink-600 dark:text-pink-400' },
            ].map(opt => {
              const active = val === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setVal(opt.id)
                    handleSaveAndClose(opt.id)
                  }}
                  className={`p-4 rounded-2xl border text-center flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer ${
                    active ? `bg-gradient-to-br ${opt.color} shadow-sm scale-[1.02]` : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 text-[var(--label)]'
                  }`}
                >
                  <Icon name={opt.icon} style={{ fontSize: 28 }} />
                  <span className="text-[15px] font-black">{opt.label}</span>
                </button>
              )
            })}
          </div>
        )}

        {/* 2. Age */}
        {fieldKey === 'age' && (
          <div className="space-y-4 text-center">
            <div className="text-[42px] font-black tabular-nums text-[var(--label)]">
              {toPersianDigits(val || 25)} <span className="text-[16px] font-bold text-[var(--label-2)]">سال</span>
            </div>
            <input
              type="range"
              min={12}
              max={85}
              value={val || 25}
              onChange={e => setVal(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setVal(v => Math.max(12, (v || 25) - 1))}
                className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] font-black text-[20px] cursor-pointer"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => setVal(v => Math.min(85, (v || 25) + 1))}
                className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] font-black text-[20px] cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        )}

        {/* 3. Height */}
        {fieldKey === 'height' && (
          <div>
            <HeightStadiometerRuler
              value={Number(val) || 175}
              onChange={v => setVal(v)}
              gender={profile?.gender || 'male'}
            />
          </div>
        )}

        {/* 4. Weight */}
        {fieldKey === 'weight' && (
          <div>
            <TactileWeightScaleDial
              weight={Number(val) || 75}
              targetWeight={Number(profile?.targetWeightKg) || 75}
              onWeightChange={w => setVal(w)}
              heightCm={Number(profile?.heightCm) || 175}
              gender={profile?.gender || 'male'}
            />
          </div>
        )}

        {/* 5. Circumference (Waist / Wrist) */}
        {(fieldKey === 'waist' || fieldKey === 'wrist') && (
          <div className="space-y-4 text-center">
            <div className="text-[44px] font-black tabular-nums text-[var(--label)]">
              {toPersianDigits(val || (fieldKey === 'waist' ? 85 : 17))}{' '}
              <span className="text-[16px] font-bold text-[var(--label-2)]">سانتی‌متر</span>
            </div>
            <input
              type="range"
              min={fieldKey === 'waist' ? 50 : 12}
              max={fieldKey === 'waist' ? 160 : 30}
              step={0.5}
              value={val || (fieldKey === 'waist' ? 85 : 17)}
              onChange={e => setVal(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setVal(v => Math.max(10, Math.round(((v || 80) - 0.5) * 10) / 10))}
                className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] font-black text-[18px] cursor-pointer"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => setVal(v => Math.min(200, Math.round(((v || 80) + 0.5) * 10) / 10))}
                className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] font-black text-[18px] cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        )}

        {/* 6. Main Goal */}
        {fieldKey === 'goal' && (
          <div className="space-y-2.5">
            {ALL_GOAL_OPTIONS.map(g => {
              const active = val === g.id
              return (
                <div
                  key={g.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setVal(g.id)
                    handleSaveAndClose(g.id)
                  }}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                    active ? 'bg-blue-500/10 border-blue-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 hover:border-black/10'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                      <Icon name={g.icon} style={{ fontSize: 18 }} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[14px] font-black text-[var(--label)] truncate">{g.labelFa}</div>
                      <div className="text-[11px] text-[var(--label-2)] mt-0.5 truncate">{g.desc}</div>
                    </div>
                  </div>
                  {active && <Icon name="check" className="text-blue-600 shrink-0" style={{ fontSize: 16 }} />}
                </div>
              )
            })}
          </div>
        )}

        {/* 7. Target Weight */}
        {fieldKey === 'targetWeight' && (
          <div>
            <TactileWeightScaleDial
              weight={Number(profile?.weightKg) || 75}
              targetWeight={Number(val) || 70}
              onTargetWeightChange={tw => setVal(tw)}
              heightCm={Number(profile?.heightCm) || 175}
              gender={profile?.gender || 'male'}
            />
          </div>
        )}

        {/* 8. Weight Loss Pace */}
        {fieldKey === 'pace' && (
          <div className="space-y-2.5">
            {PACE_OPTIONS.map(p => {
              const active = Number(val) === p.value
              return (
                <div
                  key={p.value}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setVal(p.value)
                    handleSaveAndClose(p.value)
                  }}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                    active ? 'bg-amber-500/15 border-amber-500/40 text-amber-950 dark:text-amber-100' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                  }`}
                >
                  <div>
                    <div className="text-[14px] font-black text-[var(--label)]">{p.title}</div>
                    <div className="text-[11px] text-[var(--label-2)] mt-0.5">{p.subtitle}</div>
                  </div>
                  {active && <Icon name="check" className="text-amber-600 shrink-0" style={{ fontSize: 16 }} />}
                </div>
              )
            })}
          </div>
        )}

        {/* 9. Daily Calories */}
        {fieldKey === 'calories' && (
          <div className="space-y-4 text-center">
            <div className="text-[44px] font-black tabular-nums text-[var(--label)]">
              {toPersianDigits(val || 2400)}{' '}
              <span className="text-[16px] font-bold text-[var(--label-2)]">کالری</span>
            </div>
            <input
              type="range"
              min={1200}
              max={5500}
              step={50}
              value={val || 2400}
              onChange={e => setVal(Number(e.target.value))}
              className="w-full accent-orange-500"
            />
            <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
              {[1800, 2200, 2600, 3000, 3500].map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setVal(c)}
                  className="px-3 py-1 rounded-xl bg-[var(--surface-2)] text-[12px] font-black tabular-nums cursor-pointer"
                >
                  {toPersianDigits(c)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 10. Daily Water */}
        {fieldKey === 'water' && (
          <div className="space-y-4 text-center">
            <div className="text-[44px] font-black tabular-nums text-sky-600 dark:text-sky-400">
              {toPersianDigits(val || 3000)}{' '}
              <span className="text-[16px] font-bold text-[var(--label-2)]">میلی‌لیتر</span>
            </div>
            <input
              type="range"
              min={1500}
              max={6000}
              step={100}
              value={val || 3000}
              onChange={e => setVal(Number(e.target.value))}
              className="w-full accent-sky-500"
            />
            <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
              {[2000, 2500, 3000, 3500, 4000].map(w => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setVal(w)}
                  className="px-3 py-1 rounded-xl bg-[var(--surface-2)] text-[12px] font-black tabular-nums cursor-pointer"
                >
                  {toPersianDigits(w)} ml
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 11. Daily Steps */}
        {fieldKey === 'steps' && (
          <div className="space-y-4 text-center">
            <div className="text-[44px] font-black tabular-nums text-emerald-600 dark:text-emerald-400">
              {toPersianDigits(val || 8500)}{' '}
              <span className="text-[16px] font-bold text-[var(--label-2)]">قدم</span>
            </div>
            <input
              type="range"
              min={3000}
              max={25000}
              step={500}
              value={val || 8500}
              onChange={e => setVal(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
            <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
              {[6000, 8000, 10000, 12000, 15000].map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setVal(s)}
                  className="px-3 py-1 rounded-xl bg-[var(--surface-2)] text-[12px] font-black tabular-nums cursor-pointer"
                >
                  {toPersianDigits(s)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 12. Occupation */}
        {fieldKey === 'occupation' && (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {OCCUPATION_OPTIONS.map(occ => {
              const active = val === occ.id
              return (
                <div
                  key={occ.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setVal(occ.id)
                    handleSaveAndClose(occ.id)
                  }}
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                    active ? 'bg-sky-500/15 border-sky-500/40 text-sky-950 dark:text-sky-100' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon name={occ.icon} style={{ fontSize: 16 }} />
                    <span className="text-[13.5px] font-black">{occ.labelFa}</span>
                  </div>
                  {active && <Icon name="check" className="text-sky-600" />}
                </div>
              )
            })}
          </div>
        )}

        {/* 13. Daily Activity Level */}
        {fieldKey === 'dailyActivity' && (
          <div className="space-y-2.5">
            {DAILY_ACTIVITY_INTENSITY_OPTIONS.map(act => {
              const active = val === act.id
              return (
                <div
                  key={act.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setVal(act.id)
                    handleSaveAndClose(act.id)
                  }}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                    active ? 'bg-emerald-500/15 border-emerald-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                  }`}
                >
                  <div className="text-[13.5px] font-black text-[var(--label)]">{act.labelFa}</div>
                  {active && <Icon name="check" className="text-emerald-600" />}
                </div>
              )
            })}
          </div>
        )}

        {/* 14. Workout Days */}
        {fieldKey === 'workoutDays' && (
          <div className="space-y-4 text-center">
            <div className="text-[44px] font-black tabular-nums text-[var(--label)]">
              {toPersianDigits(val || 4)}{' '}
              <span className="text-[16px] font-bold text-[var(--label-2)]">روز در هفته</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[2, 3, 4, 5, 6].map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setVal(d)
                    handleSaveAndClose(d)
                  }}
                  className={`py-3.5 rounded-2xl font-black text-[15px] border cursor-pointer transition-all ${
                    Number(val) === d ? 'bg-blue-600 text-white border-blue-600 shadow-sm scale-105' : 'bg-[var(--surface-2)] border-black/5 text-[var(--label)]'
                  }`}
                >
                  {toPersianDigits(d)} روز
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 15. Workout Location */}
        {fieldKey === 'workoutLocation' && (
          <div className="space-y-2.5">
            {WORKOUT_LOCATION_OPTIONS.map(loc => {
              const active = val === loc.id
              return (
                <div
                  key={loc.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setVal(loc.id)
                    handleSaveAndClose(loc.id)
                  }}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                    active ? 'bg-blue-500/15 border-blue-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                  }`}
                >
                  <div>
                    <div className="text-[14px] font-black text-[var(--label)]">{loc.labelFa}</div>
                    <div className="text-[11px] text-[var(--label-2)] mt-0.5">{loc.descFa}</div>
                  </div>
                  {active && <Icon name="check" className="text-blue-600" />}
                </div>
              )
            })}
          </div>
        )}

        {/* 16. Fitness Level */}
        {fieldKey === 'fitnessLevel' && (
          <div className="space-y-2.5">
            {FITNESS_LEVEL_OPTIONS.map(lvl => {
              const active = val === lvl.id
              return (
                <div
                  key={lvl.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setVal(lvl.id)
                    handleSaveAndClose(lvl.id)
                  }}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                    active ? 'bg-purple-500/15 border-purple-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon name={lvl.icon} style={{ fontSize: 18 }} />
                    <div>
                      <div className="text-[14px] font-black text-[var(--label)]">{lvl.titleFa}</div>
                      <div className="text-[11px] text-[var(--label-2)] mt-0.5">{lvl.subtitleFa}</div>
                    </div>
                  </div>
                  {active && <Icon name="check" className="text-purple-600" />}
                </div>
              )
            })}
          </div>
        )}

        {/* 17. Workout Duration */}
        {fieldKey === 'duration' && (
          <div>
            <WorkoutDurationStopwatchDial
              value={Number(val) || 60}
              onChange={v => setVal(v)}
            />
          </div>
        )}

        {/* 18. Focus Muscles */}
        {fieldKey === 'focusMuscles' && (
          <div className="space-y-3">
            <p className="text-[12px] text-[var(--label-2)] leading-relaxed">
              عضلاتی که می‌خواهید در اولویت رشد و برنامه تمرینی باشند را انتخاب کنید:
            </p>
            <div className="flex flex-wrap gap-2">
              {FOCUS_MUSCLE_OPTIONS.map(m => {
                const list = Array.isArray(val) ? val : []
                const active = list.includes(m.id)
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      let next = []
                      if (m.id === 'all') {
                        next = ['all']
                      } else {
                        const withoutAll = list.filter(x => x !== 'all')
                        if (withoutAll.includes(m.id)) {
                          next = withoutAll.filter(x => x !== m.id)
                        } else {
                          next = [...withoutAll, m.id]
                        }
                        if (next.length === 0) next = ['all']
                      }
                      setVal(next)
                    }}
                    className={`px-3 py-2 rounded-xl text-[12.5px] font-black border cursor-pointer transition-all ${
                      active ? 'bg-blue-600 text-white border-blue-600' : 'bg-[var(--surface-2)] text-[var(--label)] border-black/5 dark:border-white/5'
                    }`}
                  >
                    {m.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* 19. Previous Journey */}
        {fieldKey === 'previousJourney' && (
          <div className="space-y-2.5">
            {PREVIOUS_JOURNEY_OPTIONS.map(pj => {
              const active = val === pj.id
              return (
                <div
                  key={pj.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setVal(pj.id)
                    handleSaveAndClose(pj.id)
                  }}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                    active ? 'bg-blue-500/15 border-blue-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                  }`}
                >
                  <div>
                    <div className="text-[14px] font-black text-[var(--label)]">{pj.titleFa}</div>
                    <div className="text-[11px] text-[var(--label-2)] mt-0.5">{pj.subtitleFa}</div>
                  </div>
                  {active && <Icon name="check" className="text-blue-600" />}
                </div>
              )
            })}
          </div>
        )}

        {/* 20. Intensity */}
        {fieldKey === 'intensity' && (
          <div className="space-y-2.5">
            {INTENSITY_OPTIONS.map(it => {
              const active = val === it.id
              return (
                <div
                  key={it.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setVal(it.id)
                    handleSaveAndClose(it.id)
                  }}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                    active ? 'bg-amber-500/15 border-amber-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                  }`}
                >
                  <div>
                    <div className="text-[14px] font-black text-[var(--label)]">{it.titleFa}</div>
                    <div className="text-[11px] text-[var(--label-2)] mt-0.5">{it.subtitleFa}</div>
                  </div>
                  {active && <Icon name="check" className="text-amber-600" />}
                </div>
              )
            })}
          </div>
        )}

        {/* 21. Injuries */}
        {fieldKey === 'injuries' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {INJURY_BODY_CARDS.map(inj => {
                const list = Array.isArray(val) ? val : []
                const active = list.includes(inj.id)
                return (
                  <button
                    key={inj.id}
                    type="button"
                    onClick={() => {
                      let next = []
                      if (inj.id === 'none') {
                        next = []
                      } else {
                        if (list.includes(inj.id)) {
                          next = list.filter(x => x !== inj.id)
                        } else {
                          next = [...list, inj.id]
                        }
                      }
                      setVal(next)
                    }}
                    className={`px-3 py-2 rounded-xl text-[12.5px] font-black border flex items-center gap-1.5 cursor-pointer transition-all ${
                      active ? 'bg-rose-500 text-white border-rose-500' : 'bg-[var(--surface-2)] text-[var(--label)] border-black/5'
                    }`}
                  >
                    <Icon name={inj.icon} style={{ fontSize: 13 }} />
                    <span>{inj.labelFa}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* 22. In-Workout Cues */}
        {fieldKey === 'inWorkoutCues' && (
          <div className="space-y-3">
            {[
              { key: 'sound', label: 'پخش صدای بوق و هشدارها', icon: 'speaker' },
              { key: 'vibrate', label: 'لرزش هپتیک (ویبره گوشی)', icon: 'vibrate' },
              { key: 'count', label: 'شمارش صوتی و راهنمایی هوشمند', icon: 'volume' },
            ].map(cue => {
              const currentCues = val || { sound: true, vibrate: true, count: true }
              const active = Boolean(currentCues[cue.key])
              return (
                <div
                  key={cue.key}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    const next = { ...currentCues, [cue.key]: !active }
                    setVal(next)
                  }}
                  className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 font-bold text-[13.5px]">
                    <Icon name={cue.icon} />
                    <span>{cue.label}</span>
                  </div>
                  <div className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center ${active ? 'bg-blue-600 justify-end' : 'bg-gray-300 dark:bg-gray-700 justify-start'}`}>
                    <div className="w-5 h-5 rounded-full bg-white shadow-xs" />
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* 23. Dietary Style */}
        {fieldKey === 'dietaryStyle' && (
          <div className="space-y-2.5">
            {DIETARY_STYLE_OPTIONS.map(d => {
              const active = val === d.id
              return (
                <div
                  key={d.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setVal(d.id)
                    handleSaveAndClose(d.id)
                  }}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                    active ? 'bg-emerald-500/15 border-emerald-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon name={d.icon} style={{ fontSize: 18 }} />
                    <div>
                      <div className="text-[14px] font-black text-[var(--label)]">{d.labelFa}</div>
                      <div className="text-[11px] text-[var(--label-2)] mt-0.5">{d.descFa}</div>
                    </div>
                  </div>
                  {active && <Icon name="check" className="text-emerald-600" />}
                </div>
              )
            })}
          </div>
        )}

        {/* 24. Allergies */}
        {fieldKey === 'allergies' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {ALLERGY_CHIPS.map(alg => {
                const list = Array.isArray(val) ? val : []
                const active = list.includes(alg.id)
                return (
                  <button
                    key={alg.id}
                    type="button"
                    onClick={() => {
                      let next = []
                      if (alg.id === 'none') {
                        next = []
                      } else {
                        if (list.includes(alg.id)) {
                          next = list.filter(x => x !== alg.id)
                        } else {
                          next = [...list, alg.id]
                        }
                      }
                      setVal(next)
                    }}
                    className={`px-3 py-2 rounded-xl text-[12.5px] font-black border cursor-pointer transition-all ${
                      active ? 'bg-amber-600 text-white border-amber-600' : 'bg-[var(--surface-2)] text-[var(--label)] border-black/5'
                    }`}
                  >
                    {alg.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* 25. Daily Meals */}
        {fieldKey === 'dailyMeals' && (
          <div className="grid grid-cols-2 gap-2 text-center">
            {DAILY_MEAL_OPTIONS.map(m => {
              const active = String(val) === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setVal(m.id)
                    handleSaveAndClose(m.id)
                  }}
                  className={`py-3.5 px-3 rounded-2xl border text-center font-black cursor-pointer transition-all ${
                    active ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' : 'bg-[var(--surface-2)] border-black/5 text-[var(--label)]'
                  }`}
                >
                  <div className="text-[15px]">{m.label}</div>
                </button>
              )
            })}
          </div>
        )}

        {/* 26. Fasting Hours */}
        {fieldKey === 'fastingHours' && (
          <div className="space-y-3 text-center">
            <div className="text-[44px] font-black tabular-nums text-purple-600 dark:text-purple-400">
              {toPersianDigits(val || 14)}{' '}
              <span className="text-[16px] font-bold text-[var(--label-2)]">ساعت ناشتایی</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[12, 14, 16, 18].map(h => (
                <button
                  key={h}
                  type="button"
                  onClick={() => {
                    setVal(h)
                    handleSaveAndClose(h)
                  }}
                  className={`py-3 rounded-xl border text-center font-black cursor-pointer ${
                    Number(val) === h ? 'bg-purple-600 text-white border-purple-600' : 'bg-[var(--surface-2)] border-black/5 text-[var(--label)]'
                  }`}
                >
                  {toPersianDigits(h)} ساعته
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 27. Cooking Preference */}
        {fieldKey === 'cooking' && (
          <div className="space-y-2.5">
            {COOKING_PREF_OPTIONS.map(c => {
              const active = val === c.id
              return (
                <div
                  key={c.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setVal(c.id)
                    handleSaveAndClose(c.id)
                  }}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                    active ? 'bg-emerald-500/15 border-emerald-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                  }`}
                >
                  <div>
                    <div className="text-[14px] font-black text-[var(--label)]">{c.titleFa}</div>
                    <div className="text-[11px] text-[var(--label-2)] mt-0.5">{c.subtitleFa}</div>
                  </div>
                  {active && <Icon name="check" className="text-emerald-600" />}
                </div>
              )
            })}
          </div>
        )}

        {/* 28. Meal Variety */}
        {fieldKey === 'variety' && (
          <div className="space-y-2.5">
            {MEAL_VARIETY_OPTIONS.map(v => {
              const active = val === v.id
              return (
                <div
                  key={v.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setVal(v.id)
                    handleSaveAndClose(v.id)
                  }}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                    active ? 'bg-emerald-500/15 border-emerald-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                  }`}
                >
                  <div>
                    <div className="text-[14px] font-black text-[var(--label)]">{v.titleFa}</div>
                    <div className="text-[11px] text-[var(--label-2)] mt-0.5">{v.subtitleFa}</div>
                  </div>
                  {active && <Icon name="check" className="text-emerald-600" />}
                </div>
              )
            })}
          </div>
        )}

        {/* 29. Disliked Foods */}
        {fieldKey === 'dislikedFoods' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {DISLIKED_FOOD_CHIPS.map(f => {
                const list = Array.isArray(val) ? val : []
                const active = list.includes(f.id)
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      const next = active ? list.filter(x => x !== f.id) : [...list, f.id]
                      setVal(next)
                    }}
                    className={`px-3 py-2 rounded-xl text-[12.5px] font-black border cursor-pointer transition-all ${
                      active ? 'bg-red-500 text-white border-red-500' : 'bg-[var(--surface-2)] text-[var(--label)] border-black/5'
                    }`}
                  >
                    {f.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* 30. Household Size */}
        {fieldKey === 'householdSize' && (
          <div className="space-y-4 text-center">
            <div className="text-[44px] font-black tabular-nums text-[var(--label)]">
              {toPersianDigits(val || 2)}{' '}
              <span className="text-[16px] font-bold text-[var(--label-2)]">نفر</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4, 5, 6].map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setVal(n)
                    handleSaveAndClose(n)
                  }}
                  className={`py-3 rounded-xl border text-center font-black cursor-pointer ${
                    Number(val) === n ? 'bg-blue-600 text-white border-blue-600' : 'bg-[var(--surface-2)] border-black/5 text-[var(--label)]'
                  }`}
                >
                  {toPersianDigits(n)} نفر
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 31. Mascot Name */}
        {fieldKey === 'mascotName' && (
          <div className="space-y-3">
            <input
              type="text"
              value={val || ''}
              onChange={e => setVal(e.target.value)}
              placeholder="نام گردولک..."
              className="w-full p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 text-[15px] font-bold text-center"
            />
            <div className="text-[12px] font-bold text-[var(--label-2)] pt-1">نام‌های پیشنهادی بامزه:</div>
            <div className="flex flex-wrap gap-2">
              {NAME_SUGGESTIONS.map(name => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setVal(name)}
                  className={`px-3 py-1.5 rounded-xl text-[12px] font-black border cursor-pointer ${
                    val === name ? 'bg-sky-500 text-white border-sky-500' : 'bg-[var(--surface-2)] text-[var(--label)] border-black/5'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Save Button */}
      <div className="mt-5 pt-3 border-t border-black/5 dark:border-white/10 flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleSaveAndClose()}
          className="flex-1 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-black text-[14px] shadow-sm cursor-pointer transition-all text-center"
        >
          ذخیره تغییرات
        </button>
        {typeof onJumpToQuestionnaire === 'function' && (
          <button
            type="button"
            onClick={() => {
              close()
              onJumpToQuestionnaire()
            }}
            title="مشاهده در پرسش‌نامه جامع"
            className="px-3.5 py-3.5 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] font-bold text-[12px] cursor-pointer"
          >
            <Icon name="sparkles" style={{ fontSize: 15 }} />
          </button>
        )}
      </div>
    </div>
  )
}
