import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MEAL_SLOTS, toFaNum } from '../../../../domains/calories/calorie-data.js'
import { EXPECTED_SHARE_BY_HOUR } from '../../../../domains/calories/calorie-dataset.js'
import Icon from '../../../../components/ui/Icon.jsx'

/**
 * Format numbers with comma grouping in Persian digits:
 * 1346 -> ۱,۳۴۶
 * 1850 -> ۱,۸۵۰
 */
function formatFa(val) {
  if (val === null || val === undefined) return '۰'
  const num = Math.round(Number(val) || 0)
  const formatted = num.toLocaleString('en-US')
  const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
  return formatted.replace(/[0-9]/g, d => faDigits[+d])
}

/**
 * Generate SVG Arc Path sweeping Counter-Clockwise (CCW)
 * Starts from startAngle (rad) and sweeps counter-clockwise to endAngle (rad)
 * in RTL right-to-left natural progression.
 */
function describeArcCCW(cx, cy, r, startAngle, endAngle) {
  const diff = startAngle - endAngle
  if (diff <= 0.001) return ''
  const clampedDiff = Math.min(diff, 2 * Math.PI - 0.001)
  const actualEndAngle = startAngle - clampedDiff

  const startX = cx + r * Math.cos(startAngle)
  const startY = cy + r * Math.sin(startAngle)
  const endX = cx + r * Math.cos(actualEndAngle)
  const endY = cy + r * Math.sin(actualEndAngle)

  const largeArcFlag = clampedDiff > Math.PI ? 1 : 0
  const sweepFlag = 0 // 0 = counter-clockwise

  return `M ${startX.toFixed(2)} ${startY.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} ${sweepFlag} ${endX.toFixed(2)} ${endY.toFixed(2)}`
}

/**
 * MacroBar component:
 * Clean row with dot + label on right, formatted fraction on left.
 * Progress bar grows from right to left (RTL).
 * Shows coral overshoot segment when over goal.
 */
function MacroBar({
  label,
  value,
  goal,
  color,
  kcalPerGram = 4,
  dayKcal = 2000,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const isOver = goal > 0 && value > goal
  const safeGoal = Math.max(1, goal)
  const ratio = Math.min(1, value / safeGoal)
  const overshootShare = isOver ? Math.min(1, (value - goal) / value) : 0
  const remainingGrams = Math.round(goal - value)
  const macroKcal = Math.round(value * kcalPerGram)
  const daySharePct = dayKcal > 0 ? Math.round((macroKcal / dayKcal) * 100) : 0

  return (
    <div
      onClick={() => setIsOpen(prev => !prev)}
      className="select-none cursor-pointer group"
    >
      <div className="flex items-center justify-between text-xs mb-1.5">
        {/* Right side: colored dot + label */}
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ backgroundColor: color }}
          />
          <span className="font-bold text-[12px] text-[var(--label)]">
            {label}
          </span>
        </div>

        {/* Left side: fraction */}
        <div className="font-mono text-xs flex items-center">
          <span className={`font-black ${isOver ? 'text-[#FF5A36]' : 'text-[var(--label)]'}`}>
            {formatFa(value)}
          </span>
          <span className="text-[11px] text-[var(--label-2)] font-medium mr-1">
            / {formatFa(goal)} گرم
          </span>
        </div>
      </div>

      {/* Progress Track (RTL right-to-left) */}
      <div className="w-full h-2 bg-black/[0.05] dark:bg-white/[0.08] rounded-full overflow-hidden relative flex flex-row">
        {!isOver ? (
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: color }}
            initial={{ width: 0 }}
            animate={{ width: `${ratio * 100}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        ) : (
          <>
            {/* Goal portion in base macro color */}
            <div
              className="h-full"
              style={{
                backgroundColor: color,
                width: `${(1 - overshootShare) * 100}%`,
              }}
            />
            {/* Overshoot portion in coral */}
            <div
              className="h-full bg-[#FF6B55] rounded-l-full"
              style={{ width: `${overshootShare * 100}%` }}
            />
          </>
        )}
      </div>

      {/* Expandable Micro-Facts */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden pt-2"
          >
            <div className="flex items-center justify-around text-[10px] text-[var(--label-2)] bg-[var(--surface-2)] border border-black/5 dark:border-white/5 px-3 py-1.5 rounded-xl">
              <div>
                <span>{isOver ? 'بیشتر از هدف: ' : 'مانده: '}</span>
                <span className={`font-bold ${isOver ? 'text-[#FF5A36]' : 'text-[var(--label)]'}`}>
                  {formatFa(Math.abs(remainingGrams))} گرم
                </span>
              </div>
              <div>
                <span>انرژی: </span>
                <span className="font-bold text-[var(--label)]">
                  {formatFa(macroKcal)} کالری
                </span>
              </div>
              <div>
                <span>سهم روز: </span>
                <span className="font-bold text-[var(--label)]">
                  {toFaNum(daySharePct)}٪
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function CaloriesOverviewCard({
  dayTotals,
  goals,
  tdee = 2300,
  onSelectSlot,
  onOpenGoals,
}) {
  // Center readout mode: false = eaten, true = net
  const [showNet, setShowNet] = useState(false)

  // Focus a specific meal slot to highlight it
  const [focusSlot, setFocusSlot] = useState(null)

  const targetKcal = goals?.targetKcal || 2000
  const eatenKcal = dayTotals?.kcal || 0
  const isOver = eatenKcal > targetKcal
  const remainingKcal = Math.max(0, targetKcal - eatenKcal)
  const overshootKcal = Math.max(0, eatenKcal - targetKcal)
  const overshootShare = targetKcal > 0 ? overshootKcal / targetKcal : 0
  const netKcal = eatenKcal - tdee

  // Expected share at current hour
  const currentHour = new Date().getHours()
  const expectedShare = EXPECTED_SHARE_BY_HOUR[Math.min(23, Math.max(0, currentHour))] || 0.5
  const drift = targetKcal > 0 ? eatenKcal / targetKcal - expectedShare : 0
  const isAhead = drift > 0.08
  const isBehind = drift < -0.08

  // Pace status configuration matching the redesign
  const paceConfig = useMemo(() => {
    if (isOver) {
      return {
        text: 'از هدف امروز رد شده‌ای — بقیه‌ی روز را سبک بگیر.',
        icon: 'gauge',
        type: 'danger',
        bgClass: 'bg-rose-500/10 dark:bg-rose-500/15 border-rose-500/20 text-rose-700 dark:text-rose-300',
      }
    }
    if (isAhead) {
      return {
        text: 'مصرف کالری تا این ساعت کمی جلوتر از میانگین است.',
        icon: 'gauge',
        type: 'warning',
        bgClass: 'bg-amber-500/10 dark:bg-amber-500/15 border-amber-500/20 text-amber-800 dark:text-amber-300',
      }
    }
    if (isBehind) {
      return {
        text: 'مصرف کالری کمتر از حد معمول این ساعت است؛ وعده‌ای جا مانده؟',
        icon: 'clock',
        type: 'info',
        bgClass: 'bg-sky-500/10 dark:bg-sky-500/15 border-sky-500/20 text-sky-800 dark:text-sky-300',
      }
    }
    return {
      text: 'دقیقاً روی ریتم یک روز معمولی هستی.',
      icon: 'check',
      type: 'success',
      bgClass: 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/20 text-emerald-800 dark:text-emerald-300',
    }
  }, [isOver, isAhead, isBehind])

  // Macro goals
  const targetProtein = goals?.proteinGrams || 116
  const targetCarbs = goals?.carbsGrams || 208
  const targetFat = goals?.fatGrams || 62

  // Circular gauge geometry
  const size = 236
  const strokeWidth = 16
  const cx = size / 2
  const cy = size / 2
  const radius = (size - strokeWidth) / 2 - 8

  // Progress sweep ratio (0.0 to 1.0)
  const progress = targetKcal > 0 ? Math.min(1, eatenKcal / targetKcal) : 0

  // Meal breakdown by slot (in order: Breakfast -> Lunch -> Dinner -> Snack)
  const slotOrder = ['breakfast', 'lunch', 'dinner', 'snack']
  const mealsKcal = useMemo(() => {
    const res = {}
    for (const key of slotOrder) {
      res[key] = dayTotals?.bySlot?.[key]?.kcal || 0
    }
    return res
  }, [dayTotals])

  // Colors for meal slots matching design:
  // Breakfast: #F59E0B (amber/orange)
  // Lunch: #22C55E (green)
  // Dinner: #0EA5E9 (sky/blue)
  // Snack: #A855F7 (purple)
  const slotColors = {
    breakfast: '#F59E0B',
    lunch: '#22C55E',
    dinner: '#0EA5E9',
    snack: '#A855F7',
  }

  // Calculate deterministic SVG Arc segments sweeping Counter-Clockwise from 12 o'clock (-Math.PI / 2)
  const segments = useMemo(() => {
    if (targetKcal <= 0 || isOver) return []

    const activeSlots = slotOrder.filter(k => (mealsKcal[k] || 0) > 0)
    if (activeSlots.length === 0) return []

    const segs = []
    let cursor = 0
    const gap = activeSlots.length > 1 ? 0.024 : 0

    activeSlots.forEach((slotKey, i) => {
      const kcal = mealsKcal[slotKey] || 0
      const share = kcal / targetKcal
      const from = cursor
      const to = cursor + share
      cursor += share

      if (from >= 1.0) return
      const clampedTo = Math.min(1.0, to)

      // Counter-Clockwise angle sweep from top (-Math.PI / 2)
      const startAngle = -Math.PI / 2 - 2 * Math.PI * from - (i > 0 ? gap / 2 : 0)
      const endAngle = -Math.PI / 2 - 2 * Math.PI * clampedTo + (i < activeSlots.length - 1 ? gap / 2 : 0)

      if (startAngle - endAngle <= 0.001) return

      const pathData = describeArcCCW(cx, cy, radius, startAngle, endAngle)
      if (!pathData) return

      const isFocused = focusSlot === slotKey
      const isDimmed = focusSlot !== null && !isFocused

      segs.push({
        slotKey,
        slot: MEAL_SLOTS[slotKey],
        kcal,
        color: slotColors[slotKey] || '#22C55E',
        pathData,
        isFocused,
        isDimmed,
        strokeWidth: isFocused ? strokeWidth + 2 : strokeWidth,
        opacity: isDimmed ? 0.25 : 1,
      })
    })
    return segs
  }, [mealsKcal, targetKcal, focusSlot, cx, cy, radius, strokeWidth, isOver])

  // Overshoot accent arc (second lap indicator just under bead in Image 2)
  const overshootPath = useMemo(() => {
    if (!isOver || overshootShare <= 0) return ''
    const innerR = radius - strokeWidth / 2 - 4
    const startA = -Math.PI / 2
    const endA = -Math.PI / 2 - 2 * Math.PI * Math.min(0.45, overshootShare)
    return describeArcCCW(cx, cy, innerR, startA, endA)
  }, [isOver, overshootShare, cx, cy, radius, strokeWidth])

  // Tip bead coordinates
  const tipAngle = isOver ? -Math.PI / 2 : -Math.PI / 2 - 2 * Math.PI * progress
  const tipX = cx + radius * Math.cos(tipAngle)
  const tipY = cy + radius * Math.sin(tipAngle)
  const beadColor = isOver ? '#FF5A36' : '#22C55E'

  const handleToggleFocus = (slotKey) => {
    setFocusSlot(prev => (prev === slotKey ? null : slotKey))
  }

  // Center display values
  const centerDisplay = useMemo(() => {
    if (focusSlot) {
      const slot = MEAL_SLOTS[focusSlot]
      const kcal = mealsKcal[focusSlot] || 0
      const pctOfGoal = targetKcal > 0 ? Math.round((kcal / targetKcal) * 100) : 0
      return {
        number: formatFa(kcal),
        subtitle: `وعده ${slot?.labelFa || ''}`,
        pill: `${toFaNum(pctOfGoal)}٪ از کل روز`,
        pillClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      }
    }

    if (showNet) {
      return {
        number: `${netKcal > 0 ? '+' : ''}${formatFa(netKcal)}`,
        subtitle: `از ${formatFa(tdee)} کالری پایه`,
        pill: 'تراز متابولیسم',
        pillClass: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
      }
    }

    return {
      number: formatFa(eatenKcal),
      subtitle: `از ${formatFa(targetKcal)} کیلوکالری`,
      pill: isOver ? `${formatFa(overshootKcal)} بیشتر از هدف` : `${formatFa(remainingKcal)} باقی مانده`,
      pillClass: isOver
        ? 'bg-rose-500/10 text-[#FF5A36] dark:text-rose-400'
        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    }
  }, [focusSlot, showNet, eatenKcal, targetKcal, isOver, overshootKcal, remainingKcal, netKcal, tdee, mealsKcal])

  return (
    <div className="card select-none" data-tone={isOver ? 'rose' : 'mint'}>
      {/* Top Header Row */}
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-[17px] font-black text-[var(--label)] m-0 leading-tight">
          کالری امروز
        </h2>

        {/* Goal Chip pill button */}
        <button
          type="button"
          onClick={onOpenGoals}
          className="px-3 py-1.5 rounded-full bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.07] dark:hover:bg-white/[0.12] text-[var(--label)] text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer border border-black/5 dark:border-white/5"
        >
          <Icon name="sliders" size={13} className="text-[var(--label-2)]" />
          <span>هدف {formatFa(targetKcal)}</span>
        </button>
      </div>

      {/* Circular Gauge Ring with Center Readout */}
      <div className="flex flex-col items-center justify-center my-1 relative">
        <div className="relative flex items-center justify-center select-none">
          <svg width={size} height={size} className="overflow-visible">
            <defs>
              <filter id="bead-shadow" x="-50%" y="-50%" width="200%" height="200%">
                <feDropShadow dx="0" dy="1.5" stdDeviation="2.5" floodColor="#000000" floodOpacity="0.2" />
              </filter>
            </defs>

            {/* Background Track Circle */}
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              className="text-black/[0.04] dark:text-white/[0.08]"
            />

            {/* When NOT Over: Meal Slices Arcs (Sweeping CCW from 12 o'clock with spring pathLength) */}
            {!isOver &&
              segments.map((seg, i) => (
                <motion.path
                  key={seg.slotKey}
                  d={seg.pathData}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={seg.strokeWidth}
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: seg.opacity }}
                  transition={{
                    pathLength: {
                      type: 'spring',
                      damping: 22,
                      stiffness: 55,
                      delay: i * 0.12,
                    },
                    opacity: { duration: 0.2, delay: i * 0.12 },
                  }}
                />
              ))}

            {/* When Over: Full Glowing Coral Ring with spring entrance */}
            {isOver && (
              <>
                {/* Soft ambient glow behind ring */}
                <motion.circle
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  stroke="#FF6B55"
                  strokeWidth={strokeWidth + 4}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.18 }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                />
                <motion.circle
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  stroke="#FF5A36"
                  strokeWidth={strokeWidth}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    type: 'spring',
                    damping: 20,
                    stiffness: 50,
                    duration: 0.9,
                  }}
                />
              </>
            )}

            {/* Overshoot Second Lap Arc below top bead */}
            {overshootPath && (
              <motion.path
                d={overshootPath}
                fill="none"
                stroke="#FF5A36"
                strokeWidth={3.5}
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.5, ease: 'easeOut' }}
              />
            )}

            {/* Circular Tip Bead with spring pop-in */}
            {(progress > 0 || isOver) && (
              <motion.g
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 220,
                  damping: 14,
                  delay: isOver ? 0.65 : Math.min(0.85, Math.max(0.35, segments.length * 0.14 + 0.25)),
                }}
                style={{ transformOrigin: `${tipX.toFixed(2)}px ${tipY.toFixed(2)}px` }}
                className="pointer-events-none"
              >
                <circle
                  cx={tipX.toFixed(2)}
                  cy={tipY.toFixed(2)}
                  r={9.5}
                  fill="#ffffff"
                  filter="url(#bead-shadow)"
                />
                <circle
                  cx={tipX.toFixed(2)}
                  cy={tipY.toFixed(2)}
                  r={4.5}
                  fill={beadColor}
                />
              </motion.g>
            )}
          </svg>

          {/* Center Readout Overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-3 select-none">
            {/* Top Flame Icon */}
            {isOver ? (
              <div className="text-[#FF5A36] mb-0.5">
                <Icon name="flame" size={24} />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-0.5">
                <Icon name="flame" size={17} />
              </div>
            )}

            {/* Big Figure */}
            <span className="text-[42px] font-black text-[var(--label)] tracking-tight font-mono leading-none my-0.5">
              {centerDisplay.number}
            </span>

            {/* Subtitle */}
            <span className="text-[12px] text-[var(--label-2)] font-medium mt-0.5">
              {centerDisplay.subtitle}
            </span>

            {/* Status Pill */}
            <div
              className={`mt-1.5 px-3 py-0.5 rounded-full text-xs font-bold border border-black/[0.03] dark:border-white/[0.04] ${centerDisplay.pillClass}`}
            >
              {centerDisplay.pill}
            </div>

            {/* Secondary Prompt: Click to toggle net/eaten or log food */}
            {focusSlot ? (
              <div className="flex items-center gap-2 mt-1.5">
                {onSelectSlot && (
                  <button
                    type="button"
                    onClick={() => onSelectSlot(focusSlot)}
                    className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
                  >
                    ثبت خوراکی +
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setFocusSlot(null)}
                  className="text-[11px] text-[var(--label-3)] hover:text-[var(--label-2)] cursor-pointer"
                >
                  بازگشت
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowNet(prev => !prev)}
                className="text-[11px] text-[var(--label-3)] hover:text-[var(--label-2)] mt-1.5 font-medium cursor-pointer transition-colors"
              >
                {showNet ? 'برای دیدن مصرفی، بزن' : 'برای دیدن خالص، بزن'}
              </button>
            )}
          </div>
        </div>

        {/* Pacing Banner */}
        <div
          className={`w-full mt-3 px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-right transition-colors border ${paceConfig.bgClass}`}
        >
          <span className="text-[12px] font-bold leading-relaxed">
            {paceConfig.text}
          </span>
          <div className="flex-shrink-0 mr-2">
            {paceConfig.type === 'success' ? (
              <span className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white flex-shrink-0">
                <Icon name="check" size={11} strokeWidth={3} />
              </span>
            ) : paceConfig.type === 'danger' ? (
              <span className="text-[#FF5A36] flex items-center">
                <Icon name="gauge" size={16} />
              </span>
            ) : (
              <Icon name={paceConfig.icon} size={16} />
            )}
          </div>
        </div>
      </div>

      {/* 4 Meal Cards Grid (In RTL: Breakfast on Right, Snack on Left) */}
      <div className="grid grid-cols-4 gap-2.5 my-3.5">
        {slotOrder.map(slotKey => {
          const slot = MEAL_SLOTS[slotKey] || {}
          const kcal = mealsKcal[slotKey] || 0
          const isFocused = focusSlot === slotKey
          const isDimmed = focusSlot !== null && !isFocused
          const indicatorColor = kcal > 0 ? slotColors[slotKey] : 'rgba(156, 163, 175, 0.35)'

          return (
            <button
              key={slotKey}
              onClick={() => handleToggleFocus(slotKey)}
              type="button"
              className={`flex flex-col items-center py-3 px-1 rounded-2xl transition-all duration-200 border cursor-pointer ${
                isFocused
                  ? 'border-emerald-500 bg-emerald-500/15 shadow-2xs'
                  : 'border-black/[0.03] dark:border-white/[0.04] bg-black/[0.025] dark:bg-white/[0.04] hover:bg-black/[0.05] dark:hover:bg-white/[0.07]'
              } ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
            >
              {/* Top Colored Pill Line */}
              <div
                className="w-6 h-[3.5px] rounded-full mb-1.5 transition-colors"
                style={{ backgroundColor: indicatorColor }}
              />

              {/* Kcal Figure */}
              <span
                className={`text-[17px] font-black font-mono leading-tight mb-0.5 ${
                  kcal > 0 ? 'text-[var(--label)]' : 'text-[var(--label-3)]'
                }`}
              >
                {formatFa(kcal)}
              </span>

              {/* Meal Label */}
              <span className="text-[11px] text-[var(--label-2)] font-medium">
                {slot.labelFa}
              </span>
            </button>
          )
        })}
      </div>

      {/* Macro Progress Bars */}
      <div className="space-y-3.5 pt-1">
        <MacroBar
          label="پروتئین"
          value={dayTotals?.protein || 0}
          goal={targetProtein}
          color="#38BDF8"
          kcalPerGram={4}
          dayKcal={targetKcal}
        />
        <MacroBar
          label="کربوهیدرات"
          value={dayTotals?.carbs || 0}
          goal={targetCarbs}
          color="#F59E0B"
          kcalPerGram={4}
          dayKcal={targetKcal}
        />
        <MacroBar
          label="چربی"
          value={dayTotals?.fat || 0}
          goal={targetFat}
          color="#A855F7"
          kcalPerGram={9}
          dayKcal={targetKcal}
        />
      </div>
    </div>
  )
}

