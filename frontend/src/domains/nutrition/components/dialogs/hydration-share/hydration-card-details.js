import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function drawHydrationCardDetails(ctx, { width, scale, isDark, heroX, heroY, heroW, heroH, clampedPct, intraTotal, electrolytesCount, remaining }) {
  // Fluid Dynamic Wave Reservoir Container
  const resY = heroY + heroH + 14 * scale
  const resH = 140 * scale
  ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.25)' : 'rgba(240, 249, 255, 0.85)'
  ctx.beginPath()
  ctx.roundRect ? ctx.roundRect(heroX, resY, heroW, resH, 18 * scale) : ctx.rect(heroX, resY, heroW, resH)
  ctx.fill()
  ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(2, 132, 199, 0.15)'
  ctx.stroke()

  // Header inside reservoir
  ctx.fillStyle = isDark ? '#E0F2FE' : '#0369A1'
  ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
  ctx.fillText('مخزن دینامیک توازن سیالات و الکترولیت', width - 40 * scale, resY + 22 * scale)

  // Draw the wave fluid reservoir
  const tankX = heroX + 16 * scale
  const tankY = resY + 36 * scale
  const tankW = heroW - 32 * scale
  const tankH = 80 * scale

  // Reservoir background chamber
  ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.03)' : '#E2E8F0'
  ctx.beginPath()
  ctx.roundRect ? ctx.roundRect(tankX, tankY, tankW, tankH, 12 * scale) : ctx.rect(tankX, tankY, tankW, tankH)
  ctx.fill()

  // Fluid height based on pct
  const fluidH = (tankH * clampedPct) / 100
  const fluidTop = tankY + tankH - fluidH

  ctx.save()
  ctx.beginPath()
  ctx.roundRect ? ctx.roundRect(tankX, tankY, tankW, tankH, 12 * scale) : ctx.rect(tankX, tankY, tankW, tankH)
  ctx.clip()

  // Fluid gradient
  const fluidGrad = ctx.createLinearGradient(tankX, fluidTop, tankX, tankY + tankH)
  fluidGrad.addColorStop(0, '#38BDF8')
  fluidGrad.addColorStop(0.5, '#0284C7')
  fluidGrad.addColorStop(1, '#0369A1')
  ctx.fillStyle = fluidGrad

  // Draw wavy fluid top
  ctx.beginPath()
  ctx.moveTo(tankX, tankY + tankH)
  ctx.lineTo(tankX, fluidTop + 4 * scale)
  ctx.bezierCurveTo(
    tankX + tankW * 0.25, fluidTop - 4 * scale,
    tankX + tankW * 0.75, fluidTop + 8 * scale,
    tankX + tankW, fluidTop + 2 * scale
  )
  ctx.lineTo(tankX + tankW, tankY + tankH)
  ctx.closePath()
  ctx.fill()

  // Osmotic Bubbles
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
  ctx.beginPath()
  ctx.arc(tankX + 40 * scale, fluidTop + fluidH * 0.5, 4 * scale, 0, Math.PI * 2)
  ctx.arc(tankX + 110 * scale, fluidTop + fluidH * 0.3, 3 * scale, 0, Math.PI * 2)
  ctx.arc(tankX + 180 * scale, fluidTop + fluidH * 0.6, 5 * scale, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()

  // Percentage label inside tank
  ctx.direction = 'rtl'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#FFFFFF'
  ctx.font = `900 ${16 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
  ctx.fillText(`${toPersianDigits(clampedPct)}٪ پرشدگی مخزن سلولی`, tankX + tankW / 2, tankY + tankH / 2 + 5 * scale)

  // 3 Biometric Tiles
  const tilesY = resY + resH + 14 * scale
  const tileW = (heroW - 16 * scale) / 3
  const tileH = 68 * scale

  const drawTile = (x, label, val, sublabel, accentColor) => {
    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
    ctx.beginPath()
    ctx.roundRect ? ctx.roundRect(x, tilesY, tileW, tileH, 16 * scale) : ctx.rect(x, tilesY, tileW, tileH)
    ctx.fill()
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(2, 132, 199, 0.18)'
    ctx.lineWidth = 1 * scale
    ctx.stroke()

    ctx.direction = 'rtl'
    ctx.textAlign = 'center'
    ctx.fillStyle = isDark ? '#7DD3FC' : '#0284C7'
    ctx.font = `bold ${9.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(label, x + tileW / 2, tilesY + 20 * scale)

    ctx.fillStyle = accentColor
    ctx.font = `900 ${15 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(val, x + tileW / 2, tilesY + 42 * scale)

    ctx.fillStyle = isDark ? '#94A3B8' : '#64748B'
    ctx.font = `500 ${8.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(sublabel, x + tileW / 2, tilesY + 58 * scale)
  }

  drawTile(heroX, 'آب حین تمرین', `${toPersianDigits(intraTotal)} ml`, 'Intra-workout', isDark ? '#38BDF8' : '#0284C7')
  drawTile(heroX + tileW + 8 * scale, 'مکمل الکترولیت', `${toPersianDigits(electrolytesCount)} نوبت`, 'Na+ / K+ Balance', isDark ? '#F59E0B' : '#D97706')
  drawTile(heroX + 2 * (tileW + 8 * scale), 'مانده تا تارگت', `${toPersianDigits(remaining)} ml`, 'Remaining', isDark ? '#34D399' : '#059669')
}