import { toFaNum } from '../../calorie-data.js'

export function drawShareSummaryDetails(ctx, { width, scale, isDark, heroX, heroW, heroY, heroH, protein, carbs, fat, proteinPct, carbsPct, fatPct, remaining, itemCount }) {
  // Specialized Macro Ratio Spectrum
  const macroY = heroY + heroH + 14 * scale
  const macroH = 140 * scale
  ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.35)' : 'rgba(237, 250, 242, 0.7)'
  ctx.beginPath()
  ctx.roundRect ? ctx.roundRect(heroX, macroY, heroW, macroH, 18 * scale) : ctx.rect(heroX, macroY, heroW, macroH)
  ctx.fill()
  ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(16, 185, 129, 0.25)'
  ctx.stroke()

  ctx.fillStyle = isDark ? '#D1FAE5' : '#064E3B'
  ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
  ctx.fillText('منشور توازن درشت‌مغذی‌ها (Macro Triad)', width - 40 * scale, macroY + 22 * scale)

  const barY = macroY + 36 * scale
  const barW = heroW - 32 * scale
  const barX = heroX + 16 * scale

  const drawMacroRow = (y, name, grams, macroPercent, color, desc) => {
    ctx.direction = 'rtl'
    ctx.textAlign = 'right'
    ctx.fillStyle = isDark ? '#D1FAE5' : '#064E3B'
    ctx.font = `bold ${10 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(name, width - barX - 10 * scale, y + 10 * scale)

    ctx.direction = 'ltr'
    ctx.textAlign = 'right'
    ctx.fillStyle = isDark ? '#6EE7B7' : '#059669'
    ctx.font = `500 ${8.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(`${toFaNum(grams)}g (${toFaNum(macroPercent)}٪)`, barX + 80 * scale, y + 10 * scale)

    const trackY = y + 14 * scale
    const trackH = 6 * scale
    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0'
    ctx.beginPath()
    ctx.roundRect ? ctx.roundRect(barX, trackY, barW, trackH, 3 * scale) : ctx.rect(barX, trackY, barW, trackH)
    ctx.fill()

    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect ? ctx.roundRect(barX, trackY, (barW * Math.min(100, macroPercent)) / 100, trackH, 3 * scale) : ctx.rect(barX, trackY, (barW * Math.min(100, macroPercent)) / 100, trackH)
    ctx.fill()
  }

  drawMacroRow(barY, 'پروتئین (Protein)', protein, proteinPct, '#0284C7', 'تأمین اسیدآمینه')
  drawMacroRow(barY + 28 * scale, 'کربوهیدرات (Carbs)', carbs, carbsPct, '#F59E0B', 'گلیکوژن عضلانی')
  drawMacroRow(barY + 56 * scale, 'چربی سالم (Fat)', fat, fatPct, '#8B5CF6', 'توازن هورمونی')

  // 3 Biometric Tiles
  const tilesY = macroY + macroH + 14 * scale
  const tileW = (heroW - 16 * scale) / 3
  const tileH = 68 * scale

  const drawTile = (x, label, val, sublabel, accentColor) => {
    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
    ctx.beginPath()
    ctx.roundRect ? ctx.roundRect(x, tilesY, tileW, tileH, 16 * scale) : ctx.rect(x, tilesY, tileW, tileH)
    ctx.fill()
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(16, 185, 129, 0.2)'
    ctx.lineWidth = 1 * scale
    ctx.stroke()

    ctx.direction = 'rtl'
    ctx.textAlign = 'center'
    ctx.fillStyle = isDark ? '#A7F3D0' : '#047857'
    ctx.font = `bold ${9.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(label, x + tileW / 2, tilesY + 20 * scale)

    ctx.fillStyle = accentColor
    ctx.font = `900 ${14 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(val, x + tileW / 2, tilesY + 42 * scale)

    ctx.fillStyle = isDark ? '#94A3B8' : '#64748B'
    ctx.font = `500 ${8.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(sublabel, x + tileW / 2, tilesY + 58 * scale)
  }

  drawTile(heroX, 'وعده‌ها', `${toFaNum(itemCount)} وعده`, 'ثبت دقیق', isDark ? '#34D399' : '#059669')
  drawTile(heroX + tileW + 8 * scale, 'پروتئین خالص', `${toFaNum(protein)}g`, `${toFaNum(proteinPct)}٪ انرژی`, isDark ? '#38BDF8' : '#0284C7')
  drawTile(heroX + 2 * (tileW + 8 * scale), 'باقی‌مانده', `${toFaNum(remaining)}`, 'kcal تا سقف', isDark ? '#FBBF24' : '#D97706')
}