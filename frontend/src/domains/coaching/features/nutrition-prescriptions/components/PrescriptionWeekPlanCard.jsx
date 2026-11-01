import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { WEEK_DAYS_FA } from '../../../../nutrition/lib/diet/diet-service.js'
import DietQualityRadarCard from './DietQualityRadarCard.jsx'
import MealPlanCard from './MealPlanCard.jsx'
import { MEAL_CATEGORIES } from '../constants/prescription-constants.js'

export default function PrescriptionWeekPlanCard({
  activeDayIdx,
  setActiveDayIdx,
  weeklyDays,
  currentDay,
  dietaryRestrictions,
  isCopiedWhatsApp,
  onToggleRestDay,
  onDayNotesChange,
  onOpenPresets,
  onExportWhatsApp,
  onOpenCopyDay,
  onClearDay,
  onCopyMeal,
  onAutoBalance,
  onOpenFoodPicker,
  onOpenCustomFood,
  onScaleItemPortion,
  onRemoveFoodFromMeal,
  onOpenSubstitutes,
  onMealNotesChange,
  onAppendMealNote,
}) {
  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
      {/* Header with Week Days Navigation */}
      <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Icon name="calendar" size={16} className="text-emerald-500" />
          <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
            برنامه هفتگی وعده‌های غذایی (شنبه تا جمعه)
          </h3>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenPresets}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-black cursor-pointer transition-all shadow-xs active:scale-95"
          >
            <span>📋</span>
            <span>الگوهای آماده رژیم ورزشی</span>
          </button>

          <button
            type="button"
            onClick={onExportWhatsApp}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
              isCopiedWhatsApp
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
            }`}
            title="کپی متن کامل برنامه با فرمت واتساپ برای شاگرد"
          >
            <span>{isCopiedWhatsApp ? '✓ کپی شد' : '💬 خروجی واتساپ'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCopyDay}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/25 text-xs font-bold cursor-pointer transition-colors"
          >
            <Icon name="copy" size={12} />
            <span>کپی به سایر روزها</span>
          </button>

          <button
            type="button"
            onClick={onClearDay}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold cursor-pointer transition-colors"
            title="پاکسازی تمام وعده‌های این روز"
          >
            <Icon name="trash" size={12} />
            <span>پاکسازی</span>
          </button>
        </div>
      </div>

      {/* 7 Days Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {WEEK_DAYS_FA.map(day => {
          const dayData = weeklyDays[day.idx] || {}
          const isRest = dayData.isRestDay
          const isActive = activeDayIdx === day.idx

          return (
            <button
              key={day.idx}
              type="button"
              onClick={() => setActiveDayIdx(day.idx)}
              className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              <span>{day.name}</span>
              <span className={`text-[9.5px] px-1.5 py-0.2 rounded-full font-mono ${
                isActive
                  ? 'bg-white/20 text-white'
                  : isRest
                  ? 'bg-blue-500/15 text-blue-600'
                  : 'bg-emerald-500/15 text-emerald-600'
              }`}>
                {isRest ? 'استراحت' : 'تمرینی'}
              </span>
            </button>
          )
        })}
      </div>

      {/* Active Day Settings & Coach Notes */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="font-black text-sm text-[var(--label)]">
              {WEEK_DAYS_FA[activeDayIdx]?.name}:
            </span>
            <button
              type="button"
              onClick={onToggleRestDay}
              className={`px-3 py-1 rounded-xl text-xs font-black cursor-pointer transition-all flex items-center gap-1.5 ${
                currentDay.isRestDay
                  ? 'bg-blue-500 text-white shadow-2xs'
                  : 'bg-amber-500 text-stone-950 shadow-2xs'
              }`}
            >
              <span>{currentDay.isRestDay ? '🧘 روز استراحت و ریکاوری (Rest)' : '🏋️‍♂️ روز تمرینی (Training Day)'}</span>
            </button>
          </div>

          <div className="flex items-center gap-3 font-mono font-black text-xs">
            <span className="text-emerald-600 dark:text-emerald-400">
              مجموع کالری برنامه این روز: {toPersianDigits(currentDay.targetKcal || 0)} kcal
            </span>
          </div>
        </div>

        <div>
          <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">
            یادداشت مربی برای روز {WEEK_DAYS_FA[activeDayIdx]?.name}:
          </label>
          <input
            type="text"
            value={currentDay.coachNotes || ''}
            onChange={e => onDayNotesChange(e.target.value)}
            placeholder="مثلاً: روز تمرین سینه و پشت بازو؛ کربوهیدرات ناهار ۱۰۰٪ مصرف شود..."
            className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)] focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Athletic Nutrition Quality Radar for Active Day */}
      <DietQualityRadarCard dayRegimen={currentDay} />

      {/* Meals Grid (Breakfast, Lunch, Dinner, Snack) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
        {MEAL_CATEGORIES.map(mCategory => (
          <MealPlanCard
            key={mCategory.key}
            category={mCategory}
            items={currentDay.meals?.[mCategory.key] || []}
            mealNote={currentDay.mealNotes?.[mCategory.key]}
            dietaryRestrictions={dietaryRestrictions}
            onCopyMeal={onCopyMeal}
            onAutoBalance={onAutoBalance}
            onOpenFoodPicker={onOpenFoodPicker}
            onOpenCustomFood={onOpenCustomFood}
            onScaleItemPortion={onScaleItemPortion}
            onRemoveFoodFromMeal={onRemoveFoodFromMeal}
            onOpenSubstitutes={onOpenSubstitutes}
            onMealNotesChange={onMealNotesChange}
            onAppendMealNote={onAppendMealNote}
          />
        ))}
      </div>
    </div>
  )
}
