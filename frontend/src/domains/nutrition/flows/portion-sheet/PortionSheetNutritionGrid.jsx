import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'

export default function PortionSheetNutritionGrid({ nutrients }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {/* Row 1: Calorie, Protein, Carbs, Fat */}
      <div className="rounded-xl p-2.5 bg-rose-50/90 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-900/40 text-center shadow-2xs flex flex-col justify-between">
        <span className="text-[10px] font-bold text-rose-700/80 dark:text-rose-300/80">کالری</span>
        <span className="text-xs font-black font-mono text-rose-600 dark:text-rose-400 mt-0.5">
          {toFaNum(nutrients.kcal)} کالری
        </span>
      </div>

      <div className="rounded-xl p-2.5 bg-blue-50/90 dark:bg-blue-950/25 border border-blue-200/70 dark:border-blue-900/40 text-center shadow-2xs flex flex-col justify-between">
        <span className="text-[10px] font-bold text-blue-700/80 dark:text-blue-300/80">پروتئین</span>
        <span className="text-xs font-black font-mono text-blue-600 dark:text-blue-400 mt-0.5">
          {toFaNum(nutrients.protein)} گرم
        </span>
      </div>

      <div className="rounded-xl p-2.5 bg-amber-50/90 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-900/40 text-center shadow-2xs flex flex-col justify-between">
        <span className="text-[10px] font-bold text-amber-700/80 dark:text-amber-300/80">کربوهیدرات</span>
        <span className="text-xs font-black font-mono text-amber-700 dark:text-amber-400 mt-0.5">
          {toFaNum(nutrients.carbs)} گرم
        </span>
      </div>

      <div className="rounded-xl p-2.5 bg-purple-50/90 dark:bg-purple-950/25 border border-purple-200/70 dark:border-purple-900/40 text-center shadow-2xs flex flex-col justify-between">
        <span className="text-[10px] font-bold text-purple-700/80 dark:text-purple-300/80">چربی</span>
        <span className="text-xs font-black font-mono text-purple-600 dark:text-purple-400 mt-0.5">
          {toFaNum(nutrients.fat)} گرم
        </span>
      </div>

      {/* Row 2: Fiber, Sugar, Sodium, Cholesterol */}
      <div className="rounded-xl p-2.5 bg-emerald-50/90 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-900/40 text-center shadow-2xs flex flex-col justify-between">
        <span className="text-[10px] font-bold text-emerald-700/80 dark:text-emerald-300/80">فیبر</span>
        <span className="text-xs font-black font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
          {toFaNum(nutrients.fiber ?? 0)} گرم
        </span>
      </div>

      <div className="rounded-xl p-2.5 bg-pink-50/90 dark:bg-pink-950/25 border border-pink-200/70 dark:border-pink-900/40 text-center shadow-2xs flex flex-col justify-between">
        <span className="text-[10px] font-bold text-pink-700/80 dark:text-pink-300/80">قند</span>
        <span className="text-xs font-black font-mono text-pink-600 dark:text-pink-400 mt-0.5">
          {toFaNum(nutrients.sugar ?? 0)} گرم
        </span>
      </div>

      <div className="rounded-xl p-2.5 bg-orange-50/90 dark:bg-orange-950/25 border border-orange-200/70 dark:border-orange-900/40 text-center shadow-2xs flex flex-col justify-between">
        <span className="text-[10px] font-bold text-orange-700/80 dark:text-orange-300/80">سدیم</span>
        <span className="text-xs font-black font-mono text-orange-600 dark:text-orange-400 mt-0.5">
          {toFaNum(nutrients.sodium ?? 0)} میلی‌گرم
        </span>
      </div>

      <div className="rounded-xl p-2.5 bg-slate-100/90 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/50 text-center shadow-2xs flex flex-col justify-between">
        <span className="text-[10px] font-bold text-slate-600/80 dark:text-slate-400/80">کلسترول</span>
        <span className="text-xs font-black font-mono text-slate-700 dark:text-slate-300 mt-0.5">
          {toFaNum(nutrients.cholesterol ?? 0)} میلی‌گرم
        </span>
      </div>
    </div>
  )
}