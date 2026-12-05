import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  STEPS_GOAL_KINDS,
  stepsFormatNumber,
  stepsFormatDecimal,
} from '../../lib/steps/steps-helper.js'

export default function StepsGoalsModal({
  isOpen,
  onClose,
  initialGoals,
  onSave,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [draftGoals, setDraftGoals] = useState({
    steps: initialGoals?.steps || 10000,
    distance: initialGoals?.distance || 7,
    calories: initialGoals?.calories || 450,
    activeMinutes: initialGoals?.activeMinutes || 60,
  })

  useEffect(() => {
    if (isOpen) setDraftGoals({
      steps: initialGoals?.steps || 10000,
      distance: initialGoals?.distance || 7,
      calories: initialGoals?.calories || 450,
      activeMinutes: initialGoals?.activeMinutes || 60,
    })
  }, [isOpen, initialGoals?.steps, initialGoals?.distance, initialGoals?.calories, initialGoals?.activeMinutes])

  if (!isOpen) return null

  const handleUpdate = (kind, val) => {
    setDraftGoals((prev) => ({ ...prev, [kind]: Number(val) }))
  }

  const handleSave = () => {
    onSave(draftGoals)
    onClose()
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-2xl p-5 text-start relative max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-black text-[var(--label)] m-0">
                {isFa ? 'تنظیم هدف‌های روزانه' : 'Daily Targets'}
              </h3>
              <p className="text-[11px] text-[var(--label-2)] m-0 mt-0.5">
                {isFa
                  ? 'هدف‌های شخصی برای قدم، مسافت، کالری و دقایق تحرک'
                  : 'Customize daily mobility & cardiovascular targets'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] flex items-center justify-center cursor-pointer hover:bg-[var(--surface-3)]"
            >
              <Icon name="x" size={15} />
            </button>
          </div>

          {/* Goal Editors */}
          <div className="space-y-4 my-3">
            {Object.keys(STEPS_GOAL_KINDS).map((key) => {
              const cfg = STEPS_GOAL_KINDS[key]
              const currentVal = draftGoals[key] ?? cfg.defaultGoal

              return (
                <div
                  key={key}
                  className="p-3.5 rounded-2xl bg-[var(--surface-2)]/50 border border-[var(--border)]"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[var(--label)] flex items-center gap-1.5">
                      <Icon name={cfg.icon} size={14} style={{ color: cfg.color }} />
                      {cfg.label}
                    </span>
                    <span className="text-sm font-black" style={{ color: cfg.color }}>
                      {key === 'distance'
                        ? stepsFormatDecimal(currentVal, 1)
                        : stepsFormatNumber(currentVal)}{' '}
                      <span className="text-[10px] text-[var(--label-2)] font-normal">{cfg.unit}</span>
                    </span>
                  </div>

                  {/* Range Slider */}
                  <input
                    type="range"
                    min={cfg.min}
                    max={cfg.max}
                    step={cfg.step}
                    value={currentVal}
                    onChange={(e) => handleUpdate(key, e.target.value)}
                    className="w-full accent-blue-600 cursor-pointer"
                  />

                  {/* Presets */}
                  <div className="flex items-center gap-1.5 mt-2.5">
                    {cfg.presets.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handleUpdate(key, p)}
                        className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer border ${
                          currentVal === p
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                            : 'bg-white dark:bg-slate-800 text-[var(--label)] border-[var(--border)] hover:bg-[var(--surface-3)]'
                        }`}
                      >
                        {key === 'distance' ? stepsFormatDecimal(p, 0) : stepsFormatNumber(p)}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2 mt-5">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] text-xs font-bold border border-[var(--border)] cursor-pointer"
            >
              {isFa ? 'انصراف' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              {isFa ? 'ذخیره هدف‌ها' : 'Save Targets'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
