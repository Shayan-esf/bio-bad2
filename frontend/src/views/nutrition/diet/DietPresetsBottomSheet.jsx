import { useState, useMemo, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { SPORTS_DIET_PRESETS } from '@domains/nutrition/lib/diet/sports-diet-presets.js'

// Dedicated, concise, emoji-free metadata tailored for athletes on DietPlanView
const PRESET_META = {
  preset_lean_hypertrophy: {
    icon: 'dumbbell',
    titleFa: 'حجم خشک و عضله‌سازی',
    titleEn: 'Lean hypertrophy',
    summaryFa: 'پروتئین بالا با کربوهیدرات هدفمند حول تمرین',
    summaryEn: 'High protein with workout-timed carbs',
    pillFa: 'افزایش حجم',
    pillEn: 'Bulk',
  },
  preset_contest_prep_shred: {
    icon: 'flame',
    titleFa: 'چربی‌سوزی و کات',
    titleEn: 'Fat loss & cut',
    summaryFa: 'کسری کالری کنترل‌شده با حفظ تودهٔ عضلانی',
    summaryEn: 'Controlled deficit preserving lean mass',
    pillFa: 'کات',
    pillEn: 'Cut',
  },
  preset_plant_powered_strength: {
    icon: 'apple',
    titleFa: 'بدنسازی گیاهی',
    titleEn: 'Plant-based strength',
    summaryFa: 'پروتئین کامل گیاهی با فیبر و ریزمغذی بالا',
    summaryEn: 'Complete plant proteins with high fiber',
    pillFa: 'گیاهی',
    pillEn: 'Vegan',
  },
  preset_athletic_keto: {
    icon: 'bolt',
    titleFa: 'کتوژنیک ورزشی',
    titleEn: 'Athletic keto',
    summaryFa: 'کربوهیدرات زیر ۳۰ گرم با چربی‌های مفید',
    summaryEn: 'Under 30g carbs with healthy fats',
    pillFa: 'کم‌کربوهیدرات',
    pillEn: 'Keto',
  },
}

const SAMPLE_MEAL_SLOTS = [
  { key: 'breakfast', labelFa: 'صبحانه', labelEn: 'Breakfast' },
  { key: 'lunch', labelFa: 'ناهار', labelEn: 'Lunch' },
  { key: 'dinner', labelFa: 'شام', labelEn: 'Dinner' },
]

export default function DietPresetsBottomSheet({
  isOpen,
  onClose,
  onApplyPreset,
  authorName = 'ورزشکار',
  isFa = true,
}) {
  const [selectedId, setSelectedId] = useState(SPORTS_DIET_PRESETS[0]?.id)

  useEffect(() => {
    if (!isOpen) return undefined
    const onKeyDown = e => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  const selectedPreset = useMemo(
    () => SPORTS_DIET_PRESETS.find(p => p.id === selectedId) || SPORTS_DIET_PRESETS[0],
    [selectedId]
  )

  const sampleDayMeals = useMemo(() => {
    if (!selectedPreset?.generatePlan) return []
    const plan = selectedPreset.generatePlan(authorName)
    const day0 = plan?.weeklyDays?.[0]?.meals
    if (!day0) return []
    return SAMPLE_MEAL_SLOTS
      .map(slot => ({
        ...slot,
        firstItem: day0[slot.key]?.[0]?.name || '',
      }))
      .filter(s => s.firstItem)
  }, [selectedPreset, authorName])

  const fmt = n => (isFa ? toPersianDigits(n) : String(n))

  const handleApply = () => {
    if (!selectedPreset || !onApplyPreset) return
    const generated = selectedPreset.generatePlan(authorName)
    const meta = PRESET_META[selectedPreset.id]
    if (meta) {
      generated.title = isFa ? meta.titleFa : meta.titleEn
    }
    onApplyPreset(generated)
    onClose?.()
  }

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={isFa ? 'انتخاب الگوی رژیم ۷ روزه' : 'Choose 7-day diet template'}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 360 }}
            onClick={e => e.stopPropagation()}
            dir={isFa ? 'rtl' : 'ltr'}
            className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border-t border-[var(--sep)] bg-[var(--surface-1)] text-[var(--label)] shadow-2xl"
          >
            {/* Top Sheet Handle */}
            <div className="flex justify-center pt-2.5 pb-1">
              <span className="h-1 w-10 rounded-full bg-[var(--sep)]" aria-hidden="true" />
            </div>

            {/* Clean Unified Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--sep)] px-4 pt-2 pb-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
                  <Icon name="clipboard" size={19} />
                </span>
                <div className="min-w-0">
                  <h3 className="m-0 truncate text-sm font-black text-[var(--label)] sm:text-base">
                    {isFa ? 'انتخاب الگوی رژیم ۷ روزه' : '7-day diet templates'}
                  </h3>
                  <p className="m-0 mt-0.5 truncate text-[11.5px] text-[var(--label-2)]">
                    {isFa ? 'الگوی آماده متناسب با هدف تمرینی شما' : 'Ready-made plans matched to your goal'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={isFa ? 'بستن' : 'Close'}
                className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
              >
                <Icon name="xmark" size={16} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3.5">
              {SPORTS_DIET_PRESETS.map(preset => {
                const meta = PRESET_META[preset.id] || {
                  icon: 'utensils',
                  titleFa: preset.nameFa,
                  titleEn: preset.nameFa,
                  summaryFa: preset.descriptionFa,
                  summaryEn: preset.descriptionFa,
                  pillFa: preset.badgeFa,
                  pillEn: preset.badgeFa,
                }
                const isSelected = preset.id === selectedPreset?.id

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedId(preset.id)}
                    className={`w-full cursor-pointer rounded-2xl border p-3.5 text-start transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-500/[0.08] ring-1 ring-emerald-500/30'
                        : 'border-[var(--sep)] bg-[var(--surface-2)] hover:border-emerald-500/35'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                            isSelected
                              ? 'bg-emerald-600 text-white'
                              : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          <Icon name={meta.icon} size={18} />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-black text-[var(--label)]">
                              {isFa ? meta.titleFa : meta.titleEn}
                            </span>
                            <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                              {isFa ? meta.pillFa : meta.pillEn}
                            </span>
                          </div>
                          <p className="m-0 mt-0.5 text-[11.5px] text-[var(--label-2)]">
                            {isFa ? meta.summaryFa : meta.summaryEn}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-[var(--sep)] bg-[var(--surface-1)] text-transparent'
                        }`}
                      >
                        <Icon name="check" size={12} />
                      </span>
                    </div>

                    {/* Unified 4-metric macro strip */}
                    <div className="mt-3 grid grid-cols-4 gap-1.5 rounded-xl bg-[var(--surface-1)] p-2 text-center">
                      <div>
                        <div className="text-[10px] font-bold text-[var(--label-2)]">{isFa ? 'کالری' : 'Kcal'}</div>
                        <div className="text-xs font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                          {fmt(preset.targetKcalAvg)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-[var(--label-2)]">{isFa ? 'پروتئین' : 'Protein'}</div>
                        <div className="text-xs font-black tabular-nums text-[var(--label)]">
                          {fmt(preset.proteinAvg)}g
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-[var(--label-2)]">{isFa ? 'کربو' : 'Carbs'}</div>
                        <div className="text-xs font-black tabular-nums text-[var(--label)]">
                          {fmt(preset.carbsAvg)}g
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-[var(--label-2)]">{isFa ? 'چربی' : 'Fat'}</div>
                        <div className="text-xs font-black tabular-nums text-[var(--label)]">
                          {fmt(preset.fatAvg)}g
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}

              {/* Tailored Sample Meals Preview for Selected Plan */}
              {sampleDayMeals.length > 0 && (
                <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3">
                  <div className="mb-2 text-[11px] font-extrabold text-[var(--label-2)]">
                    {isFa ? 'نمونهٔ وعده‌های روز اول این الگو' : 'Sample day 1 meals'}
                  </div>
                  <div className="space-y-1.5">
                    {sampleDayMeals.map(meal => (
                      <div key={meal.key} className="flex items-center justify-between gap-2 text-xs">
                        <span className="shrink-0 font-extrabold text-emerald-700 dark:text-emerald-300">
                          {isFa ? meal.labelFa : meal.labelEn}
                        </span>
                        <span className="truncate font-bold text-[var(--label)]">{meal.firstItem}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Pinned Bottom Action Bar with Safe-Area Padding */}
            <div className="flex items-center gap-2.5 border-t border-[var(--sep)] bg-[var(--surface-1)] px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={onClose}
                className="min-h-12 shrink-0 cursor-pointer rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-xs font-extrabold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
              >
                {isFa ? 'انصراف' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 text-xs font-black text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.99] sm:text-sm"
              >
                <Icon name="check" size={16} />
                <span>{isFa ? 'اعمال این برنامه برای هفته' : 'Apply 7-day plan'}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
