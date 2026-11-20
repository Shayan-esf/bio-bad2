import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function drawNutritionCardDetails(ctx, { width, scale, isDark, heroX, heroW, heroY, heroH, pct, creatineTotal, targetCreatine, vitaminsCount, isMpsTriggered }) {
  // Specialized MPS & Leucine Chamber
  const mpsY = heroY + heroH + 14 * scale
  const mpsH = 140 * scale
  ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.35)' : 'rgba(254, 243, 199, 0.65)'
  ctx.beginPath()
  ctx.roundRect ? ctx.roundRect(heroX, mpsY, heroW, mpsH, 18 * scale) : ctx.rect(heroX, mpsY, heroW, mpsH)
  ctx.fill()
  ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(245, 158, 11, 0.25)'
  ctx.stroke()

  ctx.fillStyle = isDark ? '#FEF3C7' : '#92400E'
  ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
  ctx.fillText('شاخص‌های آنابولیک و بازسازی بافت عضلانی', width - 40 * scale, mpsY + 22 * scale)

  // 3 Progress indicators
  const barY = mpsY + 36 * scale
  const barW = heroW - 32 * scale
  const barX = heroX + 16 * scale

  const drawTrack = (y, name, pctVal, color, desc) => {
    ctx.direction = 'rtl'
    ctx.textAlign = 'right'
    ctx.fillStyle = isDark ? '#FDE68A' : '#78350F'
    ctx.font = `bold ${10 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(name, width - barX - 10 * scale, y + 10 * scale)

    ctx.direction = 'ltr'
    ctx.textAlign = 'right'
    ctx.fillStyle = isDark ? '#D97706' : '#B45309'
    ctx.font = `500 ${8.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(desc, barX + 80 * scale, y + 10 * scale)

    const trackY = y + 14 * scale
    const trackH = 6 * scale
    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0'
    ctx.beginPath()
    ctx.roundRect ? ctx.roundRect(barX, trackY, barW, trackH, 3 * scale) : ctx.rect(barX, trackY, barW, trackH)
    ctx.fill()

    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect ? ctx.roundRect(barX, trackY, (barW * Math.min(100, pctVal)) / 100, trackH, 3 * scale) : ctx.rect(barX, trackY, (barW * Math.min(100, pctVal)) / 100, trackH)
    ctx.fill()
  }

  drawTrack(barY, 'سنتز پروتئین (MPS Trigger)', pct, '#F59E0B', `${toPersianDigits(pct)}٪ فعال‌سازی`)
  drawTrack(barY + 28 * scale, 'کراتین فسفات (Phosphocreatine)', Math.round((creatineTotal / targetCreatine) * 100), '#F97316', `${toPersianDigits(creatineTotal)}g از ${toPersianDigits(targetCreatine)}g`)
  drawTrack(barY + 56 * scale, 'حفاظ ریزمغذی‌ها (Micro-Shield)', Math.min(100, vitaminsCount * 25), '#10B981', `${toPersianDigits(vitaminsCount)} ریزمغذی فعال`)

  // 3 Biometric Tiles
  const tilesY = mpsY + mpsH + 14 * scale
  const tileW = (heroW - 16 * scale) / 3
  const tileH = 68 * scale

  const drawTile = (x, label, val, sublabel, accentColor) => {
    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
    ctx.beginPath()
    ctx.roundRect ? ctx.roundRect(x, tilesY, tileW, tileH, 16 * scale) : ctx.rect(x, tilesY, tileW, tileH)
    ctx.fill()
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(245, 158, 11, 0.2)'
    ctx.lineWidth = 1 * scale
    ctx.stroke()

    ctx.direction = 'rtl'
    ctx.textAlign = 'center'
    ctx.fillStyle = isDark ? '#FCD34D' : '#B45309'
    ctx.font = `bold ${9.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(label, x + tileW / 2, tilesY + 20 * scale)

    ctx.fillStyle = accentColor
    ctx.font = `900 ${14 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(val, x + tileW / 2, tilesY + 42 * scale)

    ctx.fillStyle = isDark ? '#A8A29E' : '#78716C'
    ctx.font = `500 ${8.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(sublabel, x + tileW / 2, tilesY + 58 * scale)
  }

  drawTile(heroX, 'کراتین روزانه', `${toPersianDigits(creatineTotal)}g`, 'اشباع سلولی', isDark ? '#FB923C' : '#EA580C')
  drawTile(heroX + tileW + 8 * scale, 'ریزمغذی‌ها', `${toPersianDigits(vitaminsCount)} قلم`, 'میکرونوترینت', isDark ? '#34D399' : '#059669')
  drawTile(heroX + 2 * (tileW + 8 * scale), 'تعادل نیتروژن', isMpsTriggered ? 'مثبت +' : 'نرمال', 'Anabolic State', isDark ? '#FDE68A' : '#D97706')
}