import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import {
  STEPS_GOAL_KINDS,
  STEPS_PALETTE,
  stepsFormatNumber,
  stepsFormatDecimal,
} from '../../lib/steps/steps-helper.js'

export default function StepsGoalRingCard({
  goals,
  currentValues,
  onEditGoals,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [activeKind, setActiveKind] = useState('steps')

  const kindConfig = STEPS_GOAL_KINDS[activeKind]
  const val = currentValues[activeKind] ?? 0
  const target = goals[activeKind] ?? kindConfig.defaultGoal
  const progressRatio = target > 0 ? Math.min(1, Math.max(0, val / target)) : 0
  const progressPercent = Math.round(progressRatio * 100)

  // Projected end-of-day pace
  const projectedVal = (val / 14) * 17
  const projectedRatio = target > 0 ? Math.min(1, Math.max(0, projectedVal / target)) : 0
  const remaining = Math.max(0, target - val)

  const radius = 78
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - progressRatio * circumference
  const projectionOffset = circumference - projectedRatio * circumference

  const formatValue = (v) => {
    return activeKind === 'distance'
      ? stepsFormatDecimal(v, 1)
      : stepsFormatNumber(v)
  }

  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs text-start relative overflow-hidden transition-all">
      {/* Ever Health Atmospheric Corner Glow */}
      <div
        className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 blur-3xl -z-0"
        aria-hidden="true"
      />

      {/* Header Row */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="steps" tone="mint" size="sm" />
          <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0 truncate">
            {isFa ? 'فعالیت و گام‌های امروز' : "Today's Mobility Ring"}
          </h3>
        </div>

        <button
          type="button"
          onClick={onEditGoals}
          className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] text-xs font-bold flex items-center gap-1.5 border border-[var(--border)] transition-colors active:scale-95 cursor-pointer shrink-0"
        >
          <Icon name="gear" size={13} />
          <span>{isFa ? 'هدف‌ها' : 'Goals'}</span>
        </button>
      </div>

      {/* Ring Visual Center */}
      <div className="flex flex-col items-center justify-center py-2 relative">
        <div className="relative w-48 h-48 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 200 200">
            {/* 24 Hour Ticks */}
            {Array.from({ length: 24 }).map((_, i) => {
              const angle = (i / 24) * 360
              const rad = (angle * Math.PI) / 180
              const isPassed = i / 24 <= progressRatio
              const x1 = 100 + Math.cos(rad) * 92
              const y1 = 100 + Math.sin(rad) * 92
              const x2 = 100 + Math.cos(rad) * (i % 6 === 0 ? 84 : 87)
              const y2 = 100 + Math.sin(rad) * (i % 6 === 0 ? 84 : 87)
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isPassed ? kindConfig.color : STEPS_PALETTE.track}
                  strokeWidth={2}
                  strokeLinecap="round"
                  className="transition-colors duration-300 opacity-60 dark:opacity-40"
                />
              )
            })}

            {/* Base Background Track */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              className="stroke-slate-100 dark:stroke-white/10"
              strokeWidth="11"
              fill="transparent"
            />

            {/* Projected Pace Shadow Arc */}
            {projectedRatio > progressRatio && (
              <circle
                cx="100"
                cy="100"
                r={radius}
                stroke={kindConfig.color}
                strokeWidth="11"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={projectionOffset}
                strokeLinecap="round"
                className="opacity-20 transition-all duration-500"
              />
            )}

            {/* Main Filled Progress Arc */}
            <motion.circle
              cx="100"
              cy="100"
              r={radius}
              stroke={kindConfig.color}
              strokeWidth="11"
              fill="transparent"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              strokeLinecap="round"
            />
          </svg>

          {/* Central Value Card */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-2 select-none">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeKind}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center"
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center mb-1 text-white shadow-xs"
                  style={{ backgroundColor: kindConfig.color }}
                >
                  <Icon name={kindConfig.icon} size={15} />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-[var(--label)] leading-none tracking-tight">
                  {formatValue(val)}
                </div>
                <div className="text-[11px] text-[var(--label-2)] mt-0.5 font-medium">
                  {isFa ? `از ${formatValue(target)} ${kindConfig.unit}` : `of ${formatValue(target)}`}
                </div>
                <span
                  className="mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide"
                  style={{
                    backgroundColor: `${kindConfig.color}20`,
                    color: kindConfig.color,
                  }}
                >
                  {isFa ? `${progressPercent}٪ تحقق هدف` : `${progressPercent}%`}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* 4 Switchable Metric Mini Tiles */}
      <div className="grid grid-cols-4 gap-2 mt-3">
        {Object.keys(STEPS_GOAL_KINDS).map((key) => {
          const cfg = STEPS_GOAL_KINDS[key]
          const current = currentValues[key] ?? 0
          const goal = goals[key] ?? cfg.defaultGoal
          const isMet = current >= goal
          const isActive = key === activeKind

          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveKind(key)}
              className={`p-2.5 rounded-2xl flex flex-col items-center justify-center text-center transition-all active:scale-[0.98] cursor-pointer border ${
                isActive
                  ? 'bg-white dark:bg-slate-800 shadow-md scale-[1.02] border-emerald-500/40 ring-1 ring-emerald-500/20'
                  : 'bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] border-transparent'
              }`}
            >
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center mb-1 transition-colors"
                style={{
                  color: isMet || isActive ? cfg.color : 'var(--label-2)',
                }}
              >
                <Icon name={isMet ? 'checkCircle' : cfg.icon} size={13} />
              </div>
              <div className="text-xs font-black text-[var(--label)] truncate w-full">
                {key === 'distance' ? stepsFormatDecimal(current, 1) : stepsFormatNumber(current)}
              </div>
              <div className="text-[10px] text-[var(--label-2)] font-semibold mt-0.5">
                {cfg.label}
              </div>
            </button>
          )
        })}
      </div>

      {/* Dynamic AI Physiological Insight */}
      <div className="mt-3.5 p-3 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/20 text-xs leading-relaxed text-[var(--label)] flex items-start gap-2.5">
        <Icon name="sparkles" size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div>
          {remaining <= 0 ? (
            <span>
              {isFa
                ? `هدف ${kindConfig.label} امروز کامل شد! هر فعالیت اضافی اکنون تقویت استقامت پایه حساب می‌شود.`
                : `${kindConfig.label} goal completed today! Keep moving for extra recovery.`}
            </span>
          ) : (
            <span>
              {isFa
                ? `فقط ${formatValue(remaining)} ${kindConfig.unit} تا هدف ${kindConfig.label} باقی مانده است. با سرعت فعلی تا پایان شب به حدود ${formatValue(projectedVal)} می‌رسید.`
                : `${formatValue(remaining)} ${kindConfig.unit} remaining to hit daily ${kindConfig.label} target.`}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
