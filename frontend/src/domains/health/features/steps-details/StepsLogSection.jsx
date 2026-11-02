import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import {
  STEPS_DEFAULT_LOG,
  stepsFormatNumber,
  stepsFormatDecimal,
  stepsDistanceFor,
  stepsCaloriesFor,
} from '../../lib/steps/steps-helper.js'

export default function StepsLogSection({
  logs = STEPS_DEFAULT_LOG,
  onAddLog,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [expandedId, setExpandedId] = useState(logs[0]?.id || null)

  const totalLoggedSteps = logs.reduce((sum, item) => sum + item.steps, 0)

  return (
    <div className="text-start">
      {/* Title Row */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <CardIcon name="list" tone="blue" size="sm" />
          <div>
            <h4 className="text-sm font-black text-[var(--label)] m-0 truncate">
              {isFa ? 'لاگ و ثبت بازه‌های پیاده‌روی' : "Today's Walking Log"}
            </h4>
            <div className="text-[11px] text-[var(--label-2)] mt-0.5">
              {isFa
                ? `${logs.length} بازه ثبت‌شده • مجموع ${stepsFormatNumber(totalLoggedSteps)} گام`
                : `${logs.length} logged walks • ${stepsFormatNumber(totalLoggedSteps)} steps`}
            </div>
          </div>
        </div>

        {onAddLog && (
          <button
            type="button"
            onClick={onAddLog}
            className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shadow-xs cursor-pointer transition-all active:scale-95 shrink-0"
          >
            <Icon name="plus" size={13} />
            <span>{isFa ? 'ثبت پیاده‌روی' : 'Add Walk'}</span>
          </button>
        )}
      </div>

      {/* Log Items Stack */}
      <div className="space-y-2 mt-2">
        {logs.map((item) => {
          const isExpanded = expandedId === item.id
          const distance = stepsDistanceFor(item.steps)
          const calories = stepsCaloriesFor(item.steps)
          const durationMins = item.cadence > 0 ? Math.round(item.steps / item.cadence) : 0

          return (
            <div
              key={item.id}
              className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--border)] transition-all"
            >
              <div
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                className="flex items-center justify-between gap-3 cursor-pointer select-none"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs"
                    style={{ backgroundColor: item.color }}
                  >
                    <Icon name={item.icon} size={15} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-[var(--label)] truncate">
                      {item.title}
                    </div>
                    <div className="text-[10px] text-[var(--label-2)] mt-0.5">
                      {item.time} • {stepsFormatNumber(item.steps)} {isFa ? 'گام' : 'steps'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-black text-[var(--label)]">
                    {stepsFormatDecimal(distance, 1)} {isFa ? 'کیلومتر' : 'km'}
                  </span>
                  <Icon
                    name={isExpanded ? 'chevronUp' : 'chevronDown'}
                    size={13}
                    className="text-[var(--label-2)]"
                  />
                </div>
              </div>

              {/* Expanded details */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden mt-3 pt-2.5 border-t border-[var(--border)] grid grid-cols-3 gap-2 text-center"
                  >
                    <div>
                      <div className="text-[10px] text-[var(--label-2)] font-semibold">
                        {isFa ? 'کالری مصرفی' : 'Calories'}
                      </div>
                      <div className="text-xs font-black text-[var(--label)] mt-0.5">
                        {stepsFormatNumber(calories)} {isFa ? 'کیلوکالری' : 'kcal'}
                      </div>
                    </div>
                    <div className="border-x border-[var(--border)]">
                      <div className="text-[10px] text-[var(--label-2)] font-semibold">
                        {isFa ? 'مدت زمان' : 'Duration'}
                      </div>
                      <div className="text-xs font-black text-[var(--label)] mt-0.5">
                        {stepsFormatNumber(durationMins)} {isFa ? 'دقیقه' : 'min'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[var(--label-2)] font-semibold">
                        {isFa ? 'آهنگ حرکت' : 'Cadence'}
                      </div>
                      <div className="text-xs font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {stepsFormatNumber(item.cadence)} {isFa ? 'گام/دقیقه' : 'spm'}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}
