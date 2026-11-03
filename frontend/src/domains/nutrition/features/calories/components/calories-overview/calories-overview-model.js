/**
 * Format numbers with comma grouping in Persian digits:
 * 1346 -> ۱,۳۴۶
 * 1850 -> ۱,۸۵۰
 */
export function formatFa(val) {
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
export function describeArcCCW(cx, cy, r, startAngle, endAngle) {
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