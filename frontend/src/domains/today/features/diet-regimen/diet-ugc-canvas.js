import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function drawDietUgcCard(
  ctx,
  {
    scale,
    width,
    height,
    isDark,
    dayName,
    dateFormatted,
    targetKcal,
    protein,
    carbs,
    fat,
    pPct,
    cPct,
    fPct,
    isRest,
    mealSlots,
    totalMealsCount,
    author,
  }
) {
  const r = 32 * scale
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(r, 0)
  ctx.lineTo(width - r, 0)
  ctx.quadraticCurveTo(width, 0, width, r)
  ctx.lineTo(width, height - r)
  ctx.quadraticCurveTo(width, height, width - r, height)
  ctx.lineTo(r, height)
  ctx.quadraticCurveTo(0, height, 0, height - r)
  ctx.lineTo(0, r)
  ctx.quadraticCurveTo(0, 0, r, 0)
  ctx.closePath()
  ctx.clip()

  // Background Gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height)
  if (isDark) {
    bgGrad.addColorStop(0, '#041B15')
    bgGrad.addColorStop(0.35, '#07261D')
    bgGrad.addColorStop(0.75, '#02120E')
    bgGrad.addColorStop(1, '#010A08')
  } else {
    bgGrad.addColorStop(0, '#F0FDF4')
    bgGrad.addColorStop(0.4, '#DCFCE7')
    bgGrad.addColorStop(1, '#FFFFFF')
  }
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, width, height)

  // Ambient radial glow top-right
  const glow = ctx.createRadialGradient(width - 40 * scale, 40 * scale, 0, width - 40 * scale, 40 * scale, 220 * scale)
  glow.addColorStop(0, 'rgba(16, 185, 129, 0.4)')
  glow.addColorStop(1, 'rgba(16, 185, 129, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  ctx.direction = 'rtl'
  ctx.textAlign = 'right'

  // Top Header Badge
  ctx.fillStyle = isDark ? '#A7F3D0' : '#047857'
  ctx.font = `bold ${12 * scale}px IRANYekanXFaNum, IRANYekanX, sans-serif`
  ctx.fillText(`بیوپاد هلت • برنامه رژیم غذایی ${dayName}`, width - 24 * scale, 40 * scale)

  ctx.fillStyle = isDark ? '#6EE7B7' : '#065F46'
  ctx.font = `${10 * scale}px IRANYekanXFaNum, IRANYekanX, sans-serif`
  ctx.fillText(dateFormatted, width - 24 * scale, 58 * scale)

  // Target Calorie Banner
  ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(0, 0, 0, 0.04)'
  ctx.fillRect(24 * scale, 76 * scale, width - 48 * scale, 120 * scale)

  ctx.fillStyle = isDark ? '#FFFFFF' : '#064E3B'
  ctx.font = `900 ${36 * scale}px IRANYekanXFaNum, IRANYekanX, sans-serif`
  ctx.fillText(toPersianDigits(targetKcal), width - 40 * scale, 128 * scale)

  ctx.fillStyle = isDark ? '#A7F3D0' : '#047857'
  ctx.font = `bold ${13 * scale}px IRANYekanXFaNum, IRANYekanX, sans-serif`
  ctx.fillText('سقف کالری هدف روزانه (kcal)', width - 40 * scale, 156 * scale)

  ctx.fillStyle = isDark ? '#9CA3AF' : '#4B5563'
  ctx.font = `${10.5 * scale}px IRANYekanXFaNum, IRANYekanX, sans-serif`
  ctx.fillText(
    isRest ? 'روز استراحت و ریکاوری با کالری بهینه‌شده' : 'روز تمرین و بارگیری انرژی گلیکوژن',
    width - 40 * scale,
    180 * scale
  )

  // 3 Macros boxes
  const boxW = (width - 48 * scale - 16 * scale) / 3
  const boxY = 208 * scale
  const boxH = 80 * scale

  const drawMacroBox = (x, label, grams, pct, color) => {
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)'
    ctx.fillRect(x, boxY, boxW, boxH)

    ctx.fillStyle = color
    ctx.font = `900 ${17 * scale}px IRANYekanXFaNum, IRANYekanX, sans-serif`
    ctx.fillText(`${toPersianDigits(grams)}g`, x + boxW - 12 * scale, boxY + 32 * scale)

    ctx.fillStyle = isDark ? '#E5E7EB' : '#1F2937'
    ctx.font = `bold ${10 * scale}px IRANYekanXFaNum, IRANYekanX, sans-serif`
    ctx.fillText(label, x + boxW - 12 * scale, boxY + 52 * scale)

    ctx.fillStyle = isDark ? '#9CA3AF' : '#6B7280'
    ctx.font = `${9 * scale}px IRANYekanXFaNum, IRANYekanX, sans-serif`
    ctx.fillText(`${toPersianDigits(pct)}٪ انرژی`, x + boxW - 12 * scale, boxY + 68 * scale)
  }

  drawMacroBox(width - 24 * scale - boxW, 'پروتئین', protein, pPct, '#10B981')
  drawMacroBox(width - 24 * scale - boxW * 2 - 8 * scale, 'کربوهیدرات', carbs, cPct, '#F59E0B')
  drawMacroBox(24 * scale, 'چربی سالم', fat, fPct, '#3B82F6')

  // Detailed Meals List Container
  let mealY = 302 * scale
  ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)'
  ctx.fillRect(24 * scale, mealY, width - 48 * scale, 290 * scale)

  ctx.fillStyle = isDark ? '#FFFFFF' : '#111827'
  ctx.font = `900 ${12.5 * scale}px IRANYekanXFaNum, IRANYekanX, sans-serif`
  ctx.fillText(`وعده‌های غذایی امروز (${toPersianDigits(totalMealsCount)} آیتم)`, width - 38 * scale, mealY + 28 * scale)

  let itemY = mealY + 52 * scale
  for (const slot of mealSlots) {
    ctx.fillStyle = isDark ? '#6EE7B7' : '#047857'
    ctx.font = `bold ${11 * scale}px IRANYekanXFaNum, IRANYekanX, sans-serif`
    ctx.fillText(`${slot.label}:`, width - 38 * scale, itemY)

    const foodNames = slot.items.length
      ? slot.items.map(it => `${it.name} (${toPersianDigits(it.kcal)}c)`).join('، ')
      : 'برنامه اختصاصی ثبت نشده'

    ctx.fillStyle = isDark ? '#D1D5DB' : '#374151'
    ctx.font = `${10 * scale}px IRANYekanXFaNum, IRANYekanX, sans-serif`

    // truncate string if exceeds width
    const maxTextW = width - 110 * scale
    let renderedText = foodNames
    if (ctx.measureText(renderedText).width > maxTextW) {
      while (ctx.measureText(renderedText + '...').width > maxTextW && renderedText.length > 0) {
        renderedText = renderedText.slice(0, -1)
      }
      renderedText += '...'
    }

    ctx.fillText(renderedText, width - 96 * scale, itemY)
    itemY += 58 * scale
  }

  // Footer branding
  ctx.fillStyle = isDark ? '#6EE7B7' : '#047857'
  ctx.font = `bold ${10 * scale}px IRANYekanXFaNum, IRANYekanX, sans-serif`
  ctx.fillText(`طراحی هوشمند • ${author || 'مربی'}`, width - 24 * scale, 626 * scale)

  ctx.restore()
}