import { useState, useMemo } from 'react'
import { MEAL_SLOTS, toFaNum } from '../../calorie-data.js'
import { EXPECTED_SHARE_BY_HOUR } from '@shared/lib/nutrition/calorie-dataset.js'
import { formatFa, describeArcCCW } from './calories-overview-model.js'

export function useCaloriesOverview({ dayTotals, goals, tdee = 2300 }) {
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
    if (eatenKcal <= 0) return {
      text: 'هنوز غذایی برای امروز ثبت نشده است. با ثبت اولین وعده، روند روز نمایش داده می‌شود.',
      icon: 'utensils', type: 'empty',
      bgClass: 'bg-blue-500/5 border-blue-500/15 text-[var(--label-2)]',
    }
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
      bgClass: 'bg-blue-500/10 border-blue-500/20 text-blue-800 dark:text-blue-300',
    }
  }, [eatenKcal, isOver, isAhead, isBehind])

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

  // Each meal slice needs its own recognizable color; blue remains the UI accent.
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
        color: slotColors[slotKey] || '#0EA5E9',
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
  const beadColor = isOver ? '#FF5A36' : segments.at(-1)?.color || '#0EA5E9'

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
        pillClass: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
      }
    }

    if (showNet) {
      return {
        number: `${netKcal > 0 ? '+' : ''}${formatFa(netKcal)}`,
        subtitle: `مصرف ${formatFa(eatenKcal)} − برآورد پایه ${formatFa(tdee)}`,
        pill: 'تراز برآوردی',
        pillClass: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
      }
    }

    return {
      number: formatFa(eatenKcal),
      subtitle: `از ${formatFa(targetKcal)} کیلوکالری`,
      pill: isOver ? `${formatFa(overshootKcal)} بیشتر از هدف` : `${formatFa(remainingKcal)} باقی مانده`,
      pillClass: isOver
        ? 'bg-rose-500/10 text-[#FF5A36] dark:text-rose-400'
        : 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
    }
  }, [focusSlot, showNet, eatenKcal, targetKcal, isOver, overshootKcal, remainingKcal, netKcal, tdee, mealsKcal])

  return {
    showNet,
    setShowNet,
    focusSlot,
    setFocusSlot,
    targetKcal,
    eatenKcal,
    isOver,
    remainingKcal,
    overshootKcal,
    overshootShare,
    netKcal,
    paceConfig,
    targetProtein,
    targetCarbs,
    targetFat,
    size,
    strokeWidth,
    cx,
    cy,
    radius,
    progress,
    slotOrder,
    mealsKcal,
    slotColors,
    segments,
    overshootPath,
    tipX,
    tipY,
    beadColor,
    handleToggleFocus,
    centerDisplay,
  }
}
