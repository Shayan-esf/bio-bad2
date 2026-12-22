/* Canvas body-map and heatmap chart renderers extracted from share-card-canvas.js. */
import { INERT, MUSCLES } from '@domains/exercises/lib/muscles.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

function text(ctx, layout, str, x, y, { size, weight = 500, color, align, font = FONT } = {}) {
  const { m, card } = layout
  ctx.direction = card.isFa ? 'rtl' : 'ltr'
  ctx.textAlign = align || (card.isFa ? 'right' : 'left')
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = color || layout.theme.ink
  ctx.font = `${weight} ${Math.round(size * m)}px ${font}`
  ctx.fillText(str, x, y)
}

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))
const FONT = 'IRANYekanXFaNum, IRANYekanX, sans-serif'
function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.arcTo(x + w, y, x + w, y + h, rad)
  ctx.arcTo(x + w, y + h, x, y + h, rad)
  ctx.arcTo(x, y + h, x, y, rad)
  ctx.arcTo(x, y, x + w, y, rad)
  ctx.closePath()
}

export function drawBodyView(ctx, view, levels, box, palette, silhouetteColor) {
  if (!view || typeof Path2D === 'undefined') return
  const parts = String(view.vb || '0 0 724 1448').split(/\s+/).map(Number)
  const [vx, vy, vw, vh] = parts.length === 4 ? parts : [0, 0, 724, 1448]
  const scale = Math.min(box.w / vw, box.h / vh)
  const drawW = vw * scale
  const drawH = vh * scale
  const ox = box.x + (box.w - drawW) / 2 - vx * scale
  const oy = box.y + (box.h - drawH) / 2 - vy * scale

  ctx.save()
  ctx.translate(ox, oy)
  ctx.scale(scale, scale)

  ctx.fillStyle = silhouetteColor
  for (const slug of INERT) {
    for (const d of (view.p[slug] || [])) {
      ctx.fill(new Path2D(d))
    }
  }

  for (const slug of MUSCLES) {
    const lv = clamp(Number(levels?.[slug]) || 0, 0, 4)
    ctx.fillStyle = palette[lv]
    for (const d of (view.p[slug] || [])) {
      ctx.fill(new Path2D(d))
    }
  }

  ctx.restore()
}

export function drawBodyMapChart(ctx, b, layout, bodyPaths) {
  const { card, format, theme: t, m } = layout
  const chart = card.chart
  const rtl = card.isFa
  const isDark = t.mode === 'dark'
  const isStory = format.id === 'story'

  // Outer card panel
  roundRect(ctx, b.x, b.y, b.w, b.h, 24 * m)
  ctx.fillStyle = t.surface
  ctx.fill()
  ctx.strokeStyle = t.grid
  ctx.lineWidth = 1.5 * m
  ctx.stroke()

  const padX = 24 * m
  const topPad = chart.caption ? 48 * m : 22 * m
  if (chart.caption) {
    text(ctx, layout, chart.caption, rtl ? b.x + b.w - padX : b.x + padX, b.y + 30 * m, {
      size: 19,
      weight: 800,
      color: t.muted,
      align: rtl ? 'right' : 'left',
    })
  }

  const showStoryBreakdown = isStory && Array.isArray(chart.topMuscles) && chart.topMuscles.length > 0 && b.h >= 620 * m
  const breakdownRows = showStoryBreakdown ? chart.topMuscles.slice(0, 4) : []
  const breakdownH = showStoryBreakdown ? (breakdownRows.length * 56 * m + (breakdownRows.length - 1) * 10 * m + 42 * m) : 0

  const innerTop = b.y + topPad
  const legendH = 34 * m
  const mapBottom = b.y + b.h - breakdownH - legendH - 12 * m
  const mapH = Math.max(120 * m, mapBottom - innerTop)
  const mapZoneW = b.w - padX * 2

  // Soft radial glow behind the anatomical silhouettes
  ctx.save()
  const gx = b.x + b.w / 2
  const gy = innerTop + mapH / 2
  const rg = ctx.createRadialGradient(gx, gy, 10 * m, gx, gy, Math.max(mapZoneW, mapH) * 0.45)
  rg.addColorStop(0, t.glow)
  rg.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = rg
  ctx.fillRect(b.x + padX, innerTop, mapZoneW, mapH)
  ctx.restore()

  // Color palette for 5 heat levels (0..4)
  const silhouette = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.11)'
  const l0 = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)'
  const palette = chart.mode === 'fatigue'
    ? [t.success, '#86EFAC', t.warn, '#FB923C', t.danger]
    : [
      l0,
      isDark ? 'rgba(56,189,248,0.32)' : 'rgba(2,132,199,0.24)',
      isDark ? 'rgba(56,189,248,0.58)' : 'rgba(2,132,199,0.5)',
      t.accent2,
      t.accent,
    ]

  const g = bodyPaths && (bodyPaths[chart.body] || bodyPaths.male)
  const viewH = mapH - 26 * m
  const halfGap = 28 * m
  const singleW = Math.min((mapZoneW - halfGap) / 2, viewH * 0.62)
  const pairW = singleW * 2 + halfGap
  const pairX = b.x + (b.w - pairW) / 2

  if (g) {
    drawBodyView(ctx, g.front, chart.levels, { x: pairX, y: innerTop, w: singleW, h: viewH }, palette, silhouette)
    drawBodyView(ctx, g.back, chart.levels, { x: pairX + singleW + halfGap, y: innerTop, w: singleW, h: viewH }, palette, silhouette)
    text(ctx, layout, rtl ? 'نمای جلو' : 'Front', pairX + singleW / 2, innerTop + viewH + 18 * m, {
      size: 14, weight: 700, color: t.faint, align: 'center',
    })
    text(ctx, layout, rtl ? 'نمای پشت' : 'Back', pairX + singleW + halfGap + singleW / 2, innerTop + viewH + 18 * m, {
      size: 14, weight: 700, color: t.faint, align: 'center',
    })
  }

  // Intensity legend right below the silhouettes
  const legY = mapBottom + 16 * m
  const swatchW = 18 * m
  const swatchH = 8 * m
  const swatchGap = 5 * m
  const totalSwatchesW = palette.length * swatchW + (palette.length - 1) * swatchGap
  const centerX = b.x + b.w / 2
  const startSX = centerX - totalSwatchesW / 2

  palette.forEach((col, i) => {
    const sx = startSX + i * (swatchW + swatchGap)
    roundRect(ctx, sx, legY - swatchH / 2, swatchW, swatchH, 4 * m)
    ctx.fillStyle = col
    ctx.fill()
  })

  const lowLabel = chart.mode === 'fatigue' ? (rtl ? 'آماده' : 'Ready') : (rtl ? 'کم' : 'Less')
  const highLabel = chart.mode === 'fatigue' ? (rtl ? 'خسته' : 'Fatigued') : (rtl ? 'زیاد' : 'More')
  text(ctx, layout, lowLabel, startSX - 10 * m, legY + 5 * m, { size: 13, weight: 700, color: t.faint, align: 'right' })
  text(ctx, layout, highLabel, startSX + totalSwatchesW + 10 * m, legY + 5 * m, { size: 13, weight: 700, color: t.faint, align: 'left' })

  // Story-mode complementary breakdown of top worked muscles
  if (showStoryBreakdown) {
    const secTop = legY + 26 * m
    ctx.strokeStyle = t.grid
    ctx.lineWidth = 1.2 * m
    ctx.beginPath()
    ctx.moveTo(b.x + padX, secTop - 8 * m)
    ctx.lineTo(b.x + b.w - padX, secTop - 8 * m)
    ctx.stroke()

    text(ctx, layout, rtl ? 'بیشترین درگیری عضلانی' : 'Top muscles worked', rtl ? b.x + b.w - padX : b.x + padX, secTop + 14 * m, {
      size: 16, weight: 800, color: t.muted, align: rtl ? 'right' : 'left',
    })

    const listTop = secTop + 30 * m
    const rowGap = 10 * m
    const rowH = 54 * m
    const barsX = b.x + padX
    const barsW = b.w - padX * 2

    breakdownRows.forEach((item, idx) => {
      const ry = listTop + idx * (rowH + rowGap)
      roundRect(ctx, barsX, ry, barsW, rowH, 14 * m)
      ctx.fillStyle = t.surfaceAlt
      ctx.fill()

      const textY = ry + 22 * m
      const setsStr = rtl
        ? `${toPersianDigits(String(item.sets))} ${chart.unit || 'ست'}`
        : `${item.sets} ${chart.unit || 'sets'}`

      text(ctx, layout, item.label, rtl ? barsX + barsW - 16 * m : barsX + 16 * m, textY, {
        size: 16, weight: 800, color: t.ink, align: rtl ? 'right' : 'left',
      })
      text(ctx, layout, setsStr, rtl ? barsX + 16 * m : barsX + barsW - 16 * m, textY, {
        size: 15, weight: 800, color: idx === 0 ? t.accent : t.muted, align: rtl ? 'left' : 'right',
      })

      const barPad = 16 * m
      const trackW = barsW - barPad * 2
      const trackY = ry + rowH - 14 * m
      const trackH = 6 * m
      roundRect(ctx, barsX + barPad, trackY, trackW, trackH, 3 * m)
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)'
      ctx.fill()

      const fillW = Math.max(8 * m, (trackW * clamp(item.pct, 0, 100)) / 100)
      const fillX = rtl ? barsX + barPad + trackW - fillW : barsX + barPad
      roundRect(ctx, fillX, trackY, fillW, trackH, 3 * m)
      ctx.fillStyle = idx === 0 ? t.accent : idx === 1 ? t.accent2 : (t.chart[idx % t.chart.length] || t.accent)
      ctx.fill()
    })
  }
}

export function drawHeatmapChart(ctx, b, layout) {
  const { card, format, theme: t, m } = layout
  const chart = card.chart
  const rtl = card.isFa
  const isDark = t.mode === 'dark'
  const isStory = format.id === 'story'
  const isCalendar = chart.calendar
  const showLegend = isStory || isCalendar
  const cols = chart.cols || 16
  const rows = chart.rows || 7
  const cells = chart.cells || []
  const summary = isStory && Array.isArray(chart.summary) && chart.summary.length > 0 ? chart.summary : []

  roundRect(ctx, b.x, b.y, b.w, b.h, 24 * m)
  ctx.fillStyle = t.surface
  ctx.fill()
  ctx.strokeStyle = t.grid
  ctx.lineWidth = 1.5 * m
  ctx.stroke()

  const padX = 28 * m
  const headerH = isCalendar ? 61 * m : showLegend ? 44 * m : 18 * m
  const summaryH = summary.length ? 96 * m : 0
  const legendH = showLegend ? 34 * m : 16 * m

  if (showLegend) {
    text(ctx, layout, chart.caption || (rtl ? 'نقشه فعالیت ۱۶ هفتهٔ اخیر' : 'Last 16 weeks activity'), rtl ? b.x + b.w - padX : b.x + padX, b.y + 30 * m, {
      size: 17, weight: 800, color: t.muted, align: rtl ? 'right' : 'left',
    })
  }

  const gridTop = b.y + headerH
  const gridZoneH = Math.max(110 * m, b.h - headerH - summaryH - legendH - 16 * m)
  const gridW = b.w - padX * 2
  const gap = isCalendar ? gridW / (cols * 5) : Math.max(6 * m, Math.min(11 * m, gridW / (cols * 5)))
  const cellSize = Math.min((gridW - gap * (cols - 1)) / cols, (gridZoneH - gap * (rows - 1)) / rows)
  const totalW = cols * cellSize + (cols - 1) * gap
  const totalH = rows * cellSize + (rows - 1) * gap
  const startX = b.x + (b.w - totalW) / 2
  const startY = gridTop + (gridZoneH - totalH) / 2
  const radius = isCalendar ? cellSize * 0.23 : Math.max(4 * m, cellSize * 0.24)

  for (const { week, label } of chart.monthLabels) {
    const column = rtl ? cols - 1 - week : week
    const center = startX + column * (cellSize + gap) + cellSize / 2
    const x = clamp(center, b.x + padX, b.x + b.w - padX)
    text(ctx, layout, label, x, gridTop - 5 * m, { size: 12, weight: 700, color: t.muted, align: 'center' })
  }

  const emptyFill = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)'
  const fills = [
    emptyFill,
    isCalendar ? `${t.accent}44` : isDark ? 'rgba(56,189,248,0.32)' : 'rgba(2,132,199,0.25)',
    isCalendar ? `${t.accent}88` : isDark ? 'rgba(56,189,248,0.58)' : 'rgba(2,132,199,0.52)',
    t.accent2,
    t.accent,
  ]

  const frozenFill = isDark ? '#38BDF8' : '#0369A1'
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      const idx = c * rows + r
      const lvl = cells[idx]
      if (lvl === null) continue
      const column = isCalendar && rtl ? cols - 1 - c : c
      const cx = startX + column * (cellSize + gap)
      const cy = startY + r * (cellSize + gap)
      roundRect(ctx, cx, cy, cellSize, cellSize, radius)
      ctx.fillStyle = lvl === 5 ? frozenFill : fills[lvl || 0]
      ctx.fill()
    }
  }

  if (showLegend) {
    const legY = isCalendar ? b.y + b.h - 18 * m : startY + totalH + 24 * m
    const sw = 14 * m
    const sg = 5 * m
    const totSw = fills.length * sw + (fills.length - 1) * sg
    const sx0 = b.x + (b.w - totSw) / 2
    fills.forEach((col, i) => {
      roundRect(ctx, sx0 + i * (sw + sg), legY - sw / 2, sw, sw, 4 * m)
      ctx.fillStyle = col
      ctx.fill()
    })
    text(ctx, layout, rtl ? 'کم' : 'Less', sx0 - 10 * m, legY + 5 * m, { size: 13, weight: 700, color: t.faint, align: 'right' })
    text(ctx, layout, rtl ? 'زیاد' : 'More', sx0 + totSw + 10 * m, legY + 5 * m, { size: 13, weight: 700, color: t.faint, align: 'left' })
  }

  if (isCalendar && cells.includes(5)) {
    const sw = 14 * m
    const y = b.y + b.h - 18 * m
    const x = rtl ? b.x + b.w - padX - sw : b.x + padX
    roundRect(ctx, x, y - sw / 2, sw, sw, 4 * m)
    ctx.fillStyle = frozenFill
    ctx.fill()
    text(ctx, layout, rtl ? 'فریز پیوستگی' : 'Streak freeze', rtl ? x - 5 * m : x + sw + 5 * m, y + 5 * m, {
      size: 13, weight: 700, color: t.muted,
    })
  }

  if (summary.length) {
    const sumY = b.y + b.h - summaryH + 6 * m
    const sumGap = 12 * m
    const sumW = (b.w - padX * 2 - sumGap * (summary.length - 1)) / summary.length
    const boxH = 74 * m
    summary.forEach((item, idx) => {
      const bx = b.x + padX + idx * (sumW + sumGap)
      roundRect(ctx, bx, sumY, sumW, boxH, 14 * m)
      ctx.fillStyle = t.surfaceAlt
      ctx.fill()
      text(ctx, layout, item.label, bx + sumW / 2, sumY + 26 * m, { size: 13, weight: 700, color: t.faint, align: 'center' })
      text(ctx, layout, item.value, bx + sumW / 2, sumY + 54 * m, { size: 20, weight: 900, color: t.ink, align: 'center' })
    })
  }
}

