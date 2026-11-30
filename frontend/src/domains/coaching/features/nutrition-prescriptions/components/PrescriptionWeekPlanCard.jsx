import { motion, useReducedMotion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { WEEK_DAYS_FA } from '../../../../nutrition/lib/diet/diet-service.js'
import DietQualityRadarCard from './DietQualityRadarCard.jsx'
import MealPlanCard from './MealPlanCard.jsx'
import { MEAL_CATEGORIES } from '../constants/prescription-constants.js'

const fa = toPersianDigits
const EASE = [0.22, 1, 0.36, 1]
const SPRING = { type: 'spring', stiffness: 420, damping: 30 }
const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500'

const actionBase =
  'inline-flex items-center justify-center gap-1.5 rounded-xl border font-black transition-colors'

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
  onOpenRecipePicker,
  onScaleItemPortion,
  onRemoveFoodFromMeal,
  onOpenSubstitutes,
  onMealNotesChange,
  onAppendMealNote,
}) {
  const reduce = useReducedMotion()
  const activeDay = WEEK_DAYS_FA[activeDayIdx]
  const isRestDay = !!currentDay.isRestDay
  const restCount = WEEK_DAYS_FA.filter(day => weeklyDays[day.idx]?.isRestDay).length

  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-3 shadow-xs sm:p-4">
      <div className="flex min-w-0 items-center gap-2">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-500">
          <Icon name="calendar" size={17} />
        </span>
        <div className="min-w-0">
          <h3 className="m-0 text-[13px] font-black leading-5 text-[var(--label)] sm:text-[14px]">
            برنامه هفتگی وعده‌های غذایی
          </h3>
          <p className="m-0 mt-0.5 text-[10px] font-semibold text-[var(--label-3)]">
            شنبه تا جمعه • انتخاب روز برای ویرایش وعده‌ها
          </p>
        </div>
      </div>

      {/* Day picker: all seven days visible, no horizontal scroll on phones */}
      <div className="grid grid-cols-4 gap-1.5 min-[560px]:grid-cols-7">
        {WEEK_DAYS_FA.map(day => {
          const dayData = weeklyDays[day.idx] || {}
          const dayIsRest = !!dayData.isRestDay
          const isActive = activeDayIdx === day.idx

          return (
            <motion.button
              key={day.idx}
              type="button"
              onClick={() => setActiveDayIdx(day.idx)}
              aria-pressed={isActive}
              aria-label={`${day.name} — ${dayIsRest ? 'استراحت' : 'تمرینی'}`}
              whileTap={reduce ? undefined : { scale: 0.95 }}
              transition={SPRING}
              className={`relative flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl border px-1 text-[10.5px] font-black transition-colors ${FOCUS_RING} ${
                isActive
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] active:bg-[var(--surface-3)]'
              }`}
            >
              <span className="truncate">{day.name}</span>
              <span className="flex items-center gap-1 text-[8.5px] font-bold">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    dayIsRest ? 'bg-blue-500' : 'bg-emerald-500'
                  }`}
                />
                <span className={isActive ? '' : 'text-[var(--label-3)]'}>
                  {dayIsRest ? 'استراحت' : 'تمرینی'}
                </span>
              </span>

              {isActive && (
                <motion.span
                  layoutId="active-day-underline"
                  aria-hidden="true"
                  className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-emerald-500"
                  transition={reduce ? { duration: 0 } : SPRING}
                />
              )}
            </motion.button>
          )
        })}

        <div className="hidden flex-col items-center justify-center rounded-xl border border-dashed border-[var(--sep)] px-1 text-center min-[560px]:flex">
          <span className="text-[8.5px] font-black text-[var(--label-2)]">
            {fa(WEEK_DAYS_FA.length - restCount)} تمرینی
          </span>
          <span className="text-[8.5px] font-black text-[var(--label-3)]">
            {fa(restCount)} استراحت
          </span>
        </div>
      </div>

      {/* Active day summary */}
      <motion.div
        key={`day-${activeDayIdx}`}
        initial={reduce ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
        className="flex flex-col gap-2.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="block text-[9.5px] font-black text-[var(--label-3)]">روز فعال</span>
            <span className="flex flex-wrap items-center gap-1.5">
              <b className="text-[14px] font-black text-[var(--label)]">{activeDay?.name}</b>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[9px] font-black ${
                  isRestDay
                    ? 'bg-blue-500/10 text-blue-600 dark:text-blue-300'
                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                }`}
              >
                {isRestDay ? 'استراحت' : 'تمرینی'}
              </span>
            </span>
          </div>

          <div className="shrink-0 text-end">
            <span className="block text-[9.5px] font-black text-[var(--label-3)]">کالری هدف روز</span>
            <span className="font-mono text-[15px] font-black tabular-nums text-emerald-600 dark:text-emerald-400">
              {fa(currentDay.targetKcal || 0)}
              <span className="ms-1 text-[9px] font-bold text-[var(--label-3)]">kcal</span>
            </span>
          </div>
        </div>

        <motion.button
          type="button"
          onClick={onToggleRestDay}
          aria-pressed={isRestDay}
          whileTap={reduce ? undefined : { scale: 0.99 }}
          className={`flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-start transition-colors ${FOCUS_RING} ${
            isRestDay
              ? 'border-blue-500/30 bg-blue-500/10'
              : 'border-amber-500/30 bg-amber-500/10'
          }`}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <Icon
              name={isRestDay ? 'bed' : 'flame'}
              size={14}
              className={isRestDay ? 'shrink-0 text-blue-500' : 'shrink-0 text-amber-500'}
            />
            <span className="min-w-0">
              <span className="block truncate text-[11px] font-black text-[var(--label)]">
                {isRestDay ? 'روز استراحت و ریکاوری' : 'روز تمرینی'}
              </span>
              <span className="block truncate text-[9px] font-semibold text-[var(--label-3)]">
                {isRestDay ? 'بدون تمرین، تمرکز روی ریکاوری' : 'بار تمرین فعال، تغذیه هدفمند'}
              </span>
            </span>
          </span>

          <span
            aria-hidden="true"
            className={`flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              isRestDay ? 'justify-end bg-blue-500' : 'justify-start bg-amber-500'
            }`}
          >
            <motion.span
              layout
              transition={SPRING}
              className="block h-5 w-5 rounded-full bg-white shadow-sm"
            />
          </span>
        </motion.button>

        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-[9.5px] font-black text-[var(--label-3)]">
            یادداشت مربی برای روز {activeDay?.name}
          </span>
          <input
            type="text"
            value={currentDay.coachNotes || ''}
            onChange={e => onDayNotesChange(e.target.value)}
            placeholder="مثلاً: روز تمرین سینه و پشت بازو؛ کربوهیدرات ناهار کامل مصرف شود..."
            className={`min-h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-[16px] font-semibold text-[var(--label)] outline-none transition-colors focus:border-emerald-500 sm:text-[12px] ${FOCUS_RING}`}
          />
        </label>
      </motion.div>

      {/* Day & plan actions */}
      <div className="flex flex-col gap-1.5 min-[520px]:flex-row min-[520px]:items-center">
        <motion.button
          type="button"
          onClick={onOpenPresets}
          whileTap={reduce ? undefined : { scale: 0.98 }}
          transition={SPRING}
          className={`${actionBase} min-h-11 w-full justify-center gap-2 border-transparent bg-gradient-to-l from-emerald-600 to-teal-600 px-3 text-[11.5px] text-white shadow-sm min-[520px]:w-auto ${FOCUS_RING}`}
        >
          <Icon name="sparkles" size={14} />
          <span className="whitespace-nowrap">الگوهای آماده رژیم ورزشی</span>
        </motion.button>

        <div className="grid grid-cols-3 gap-1.5 min-[520px]:ms-auto min-[520px]:flex min-[520px]:items-center">
          <motion.button
            type="button"
            onClick={onExportWhatsApp}
            whileTap={reduce ? undefined : { scale: 0.96 }}
            transition={SPRING}
            aria-label="خروجی واتساپ از برنامه روز"
            title="کپی متن کامل برنامه با فرمت واتساپ برای شاگرد"
            className={`${actionBase} min-h-12 flex-col gap-0.5 px-2 text-[10.5px] min-[520px]:min-h-11 min-[520px]:flex-row min-[520px]:gap-1.5 min-[520px]:px-3 ${FOCUS_RING} ${
              isCopiedWhatsApp
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 active:bg-emerald-500/20 dark:text-emerald-300'
            }`}
          >
            <Icon name={isCopiedWhatsApp ? 'checkCircle' : 'chat'} size={14} />
            <span className="whitespace-nowrap">
              <span className="min-[520px]:hidden">{isCopiedWhatsApp ? 'کپی شد' : 'واتساپ'}</span>
              <span className="hidden min-[520px]:inline">
                {isCopiedWhatsApp ? 'کپی شد' : 'خروجی واتساپ'}
              </span>
            </span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenCopyDay}
            whileTap={reduce ? undefined : { scale: 0.96 }}
            transition={SPRING}
            aria-label="کپی برنامه این روز به سایر روزها"
            title="کپی برنامه این روز به سایر روزها"
            className={`${actionBase} min-h-12 flex-col gap-0.5 border-blue-500/25 bg-blue-500/10 px-2 text-[10.5px] text-blue-600 active:bg-blue-500/20 dark:text-blue-400 min-[520px]:min-h-11 min-[520px]:flex-row min-[520px]:gap-1.5 min-[520px]:px-3 ${FOCUS_RING}`}
          >
            <Icon name="copy" size={14} />
            <span className="whitespace-nowrap">
              <span className="min-[520px]:hidden">کپی روز</span>
              <span className="hidden min-[520px]:inline">کپی به سایر روزها</span>
            </span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onClearDay}
            whileTap={reduce ? undefined : { scale: 0.96 }}
            transition={SPRING}
            aria-label="پاکسازی تمام وعده‌های این روز"
            title="پاکسازی تمام وعده‌های این روز"
            className={`${actionBase} min-h-12 flex-col gap-0.5 border-rose-500/25 bg-rose-500/10 px-2 text-[10.5px] text-rose-600 active:bg-rose-500/20 dark:text-rose-400 min-[520px]:min-h-11 min-[520px]:flex-row min-[520px]:gap-1.5 min-[520px]:px-3 ${FOCUS_RING}`}
          >
            <Icon name="trash" size={14} />
            <span className="whitespace-nowrap">پاکسازی</span>
          </motion.button>
        </div>
      </div>

      {/* Day content */}
      <motion.div
        key={`content-${activeDayIdx}`}
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
        className="flex flex-col gap-3"
      >
        <DietQualityRadarCard dayRegimen={currentDay} />

        <div className="grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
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
              onOpenRecipePicker={onOpenRecipePicker}
              onScaleItemPortion={onScaleItemPortion}
              onRemoveFoodFromMeal={onRemoveFoodFromMeal}
              onOpenSubstitutes={onOpenSubstitutes}
              onMealNotesChange={onMealNotesChange}
              onAppendMealNote={onAppendMealNote}
            />
          ))}
        </div>
      </motion.div>
    </div>
  )
}
