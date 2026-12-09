import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { HeightPickerField } from '@shared/ui/pickers/HeightStadiometerRuler.jsx'

export function RequestTraineeForm({
  isFa = true,
  userName,
  setUserName,
  userPhone,
  setUserPhone,
  weightKg,
  setWeightKg,
  heightCm,
  setHeightCm,
  fitnessLevel,
  setFitnessLevel,
  daysPerWeek,
  setDaysPerWeek,
  goal,
  setGoal,
  note,
  setNote,
}) {
  const GOAL_SUGGESTIONS = isFa
    ? ['عضله‌سازی و هایپرتروفی', 'چربی‌سوزی و کات', 'اصلاح پاسچر و گودی کمر', 'کراس‌فیت و توان هوازی']
    : ['Muscle Hypertrophy', 'Fat Loss & Cut', 'Postural Correction', 'CrossFit & Conditioning']

  const FITNESS_LEVELS = [
    { id: 'beginner', labelFa: 'مبتدی (زیر ۶ ماه)', labelEn: 'Beginner' },
    { id: 'intermediate', labelFa: 'متوسط (۶ ماه تا ۲ سال)', labelEn: 'Intermediate' },
    { id: 'advanced', labelFa: 'پیشرفته (بیش از ۲ سال)', labelEn: 'Advanced' },
  ]

  return (
    <div className="space-y-3.5">
      {/* 2. Trainee Identity & Contact */}
      <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-black/5 dark:border-white/5 space-y-2.5">
        <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
          <Icon name="person" size={13} className="text-amber-500" />
          <span>{isFa ? '۲. مشخصات و اطلاعات تماس شاگرد:' : '2. Trainee contact info:'}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-[var(--label-3)] mb-1">
              {isFa ? 'نام و نام خانوادگی *' : 'Full Name *'}
            </label>
            <input
              type="text"
              value={userName}
              onChange={e => setUserName(e.target.value)}
              placeholder={isFa ? 'مثال: علی رضایی' : 'John Doe'}
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-[11.5px] text-[var(--label)] border border-black/5 dark:border-white/5 focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[var(--label-3)] mb-1">
              {isFa ? 'شماره تماس جهت هماهنگی *' : 'Phone number *'}
            </label>
            <input
              type="tel"
              dir="ltr"
              value={userPhone}
              onChange={e => setUserPhone(e.target.value)}
              placeholder="0912..."
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-[11.5px] text-[var(--label)] border border-black/5 dark:border-white/5 focus:outline-none focus:border-amber-500 text-start"
            />
          </div>
        </div>
      </div>

      {/* 3. Physical Biometrics */}
      <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-black/5 dark:border-white/5 space-y-2.5">
        <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
          <Icon name="figureRun" size={13} className="text-amber-500" />
          <span>{isFa ? '۳. ابعاد فیزیکی و بیومتریک بدن:' : '3. Physical biometrics:'}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-[var(--label-3)] mb-1">
              {isFa ? 'وزن ناشتا (کیلوگرم)' : 'Weight (kg)'}
            </label>
            <input
              type="number"
              dir="ltr"
              value={weightKg}
              onChange={e => setWeightKg(e.target.value)}
              placeholder="75"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-[11.5px] text-[var(--label)] border border-black/5 dark:border-white/5 focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <HeightPickerField
              value={heightCm}
              onChange={v => setHeightCm(String(v))}
              min={100}
              max={250}
              placeholder={178}
              label={isFa ? 'قد (سانتی‌متر)' : 'Height (cm)'}
              className="w-full text-start px-3 py-2 rounded-xl bg-[var(--surface-card)] text-[11.5px] text-[var(--label)] border border-black/5 dark:border-white/5 hover:border-amber-500/50 transition-colors cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 4. Fitness Level & Days */}
      <div>
        <label className="block text-[11px] font-black text-[var(--label-2)] mb-1.5">
          {isFa ? '۴. سابقه تمرینی و روزهای در دسترس:' : '4. Fitness level & availability:'}
        </label>
        <div className="grid grid-cols-3 gap-1.5 mb-2">
          {FITNESS_LEVELS.map(lvl => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setFitnessLevel(lvl.id)}
              className={`py-2 px-1.5 rounded-xl text-[10.5px] font-black text-center transition-all cursor-pointer border ${
                fitnessLevel === lvl.id
                  ? 'bg-amber-500 text-stone-950 border-amber-500 shadow-xs'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] border-black/5 dark:border-white/5 hover:border-amber-500/30'
              }`}
            >
              {isFa ? lvl.labelFa : lvl.labelEn}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-1 p-2 rounded-xl bg-[var(--surface-2)]">
          <span className="text-[10.5px] font-bold text-[var(--label-2)]">
            {isFa ? 'تعداد روز تمرین در هفته:' : 'Days per week:'}
          </span>
          <div className="flex items-center gap-1">
            {[2, 3, 4, 5, 6].map(d => (
              <button
                key={d}
                type="button"
                onClick={() => setDaysPerWeek(d)}
                className={`w-7 h-7 rounded-lg text-[11px] font-black cursor-pointer transition-all ${
                  daysPerWeek === d
                    ? 'bg-amber-500 text-stone-950 shadow-xs'
                    : 'bg-[var(--surface-card)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                }`}
              >
                {isFa ? toPersianDigits(d) : d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Fitness Goal */}
      <div>
        <label className="block text-[11px] font-black text-[var(--label-2)] mb-1">
          {isFa ? '۵. هدف اصلی ورزشی:' : '5. Primary fitness goal:'}
        </label>
        <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
          {GOAL_SUGGESTIONS.map((g, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setGoal(g)}
              className={`text-[9.5px] font-bold px-2 py-1 rounded-lg border transition-all cursor-pointer ${
                goal === g
                  ? 'bg-amber-500/20 border-amber-500 text-amber-800 dark:text-amber-300'
                  : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={goal}
          onChange={e => setGoal(e.target.value)}
          placeholder={isFa ? 'هدف مشخص خود را بنویسید...' : 'Specify your goal...'}
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] text-[11.5px] text-[var(--label)] border border-black/5 dark:border-white/5 focus:outline-none focus:border-amber-500"
        />
      </div>

      {/* 6. Injuries & Notes */}
      <div>
        <label className="block text-[11px] font-black text-[var(--label-2)] mb-1">
          {isFa ? '۶. سوابق آسیب‌دیدگی یا توضیحات برای مربی:' : '6. Injuries or notes for coach:'}
        </label>
        <textarea
          rows={2}
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder={isFa ? 'مثال: آسیب‌دیدگی منیسک زانو، گودی کمر، دیسک، ساعات محدودیت سالن...' : 'e.g. Knee injury, lower back pain, schedule restrictions...'}
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] text-[11.5px] text-[var(--label)] border border-black/5 dark:border-white/5 focus:outline-none focus:border-amber-500 resize-none"
        />
      </div>
    </div>
  )
}
