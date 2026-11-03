import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function DietUgcCardPreview({
  cardRef,
  isDark,
  dayName,
  dateFormatted,
  targetKcal,
  isRest,
  protein,
  carbs,
  fat,
  pPct,
  cPct,
  fPct,
  totalMealsCount,
  mealSlots,
  planTitle,
  author,
}) {
  return (
    <div
      ref={cardRef}
      className={`p-4 rounded-3xl border transition-colors shadow-xl ${
        isDark
          ? 'bg-gradient-to-br from-[#041B15] via-[#07261D] to-[#010A08] border-emerald-500/25 text-white'
          : 'bg-gradient-to-br from-[#F0FDF4] via-[#DCFCE7] to-[#FFFFFF] border-emerald-500/30 text-emerald-950'
      }`}
    >
      <div className="flex items-center justify-between mb-3 text-xs">
        <span className="font-bold text-emerald-400">بیوپاد هلت • برنامه {dayName}</span>
        <span className="text-[10px] opacity-75">{dateFormatted}</span>
      </div>

      {/* Main Calorie Ceiling Stat */}
      <div className="p-3.5 rounded-2xl bg-black/15 dark:bg-white/5 border border-white/5 mb-3 text-center">
        <span className="text-3xl font-black font-mono block text-emerald-400">
          {toPersianDigits(targetKcal)}
        </span>
        <span className="text-xs font-bold block mt-0.5">سقف کالری هدف روزانه (kcal)</span>
        <span className="text-[10px] opacity-70 block mt-1">
          {isRest ? 'روز استراحت و ریکاوری' : 'روز تمرین و بارگیری انرژی'}
        </span>
      </div>

      {/* 3 Macro boxes */}
      <div className="grid grid-cols-3 gap-2 text-center text-xs mb-3">
        <div className="p-2 rounded-xl bg-black/15 dark:bg-white/5">
          <span className="font-mono font-black text-emerald-400 block">{toPersianDigits(protein)}g</span>
          <span className="text-[10px] font-bold block mt-0.5">پروتئین</span>
          <span className="text-[9px] opacity-60 block">{toPersianDigits(pPct)}٪</span>
        </div>
        <div className="p-2 rounded-xl bg-black/15 dark:bg-white/5">
          <span className="font-mono font-black text-amber-400 block">{toPersianDigits(carbs)}g</span>
          <span className="text-[10px] font-bold block mt-0.5">کربوهیدرات</span>
          <span className="text-[9px] opacity-60 block">{toPersianDigits(cPct)}٪</span>
        </div>
        <div className="p-2 rounded-xl bg-black/15 dark:bg-white/5">
          <span className="font-mono font-black text-blue-400 block">{toPersianDigits(fat)}g</span>
          <span className="text-[10px] font-bold block mt-0.5">چربی سالم</span>
          <span className="text-[9px] opacity-60 block">{toPersianDigits(fPct)}٪</span>
        </div>
      </div>

      {/* Detailed Daily Meals List Box */}
      <div className="p-3 rounded-2xl bg-black/15 dark:bg-white/5 border border-white/5 space-y-2 mb-3">
        <div className="flex items-center justify-between text-xs font-bold border-b border-white/10 pb-1.5">
          <span>منوی وعده‌های روزانه ({toPersianDigits(totalMealsCount)} آیتم)</span>
          <span className="text-[10px] text-emerald-400">۴ وعده</span>
        </div>
        <div className="space-y-1.5 text-[11px]">
          {mealSlots.map(slot => (
            <div key={slot.key} className="flex items-start justify-between gap-2">
              <span className="font-bold shrink-0 text-emerald-400/90">{slot.label}:</span>
              <span className="truncate opacity-85 text-left text-[10.5px]">
                {slot.items.length
                  ? slot.items.map(it => it.name).join('، ')
                  : 'بدون ثبت'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] opacity-75">
        <span>{planTitle}</span>
        <span>طراح: {author}</span>
      </div>
    </div>
  )
}