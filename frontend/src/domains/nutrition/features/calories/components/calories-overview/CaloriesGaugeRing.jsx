import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import CaloriesPacingBanner from './CaloriesPacingBanner.jsx'

export default function CaloriesGaugeRing({ vm, onSelectSlot }) {
  const {
    size,
    cx,
    cy,
    radius,
    strokeWidth,
    segments,
    isOver,
    overshootPath,
    progress,
    tipX,
    tipY,
    beadColor,
    centerDisplay,
    eatenKcal,
    targetKcal,
    focusSlot,
    setFocusSlot,
    showNet,
    setShowNet,
    paceConfig,
  } = vm

  return (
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
                role="button"
                tabIndex={0}
                aria-label={`${seg.slot?.labelFa || 'وعده'}: ${seg.kcal} کیلوکالری؛ نمایش جزئیات`}
                onClick={() => setFocusSlot(current => current === seg.slotKey ? null : seg.slotKey)}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setFocusSlot(current => current === seg.slotKey ? null : seg.slotKey)
                  }
                }}
                className="cursor-pointer focus:outline-none"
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
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center p-3 select-none">
          {/* Top Flame Icon */}
          {isOver ? (
            <div className="text-[#FF5A36] mb-0.5">
              <Icon name="flame" size={24} />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-300 flex items-center justify-center mb-0.5">
              <Icon name="flame" size={17} />
            </div>
          )}

          {/* Big Figure */}
          <span dir="ltr" className="text-[38px] font-black text-[var(--label)] tracking-tight font-mono leading-none my-0.5 tabular-nums">
            {centerDisplay.number}
          </span>

          {/* Subtitle */}
          <span className="max-w-[170px] text-[11px] leading-4 text-[var(--label-2)] font-medium mt-1">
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
                  className="pointer-events-auto text-[11px] text-blue-700 dark:text-blue-300 font-bold hover:underline cursor-pointer"
                >
                  ثبت خوراکی +
                </button>
              )}
              <button
                type="button"
                onClick={() => setFocusSlot(null)}
                className="pointer-events-auto text-[11px] text-[var(--label-3)] hover:text-[var(--label-2)] cursor-pointer"
              >
                بازگشت
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1 rounded-xl bg-blue-500/[0.07] p-1" role="group" aria-label="نمایش کالری">
        <button type="button" aria-pressed={!showNet && !focusSlot} onClick={() => { setFocusSlot(null); setShowNet(false) }} className={`min-h-9 rounded-lg px-4 text-xs font-bold transition-colors ${!showNet && !focusSlot ? 'bg-blue-600 text-white shadow-sm' : 'text-[var(--label-2)] hover:bg-blue-500/10'}`}>مصرف</button>
        <button type="button" aria-pressed={showNet && !focusSlot} onClick={() => { setFocusSlot(null); setShowNet(true) }} className={`min-h-9 rounded-lg px-4 text-xs font-bold transition-colors ${showNet && !focusSlot ? 'bg-blue-600 text-white shadow-sm' : 'text-[var(--label-2)] hover:bg-blue-500/10'}`}>تراز برآوردی</button>
      </div>
      {!showNet && !focusSlot && <p className="mb-0 mt-2 text-center text-[11px] text-[var(--label-2)]">{eatenKcal > 0 ? `هدف روزانه ${targetKcal.toLocaleString('fa-IR')} کیلوکالری` : 'برای شروع، اولین وعده را ثبت کن'}</p>}

      {/* Pacing Banner */}
      <CaloriesPacingBanner paceConfig={paceConfig} />
    </div>
  )
}
