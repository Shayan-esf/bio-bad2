import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { toFaNum, MEAL_SLOTS } from '@domains/nutrition/features/calories/calorie-data.js'
import { checkFoodConflicts } from '@domains/nutrition/features/calories/calorie-cross-sync.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { appBase } from '@shared/api/app-base.js'

// Where this copy of the app is served from (shared/api/app-base.js). A bare '/api/...' reached the
// reverse proxy's own root under a subpath deployment instead of the app's own API.
const suggestUrl = () => appBase().replace(/\/$/, '') + '/api/calorie/suggest'

export default function MealSuggestionSheet({
  remainingKcal = 600,
  initialSlot = 'lunch',
  activeRestrictions = [],
  onClose,
  onApplySuggestion,
}) {
  const [selectedSlot, setSelectedSlot] = useState(initialSlot)
  const [loading, setLoading] = useState(true)
  const [suggestions, setSuggestions] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let cancel = false
    setLoading(true)

    fetch(suggestUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetKcal: 600,
        remainingKcal,
        mealSlot: selectedSlot,
      }),
    })
      .then(res => res.json())
      .then(data => {
        if (!cancel) {
          if (data.ok) {
            setSuggestions(data.suggestions || [])
          } else {
            setError(data.error || 'خطا در بارگذاری پیشنهادها')
          }
          setLoading(false)
        }
      })
      .catch(() => {
        if (!cancel) {
          setError('عدم ارتباط با سرویس هوش مصنوعی')
          setLoading(false)
        }
      })

    return () => { cancel = true }
  }, [selectedSlot, remainingKcal])

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end md:justify-center items-center p-0 md:p-4 select-none" style={{ direction: 'rtl' }}>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="card select-none w-full max-w-lg rounded-t-3xl md:rounded-3xl p-0 overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="p-4 border-b border-black/5 dark:border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CardIcon name="sparkles" tone="purple" size="md" />
            <div>
              <h2 className="text-[15px] font-black text-[var(--label)] m-0 leading-tight">
                پیشنهاد هوشمند وعده غذایی
              </h2>
              <p className="text-[11px] text-[var(--label-2)] font-medium mt-0.5">
                بشقاب‌های متناسب با {toFaNum(remainingKcal)} کالری باقیمانده
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="iconbtn cursor-pointer"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {/* Slot Selector */}
        <div className="px-4 py-2.5 bg-[var(--surface-2)] border-b border-black/5 dark:border-white/5 flex items-center justify-between">
          <span className="text-xs font-black text-[var(--label-2)]">وعده پیشنهادی:</span>
          <div className="flex items-center gap-1.5">
            {['breakfast', 'lunch', 'dinner', 'snack'].map(s => {
              const info = MEAL_SLOTS[s]
              const active = selectedSlot === s
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedSlot(s)}
                  className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    active
                      ? 'bg-purple-600 text-white shadow-2xs'
                      : 'bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5'
                  }`}
                >
                  {info.labelFa}
                </button>
              )
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-xs text-[var(--label-2)] font-bold">در حال تطبیق هوشمند بشقاب‌ها با بودجه شما...</p>
            </div>
          ) : error ? (
            <div className="py-8 text-center text-xs text-rose-600 font-bold">{error}</div>
          ) : (
            suggestions.map((sug, idx) => {
              const allText = `${sug.titleFa || ''} ${(sug.items || []).map(i => i.nameFa).join(' ')}`
              const conflicts = checkFoodConflicts(allText, activeRestrictions)
              return (
              <div
                key={idx}
                className={`p-4 rounded-2xl border transition-all shadow-2xs ${
                  conflicts.length > 0
                    ? 'bg-amber-500/[0.06] border-amber-500/35'
                    : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 hover:border-purple-500/40'
                }`}
              >
                {conflicts.length > 0 && (
                  <div className="mb-2 text-[10.5px] font-black text-amber-700 dark:text-amber-300">
                    ⚠️ تداخل با محدودیت رژیم: {conflicts.map(c => c.label).join('، ')}
                  </div>
                )}
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-black text-[var(--label)] m-0">{sug.titleFa}</h3>
                  <span className="text-xs font-mono font-black text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded-full border border-purple-500/15">
                    {toFaNum(sug.totalKcal)} کالری
                  </span>
                </div>

                <div className="space-y-1.5 my-3 py-2 border-y border-black/5 dark:border-white/5">
                  {sug.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-[var(--label)] font-bold">
                        • {item.nameFa} ({toFaNum(item.amount)})
                      </span>
                      <span className="text-[var(--label-2)] font-mono text-[11px]">{toFaNum(item.kcal)} kcal</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-[var(--label-2)]">
                    <span className="text-sky-600">P:{toFaNum(sug.protein)}g</span>
                    <span className="text-amber-600">C:{toFaNum(sug.carbs)}g</span>
                    <span className="text-purple-600">F:{toFaNum(sug.fat)}g</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onApplySuggestion(selectedSlot, sug)
                      onClose()
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer active:scale-95"
                  >
                    <Icon name="plus" size={14} />
                    <span>ثبت این بشقاب</span>
                  </button>
                </div>
              </div>
              )
            })
          )}
        </div>
      </motion.div>
    </div>
  )
}
