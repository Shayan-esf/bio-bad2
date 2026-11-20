import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function drawCaffeineCardDetails(ctx, { width, scale, isDark, heroX, heroW, heroY, heroH, cutoffTimeStr, totalMg, targetMg, adenosineOccupancy }) {
  // Pharmacokinetic Wave Curve Box
  const curveY = heroY + heroH + 14 * scale
  const curveH = 130 * scale
  ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.25)' : 'rgba(250, 245, 240, 0.85)'
  ctx.beginPath()
  ctx.roundRect ? ctx.roundRect(heroX, curveY, heroW, curveH, 18 * scale) : ctx.rect(heroX, curveY, heroW, curveH)
  ctx.fill()
  ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(167, 116, 80, 0.15)'
  ctx.stroke()

  // Wave title
  ctx.fillStyle = isDark ? '#D6D3D1' : '#78350F'
  ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
  ctx.fillText('منحنی تجزیه فارماکوکینتیک و آستانه خواب', width - 40 * scale, curveY + 22 * scale)

  // Draw pharmacokinetic exponential curve inside box
  const chartX = heroX + 16 * scale
  const chartY = curveY + 36 * scale
  const chartW = heroW - 32 * scale
  const chartH = 70 * scale

  // Threshold line at 50mg
  const thresholdY = chartY + chartH * 0.65
  ctx.strokeStyle = isDark ? 'rgba(16, 185, 129, 0.45)' : 'rgba(5, 150, 105, 0.45)'
  ctx.lineWidth = 1.5 * scale
  ctx.setLineDash([4 * scale, 4 * scale])
  ctx.beginPath()
  ctx.moveTo(chartX, thresholdY)
  ctx.lineTo(chartX + chartW, thresholdY)
  ctx.stroke()
  ctx.setLineDash([])

  ctx.direction = 'ltr'
  ctx.textAlign = 'left'
  ctx.fillStyle = isDark ? '#34D399' : '#059669'
  ctx.font = `bold ${9 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
  ctx.fillText('آستانه خواب (۵۰mg)', chartX + 4 * scale, thresholdY - 4 * scale)

  // Curve path
  const gradCurve = ctx.createLinearGradient(chartX, chartY, chartX + chartW, chartY)
  gradCurve.addColorStop(0, '#C48A5D')
  gradCurve.addColorStop(0.5, '#A77450')
  gradCurve.addColorStop(1, '#10B981')

  ctx.beginPath()
  ctx.moveTo(chartX, chartY + chartH * 0.8)
  ctx.quadraticCurveTo(chartX + chartW * 0.25, chartY + 6 * scale, chartX + chartW * 0.5, chartY + chartH * 0.45)
  ctx.quadraticCurveTo(chartX + chartW * 0.75, chartY + chartH * 0.75, chartX + chartW, chartY + chartH * 0.85)
  ctx.strokeStyle = gradCurve
  ctx.lineWidth = 3 * scale
  ctx.lineCap = 'round'
  ctx.stroke()

  // Area under curve fill
  const gradArea = ctx.createLinearGradient(chartX, chartY, chartX, chartY + chartH)
  gradArea.addColorStop(0, isDark ? 'rgba(196, 138, 93, 0.3)' : 'rgba(167, 116, 80, 0.2)')
  gradArea.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.lineTo(chartX + chartW, chartY + chartH)
  ctx.lineTo(chartX, chartY + chartH)
  ctx.closePath()
  ctx.fillStyle = gradArea
  ctx.fill()

  // Time ticks on curve
  ctx.direction = 'rtl'
  ctx.textAlign = 'center'
  ctx.fillStyle = isDark ? '#A8998C' : '#8C5835'
  ctx.font = `bold ${9.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
  ctx.fillText('۰۸:۰۰', chartX + 16 * scale, chartY + chartH + 14 * scale)
  ctx.fillText(`قطع: ${cutoffTimeStr}`, chartX + chartW * 0.5, chartY + chartH + 14 * scale)
  ctx.fillText('۲۳:۰۰ خواب', chartX + chartW - 20 * scale, chartY + chartH + 14 * scale)

  // 3 Biometric Tiles Row
  const tilesY = curveY + curveH + 14 * scale
  const tileW = (heroW - 16 * scale) / 3
  const tileH = 68 * scale

  const drawTile = (x, label, val, sublabel, accentColor) => {
    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
    ctx.beginPath()
    ctx.roundRect ? ctx.roundRect(x, tilesY, tileW, tileH, 16 * scale) : ctx.rect(x, tilesY, tileW, tileH)
    ctx.fill()
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(167, 116, 80, 0.18)'
    ctx.lineWidth = 1 * scale
    ctx.stroke()

    ctx.direction = 'rtl'
    ctx.textAlign = 'center'
    ctx.fillStyle = isDark ? '#A8998C' : '#8C5835'
    ctx.font = `bold ${9.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(label, x + tileW / 2, tilesY + 20 * scale)

    ctx.fillStyle = accentColor
    ctx.font = `900 ${15 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(val, x + tileW / 2, tilesY + 42 * scale)

    ctx.fillStyle = isDark ? '#78716C' : '#A8A29E'
    ctx.font = `500 ${8.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(sublabel, x + tileW / 2, tilesY + 58 * scale)
  }

  drawTile(heroX, 'ساعت قطع مصرف', cutoffTimeStr, 'Cutoff Marker', isDark ? '#F59E0B' : '#B45309')
  drawTile(heroX + tileW + 8 * scale, 'کل دریافتی روز', `${toPersianDigits(totalMg)} mg`, `از سقف ${toPersianDigits(targetMg)}`, isDark ? '#FCD34D' : '#8C5835')
  drawTile(heroX + 2 * (tileW + 8 * scale), 'اشغال آدنوزین', `${toPersianDigits(adenosineOccupancy)}٪`, 'گیرنده هوشیاری', isDark ? '#34D399' : '#059669')
}