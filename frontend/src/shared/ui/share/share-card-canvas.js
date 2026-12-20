import { t } from '@shared/lib/i18n/i18n-core.js'
import { FORMAT_BY_ID, getShareTheme, normalizeShareCard } from './share-card-model.js'
import { loadImage } from './ugc-store.js'
import { INERT, MUSCLES } from '@domains/exercises/lib/muscles.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

let BODY_PATHS_CACHE = null
async function loadBodyPaths() {
  if (BODY_PATHS_CACHE) return BODY_PATHS_CACHE
  try {
    const mod = await import('@domains/exercises/lib/body-paths.js')
    BODY_PATHS_CACHE = mod.default
    return BODY_PATHS_CACHE
  } catch {
    return null
  }
}

const FONT = 'IRANYekanXFaNum, IRANYekanX, sans-serif'
const DESIGN_W = 1080

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  ctx.lineTo(x + radius, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

function wrapText(measure, text, fontPx, maxWidth, maxLines) {
  const words = String(text || '').split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const lines = []
  let line = ''
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (measure(candidate, fontPx) > maxWidth && line) {
      lines.push(line)
      line = word
      if (lines.length === maxLines) return lines
    } else {
      line = candidate
    }
  }
  if (line && lines.length < maxLines) lines.push(line)
  return lines
}

const approxMeasure = (text, fontPx) => String(text).length * fontPx * 0.52

/**
 * Pure vertical flow: every layer gets a block, flexible blocks (chart, photo) absorb the
 * frame's spare height or shrink first, and the footer is pinned to the bottom edge. The same
 * function drives the live preview and the export, so what you see is what downloads.
 */
export function computeShareLayout(cardInput, formatId, measure = approxMeasure) {
  const card = normalizeShareCard(cardInput)
  const format = FORMAT_BY_ID[formatId] || FORMAT_BY_ID[card.formatId] || FORMAT_BY_ID.story
  const m = format.id === 'story' ? 1 : format.id === 'post' ? 0.82 : 0.68
  const pad = format.pad
  const innerW = DESIGN_W - pad * 2
  const show = card.show

  const noteLines = show.note && card.note ? wrapText(measure, card.note, 28 * m, innerW - 56, 5) : []
  const basisLines = card.basis ? wrapText(measure, card.basis, 22 * m, innerW, 3) : []
  const quoteLines = show.quote && card.quote ? wrapText(measure, card.quote, 26 * m, innerW - 40, 3) : []
  const metricCount = show.metrics ? card.metrics.length : 0
  const metricCols = metricCount <= 3 ? Math.max(1, metricCount) : metricCount === 4 ? 2 : 3
  const metricRows = Math.ceil(metricCount / metricCols)

  const blocks = []
  const add = (type, h, flexible = false) => blocks.push({ type, h: h * m, base: h * m, flexible })

  add('header', 84)
  if (show.achievement && card.achievement) add('achievement', 110)
  add('hero', 180)
  if (show.chart && card.chart) {
    const chartH = card.chart.type === 'bodymap'
      ? (format.id === 'story' ? (card.chart.topMuscles?.length ? 860 : 680) : 420)
      : card.chart.type === 'heatmap'
        ? (card.chart.calendar ? 240 : format.id === 'story' ? 560 : 300)
        : 300
    add('chart', chartH, true)
  }
  if (show.achievement && card.achievement) {
    add('ladder', 60)
    add('progress', 48)
  }
  if (metricCount) add('metrics', metricRows * 96 + (metricRows - 1) * 14)
  if (show.awards && card.awards.length) add('awards', 164)
  if (quoteLines.length) add('quote', quoteLines.length * 32 + 26)
  if (basisLines.length && show.quote !== false) add('basis', basisLines.length * 26 + 6)
  if (noteLines.length) add('note', noteLines.length * 36 + 46)
  if (show.photo && card.photo) add('photo', 240, true)
  add('footer', 96 + (show.hashtags && card.hashtags.length ? 30 : 0))

  const available = format.height - pad * 2
  const sum = () => blocks.reduce((acc, b) => acc + b.h, 0)

  // One packing pass at a given floor for the flexible blocks: tighten the gaps first, then let
  // the chart and photo absorb what is left, never below `floor` of their designed height.
  const pack = (floor) => {
    const n = blocks.length
    let g = 24 * m
    let total = sum() + g * (n - 1)
    if (total > available && n > 1) {
      g = Math.max(16 * m, g - (total - available) / (n - 1))
      total = sum() + g * (n - 1)
    }
    const flex = blocks.filter(b => b.flexible)
    if (flex.length) {
      for (const b of flex) b.h = b.base
      const fixedSum = sum() - flex.reduce((acc, b) => acc + b.h, 0)
      const flexSum = flex.reduce((acc, b) => acc + b.base, 0)
      const factor = clamp((available - fixedSum - g * (n - 1)) / Math.max(1, flexSum), floor, 1)
      for (const b of flex) b.h = b.base * factor
      total = sum() + g * (n - 1)
    }
    return { gap: g, total }
  }

  // A short frame sheds whole layers before it squashes the chart or the athlete's photo into a
  // strip. The studio names what was shed, so nothing disappears silently.
  const droppable = ['awards', 'basis', 'quote', 'metrics', 'ladder', 'progress', 'photo', 'chart']
  const dropped = []
  let fit = pack(0.7)
  while (fit.total > available && droppable.length) {
    const type = droppable.shift()
    const i = blocks.findIndex(b => b.type === type)
    if (i < 0) continue
    blocks.splice(i, 1)
    dropped.push(type)
    fit = pack(0.7)
  }
  if (fit.total > available) fit = pack(0.42)
  const gap = fit.gap

  const gaps = Array.from({ length: Math.max(0, blocks.length - 1) }, () => gap)
  let extra = available - (sum() + gaps.reduce((a, b) => a + b, 0))
  if (extra > 0 && format.id === 'story') {
    const chartBlock = blocks.find(b => b.type === 'chart' && !card.chart.calendar && (card.chart.type === 'bodymap' || card.chart.type === 'heatmap'))
    if (chartBlock) {
      const grow = Math.min(extra * 0.65, 220 * m)
      chartBlock.h += grow
      extra -= grow
    }
  }
  if (extra > 0 && gaps.length) {
    const cap = 40 * m
    const per = Math.min(cap, extra / gaps.length)
    for (let i = 0; i < gaps.length; i += 1) gaps[i] += per
    extra -= per * gaps.length
    gaps[gaps.length - 1] += Math.max(0, extra)
  }

  let y = pad
  blocks.forEach((b, i) => {
    b.y = y
    b.x = pad
    b.w = innerW
    y += b.h + (gaps[i] || 0)
  })

  return {
    card,
    format,
    theme: getShareTheme(card.themeId),
    width: format.width,
    height: format.height,
    pad,
    innerW,
    m,
    blocks,
    dropped,
    noteLines,
    basisLines,
    quoteLines,
    metricCols,
    metricRows,
  }
}

function drawBackground(ctx, layout) {
  const { width: w, height: h, theme: t } = layout
  const bg = ctx.createLinearGradient(0, 0, w * 0.4, h)
  bg.addColorStop(0, t.bg[0])
  bg.addColorStop(0.55, t.bg[1])
  bg.addColorStop(1, t.bg[2])
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  const aurora = (cx, cy, r, color) => {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }
  aurora(w * 0.86, h * 0.08, w * 0.7, t.glow)
  aurora(w * 0.1, h * 0.92, w * 0.65, t.glow2)
  aurora(w * 0.5, h * 0.45, w * 0.5, t.glow2)

  // Deterministic grain: the same seed every render, so the preview never flickers.
  let seed = 42
  const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }
  ctx.fillStyle = t.mode === 'dark' ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.025)'
  for (let i = 0; i < 520; i += 1) {
    ctx.fillRect(rand() * w, rand() * h, 1.6, 1.6)
  }

  ctx.strokeStyle = t.grid
  ctx.lineWidth = 1
  for (let gy = 0; gy < h; gy += 96) {
    ctx.beginPath()
    ctx.moveTo(0, gy)
    ctx.lineTo(w, gy)
    ctx.stroke()
  }
}

function text(ctx, layout, str, x, y, { size, weight = 500, color, align, font = FONT } = {}) {
  const { m, card } = layout
  ctx.direction = card.isFa ? 'rtl' : 'ltr'
  ctx.textAlign = align || (card.isFa ? 'right' : 'left')
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = color || layout.theme.ink
  ctx.font = `${weight} ${Math.round(size * m)}px ${font}`
  ctx.fillText(str, x, y)
}

/**
 * Draws the official BioPad vector mark into a 2D canvas context.
 * Matches BioPodLogo.jsx geometry (outer arc, inner smile arc, and top dot).
 */
export function drawBioPadLogoMark(ctx, cx, cy, size, {
  outerColor = '#155DFC',
  smileColor = '#6796FE',
  dotColor = '#155DFC',
} = {}) {
  ctx.save()
  ctx.translate(cx, cy)
  const s = size / 147
  ctx.scale(s, s)
  ctx.translate(-100, -100)

  let rendered = false
  if (typeof Path2D !== 'undefined') {
    try {
      const outerPath = new Path2D('M147.93,57.59 A64,64 0 1 1 90.65,36.69')
      const smilePath = new Path2D('M133.98,101.19 A34,34 0 0 1 66.02,101.19')

      ctx.strokeStyle = outerColor
      ctx.lineWidth = 19
      ctx.lineCap = 'round'
      ctx.stroke(outerPath)

      ctx.strokeStyle = smileColor
      ctx.lineWidth = 17
      ctx.lineCap = 'round'
      ctx.stroke(smilePath)

      ctx.beginPath()
      ctx.arc(121.89, 39.86, 11, 0, Math.PI * 2)
      ctx.fillStyle = dotColor
      ctx.fill()
      rendered = true
    } catch {
      rendered = false
    }
  }

  if (!rendered) {
    const startAngle = Math.atan2(57.59 - 100, 147.93 - 100)
    const endAngle = Math.atan2(36.69 - 100, 90.65 - 100)
    ctx.strokeStyle = outerColor
    ctx.lineWidth = 19
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(100, 100, 64, startAngle, endAngle, false)
    ctx.stroke()

    const smileStart = Math.atan2(101.19 - 100, 133.98 - 100)
    const smileEnd = Math.atan2(101.19 - 100, 66.02 - 100)
    ctx.strokeStyle = smileColor
    ctx.lineWidth = 17
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(100, 100, 34, smileStart, smileEnd, false)
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(121.89, 39.86, 11, 0, Math.PI * 2)
    ctx.fillStyle = dotColor
    ctx.fill()
  }
  ctx.restore()
}

function drawHeader(ctx, b, layout) {
  const { card, theme: t, m } = layout
  const rtl = card.isFa
  const edge = rtl ? b.x + b.w : b.x
  const logoSize = 42 * m
  const markX = rtl ? edge - 26 * m - logoSize / 2 : edge + 26 * m + logoSize / 2
  const cy = b.y + 36 * m

  drawBioPadLogoMark(ctx, markX, cy, logoSize, {
    outerColor: t.accent,
    smileColor: t.accent2,
    dotColor: t.accent3 || t.accent,
  })

  const tx = rtl ? markX - logoSize / 2 - 14 * m : markX + logoSize / 2 + 14 * m
  text(ctx, layout, rtl ? 'بیوپاد' : 'BioPad', tx, b.y + 26 * m, { size: 30, weight: 900, color: t.ink, align: rtl ? 'right' : 'left' })
  text(ctx, layout, card.eyebrow, tx, b.y + 52 * m, { size: 20, weight: 700, color: t.accent, align: rtl ? 'right' : 'left' })
  text(ctx, layout, card.dateText, rtl ? b.x : b.x + b.w, b.y + 26 * m, { size: 19, weight: 500, color: t.muted, align: rtl ? 'left' : 'right' })
  text(ctx, layout, card.handle, rtl ? b.x : b.x + b.w, b.y + 52 * m, { size: 18, weight: 700, color: t.faint, align: rtl ? 'left' : 'right' })
}

function drawAchievement(ctx, b, layout) {
  const { card, theme: t, m } = layout
  const a = card.achievement
  if (!a) return
  const rtl = card.isFa
  const color = a.color || t.accent
  const light = a.colorLight || t.accent2
  const discR = 34 * m
  const discX = rtl ? b.x + b.w - discR : b.x + discR
  const discY = b.y + b.h / 2
  const g = ctx.createLinearGradient(discX - discR, discY - discR, discX + discR, discY + discR)
  g.addColorStop(0, light)
  g.addColorStop(0.6, color)
  g.addColorStop(1, t.accent3)
  ctx.beginPath()
  ctx.arc(discX, discY, discR, 0, Math.PI * 2)
  ctx.fillStyle = g
  ctx.fill()
  ctx.lineWidth = 2 * m
  ctx.strokeStyle = t.mode === 'dark' ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.18)'
  ctx.stroke()
  ctx.fillStyle = t.mode === 'dark' ? '#0B0B0F' : '#FFFFFF'
  ctx.textAlign = 'center'
  ctx.direction = 'ltr'
  ctx.font = `900 ${Math.round(28 * m)}px ${FONT}`
  ctx.fillText(String(a.stageIndex + 1), discX, discY + 10 * m)

  const tx = rtl ? discX - discR - 20 * m : discX + discR + 20 * m
  const title = [a.stageLabel || a.tierName, a.epithet].filter(Boolean).join(' · ')
  text(ctx, layout, title, tx, b.y + 34 * m, { size: 30, weight: 900, color: t.ink })
  if (card.subtitle) text(ctx, layout, card.subtitle, tx, b.y + 64 * m, { size: 21, weight: 600, color: t.muted })

  const pill = `${a.percent}${card.t("%")}`
  ctx.font = `900 ${Math.round(22 * m)}px ${FONT}`
  const pw = ctx.measureText(pill).width + 28 * m
  const px = rtl ? b.x : b.x + b.w - pw
  roundRect(ctx, px, b.y + b.h - 34 * m, pw, 30 * m, 15 * m)
  ctx.fillStyle = t.surfaceAlt
  ctx.fill()
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.direction = card.isFa ? 'rtl' : 'ltr'
  ctx.fillText(pill, px + pw / 2, b.y + b.h - 12 * m)
}

function drawHero(ctx, b, layout, image) {
  const { card, theme: t, m } = layout
  const rtl = card.isFa
  const edge = rtl ? b.x + b.w : b.x
  const hero = card.hero
  if (image) {
    const size = 160 * m
    const x = rtl ? b.x : b.x + b.w - size
    ctx.drawImage(image, x, b.y + (b.h - size) / 2, size, size)
  }
  text(ctx, layout, hero.label || card.title, edge, b.y + 26 * m, { size: 24, weight: 800, color: t.accent })

  const valueSize = 96
  ctx.direction = rtl ? 'rtl' : 'ltr'
  ctx.textAlign = rtl ? 'right' : 'left'
  ctx.fillStyle = t.ink
  ctx.font = `900 ${Math.round(valueSize * m)}px ${FONT}`
  ctx.fillText(hero.value, edge, b.y + 118 * m)
  const vw = ctx.measureText(hero.value).width
  if (hero.unit) {
    ctx.fillStyle = t.accent2
    ctx.font = `800 ${Math.round(30 * m)}px ${FONT}`
    ctx.fillText(hero.unit, rtl ? edge - vw - 14 * m : edge + vw + 14 * m, b.y + 118 * m)
  }
  const arrow = hero.trend === 'up' ? '▲' : hero.trend === 'down' ? '▼' : '◆'
  const caption = hero.caption ? `${arrow} ${hero.caption}` : ''
  if (caption) text(ctx, layout, caption, edge, b.y + 156 * m, { size: 24, weight: 600, color: t.muted })

  const ug = ctx.createLinearGradient(b.x, 0, b.x + b.w, 0)
  ug.addColorStop(0, t.accent)
  ug.addColorStop(0.5, t.accent2)
  ug.addColorStop(1, 'rgba(0,0,0,0)')
  roundRect(ctx, b.x, b.y + b.h - 6 * m, b.w, 4 * m, 2 * m)
  ctx.fillStyle = ug
  ctx.fill()
}

function drawBodyView(ctx, view, levels, box, palette, silhouetteColor) {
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

function drawBodyMapChart(ctx, b, layout, bodyPaths) {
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

function drawHeatmapChart(ctx, b, layout) {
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

function drawAwards(ctx, b, layout, images) {
  const { card, theme: t, m } = layout
  const headingX = card.isFa ? b.x + b.w : b.x
  text(ctx, layout, card.t("Earned medals"), headingX, b.y + 24 * m, {
    size: 21, weight: 800, color: t.muted,
  })

  const width = b.w / card.awards.length
  const size = 94 * m
  card.awards.forEach((award, index) => {
    const column = card.isFa ? card.awards.length - 1 - index : index
    const center = b.x + (column + 0.5) * width
    if (images[index]) ctx.drawImage(images[index], center - size / 2, b.y + 34 * m, size, size)
    text(ctx, layout, award.name, center, b.y + 151 * m, { size: 20, weight: 800, color: t.ink, align: 'center' })
  })
}

function drawChart(ctx, b, layout, _photoImage, bodyPaths) {
  const { card, theme: t, m } = layout
  const chart = card.chart
  if (!chart) return
  if (chart.type === 'bodymap') {
    drawBodyMapChart(ctx, b, layout, bodyPaths)
    return
  }
  if (chart.type === 'heatmap') {
    drawHeatmapChart(ctx, b, layout)
    return
  }
  const rtl = card.isFa
  const padX = 8 * m
  const top = b.y + 30 * m
  const bottom = b.y + b.h - 34 * m
  const left = b.x + padX
  const right = b.x + b.w - padX
  const span = Math.max(0.0001, chart.max - chart.min)
  const goalPad = chart.goal != null ? Math.max(span * 0.15, Math.abs(chart.goal - chart.max) * 0.2, Math.abs(chart.goal - chart.min) * 0.2) : span * 0.12
  const lo = Math.min(chart.min, chart.goal ?? chart.min) - goalPad
  const hi = Math.max(chart.max, chart.goal ?? chart.max) + goalPad
  const xOf = (i) => {
    const f = chart.points.length > 1 ? i / (chart.points.length - 1) : 0.5
    return rtl ? right - f * (right - left) : left + f * (right - left)
  }
  const yOf = (v) => bottom - ((v - lo) / Math.max(0.0001, hi - lo)) * (bottom - top)

  roundRect(ctx, b.x, b.y, b.w, b.h, 22 * m)
  ctx.fillStyle = t.surface
  ctx.fill()
  ctx.strokeStyle = t.grid
  ctx.lineWidth = 1
  ctx.stroke()

  ctx.strokeStyle = t.grid
  for (let i = 1; i < 4; i += 1) {
    const gy = top + ((bottom - top) * i) / 4
    ctx.beginPath()
    ctx.moveTo(left, gy)
    ctx.lineTo(right, gy)
    ctx.stroke()
  }

  if (chart.goal != null) {
    const gy = yOf(chart.goal)
    ctx.setLineDash([8 * m, 7 * m])
    ctx.strokeStyle = t.warn
    ctx.lineWidth = 2 * m
    ctx.beginPath()
    ctx.moveTo(left, gy)
    ctx.lineTo(right, gy)
    ctx.stroke()
    ctx.setLineDash([])
    text(ctx, layout, `${rtl ? 'هدف' : 'Goal'} ${chart.goal}`, rtl ? right : left, gy - 8 * m, { size: 18, weight: 800, color: t.warn, align: rtl ? 'right' : 'left' })
  }

  if (chart.type === 'bars') {
    const bw = ((right - left) / chart.points.length) * 0.62
    chart.points.forEach((p, i) => {
      const x = xOf(i) - bw / 2
      const y = yOf(p.y)
      const color = t.chart[i % t.chart.length]
      const g = ctx.createLinearGradient(0, y, 0, bottom)
      g.addColorStop(0, color)
      g.addColorStop(1, t.mode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)')
      roundRect(ctx, x, y, bw, Math.max(2 * m, bottom - y), 6 * m)
      ctx.fillStyle = g
      ctx.fill()
    })
  } else {
    ctx.beginPath()
    chart.points.forEach((p, i) => {
      const x = xOf(i)
      const y = yOf(p.y)
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
    })
    const area = ctx.createLinearGradient(0, top, 0, bottom)
    area.addColorStop(0, t.glow)
    area.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.save()
    ctx.lineTo(xOf(chart.points.length - 1), bottom)
    ctx.lineTo(xOf(0), bottom)
    ctx.closePath()
    ctx.fillStyle = area
    ctx.fill()
    ctx.restore()

    ctx.beginPath()
    chart.points.forEach((p, i) => {
      const x = xOf(i)
      const y = yOf(p.y)
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
    })
    const line = ctx.createLinearGradient(left, 0, right, 0)
    line.addColorStop(0, t.accent)
    line.addColorStop(1, t.accent2)
    ctx.strokeStyle = line
    ctx.lineWidth = 4 * m
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.stroke()

    for (const p of [chart.first, chart.last]) {
      const i = chart.points.indexOf(p)
      ctx.beginPath()
      ctx.arc(xOf(i), yOf(p.y), 6 * m, 0, Math.PI * 2)
      ctx.fillStyle = t.accent2
      ctx.fill()
      ctx.lineWidth = 2 * m
      ctx.strokeStyle = t.bg[1]
      ctx.stroke()
    }
  }

  const fmt = (v) => `${Math.round(v * 10) / 10}${chart.unit ? ` ${chart.unit}` : ''}`
  text(ctx, layout, fmt(chart.first.y), xOf(0), bottom + 24 * m, { size: 18, weight: 800, color: t.muted, align: rtl ? 'right' : 'left' })
  text(ctx, layout, fmt(chart.last.y), xOf(chart.points.length - 1), bottom + 24 * m, { size: 18, weight: 900, color: t.accent2, align: rtl ? 'left' : 'right' })
  if (chart.caption) text(ctx, layout, chart.caption, rtl ? b.x + b.w - 16 * m : b.x + 16 * m, b.y + 22 * m, { size: 18, weight: 700, color: t.faint })
}

function drawLadder(ctx, b, layout) {
  const { card, theme: t, m } = layout
  const a = card.achievement
  if (!a) return
  const rtl = card.isFa
  const count = a.stages.length
  const gap = b.w / count
  const cy = b.y + b.h / 2
  a.stages.forEach((stage, i) => {
    const cx = rtl ? b.x + b.w - gap * (i + 0.5) : b.x + gap * (i + 0.5)
    if (i < count - 1) {
      const nx = rtl ? cx - gap : cx + gap
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(nx, cy)
      ctx.lineWidth = 3 * m
      ctx.strokeStyle = stage.reached ? (stage.color || t.accent) : t.grid
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.arc(cx, cy, stage.current ? 13 * m : 9 * m, 0, Math.PI * 2)
    ctx.fillStyle = stage.reached ? (stage.color || t.accent) : t.surfaceAlt
    ctx.fill()
    if (stage.current) {
      ctx.lineWidth = 2.5 * m
      ctx.strokeStyle = t.ink
      ctx.stroke()
    }
  })
}

function drawProgress(ctx, b, layout) {
  const { card, theme: t, m } = layout
  const a = card.achievement
  if (!a) return
  const rtl = card.isFa
  const barY = b.y + 6 * m
  roundRect(ctx, b.x, barY, b.w, 10 * m, 5 * m)
  ctx.fillStyle = t.surfaceAlt
  ctx.fill()
  const fillW = Math.max(10 * m, b.w * (a.percent / 100))
  const g = ctx.createLinearGradient(b.x, 0, b.x + b.w, 0)
  g.addColorStop(0, a.color || t.accent)
  g.addColorStop(1, a.colorLight || t.accent2)
  roundRect(ctx, rtl ? b.x + b.w - fillW : b.x, barY, fillW, 10 * m, 5 * m)
  ctx.fillStyle = g
  ctx.fill()
  if (a.nextHint) text(ctx, layout, a.nextHint, rtl ? b.x + b.w : b.x, b.y + 40 * m, { size: 20, weight: 800, color: a.colorLight || t.accent2 })
}

function drawMetrics(ctx, b, layout) {
  const { card, theme: t, m, metricCols } = layout
  const gap = 14 * m
  const tileW = (b.w - gap * (metricCols - 1)) / metricCols
  const tileH = 96 * m
  card.metrics.forEach((metric, i) => {
    const col = i % metricCols
    const row = Math.floor(i / metricCols)
    const x = b.x + col * (tileW + gap)
    const y = b.y + row * (tileH + gap)
    roundRect(ctx, x, y, tileW, tileH, 18 * m)
    ctx.fillStyle = t.surface
    ctx.fill()
    ctx.strokeStyle = t.grid
    ctx.lineWidth = 1
    ctx.stroke()
    const cx = x + tileW / 2
    ctx.textAlign = 'center'
    ctx.direction = card.isFa ? 'rtl' : 'ltr'
    ctx.fillStyle = t.muted
    ctx.font = `700 ${Math.round(19 * m)}px ${FONT}`
    ctx.fillText(metric.label, cx, y + 26 * m)
    ctx.fillStyle = t[metric.tone] || t.accent
    ctx.font = `900 ${Math.round(30 * m)}px ${FONT}`
    ctx.fillText(metric.value, cx, y + 58 * m)
    if (metric.sub) {
      ctx.fillStyle = t.faint
      ctx.font = `500 ${Math.round(16 * m)}px ${FONT}`
      ctx.fillText(metric.sub, cx, y + 82 * m)
    }
  })
}

function drawQuote(ctx, b, layout) {
  const { theme: t, m, quoteLines, card } = layout
  const rtl = card.isFa
  roundRect(ctx, b.x, b.y, b.w, b.h, 18 * m)
  ctx.fillStyle = t.surface
  ctx.fill()
  const barX = rtl ? b.x + b.w - 5 * m : b.x
  roundRect(ctx, barX, b.y + 10 * m, 5 * m, b.h - 20 * m, 2.5 * m)
  ctx.fillStyle = t.accent
  ctx.fill()
  let y = b.y + 32 * m
  quoteLines.forEach((line, i) => {
    const quoted = `${i === 0 ? '«' : ''}${line}${i === quoteLines.length - 1 ? '»' : ''}`
    text(ctx, layout, quoted, rtl ? b.x + b.w - 22 * m : b.x + 22 * m, y, { size: 24, weight: 700, color: t.ink })
    y += 32 * m
  })
}

function drawBasis(ctx, b, layout) {
  const { theme: t, m, basisLines, card } = layout
  let y = b.y + 20 * m
  for (const line of basisLines) {
    text(ctx, layout, line, card.isFa ? b.x + b.w : b.x, y, { size: 20, weight: 500, color: t.muted })
    y += 26 * m
  }
}

function drawNote(ctx, b, layout) {
  const { theme: t, m, noteLines, card } = layout
  const rtl = card.isFa
  roundRect(ctx, b.x, b.y, b.w, b.h, 20 * m)
  ctx.fillStyle = t.surfaceAlt
  ctx.fill()
  ctx.strokeStyle = t.border
  ctx.lineWidth = 1.4 * m
  ctx.stroke()
  text(ctx, layout, rtl ? 'یادداشت من' : 'My note', rtl ? b.x + b.w - 22 * m : b.x + 22 * m, b.y + 28 * m, { size: 18, weight: 800, color: t.accent })
  if (card.stamp) {
    ctx.textAlign = rtl ? 'left' : 'right'
    ctx.direction = 'ltr'
    ctx.font = `${Math.round(30 * m)}px ${FONT}`
    ctx.fillText(card.stamp, rtl ? b.x + 22 * m : b.x + b.w - 22 * m, b.y + 34 * m)
  }
  let y = b.y + 58 * m
  for (const line of noteLines) {
    text(ctx, layout, line, rtl ? b.x + b.w - 22 * m : b.x + 22 * m, y, { size: 26, weight: 700, color: t.ink })
    y += 36 * m
  }
}

function drawPhoto(ctx, b, layout, photoImage) {
  const { theme: t, m } = layout
  if (!photoImage) return
  ctx.save()
  roundRect(ctx, b.x, b.y, b.w, b.h, 22 * m)
  ctx.clip()
  const ratio = Math.max(b.w / photoImage.width, b.h / photoImage.height)
  const dw = photoImage.width * ratio
  const dh = photoImage.height * ratio
  ctx.drawImage(photoImage, b.x + (b.w - dw) / 2, b.y + (b.h - dh) / 2, dw, dh)
  const shade = ctx.createLinearGradient(0, b.y + b.h * 0.6, 0, b.y + b.h)
  shade.addColorStop(0, 'rgba(0,0,0,0)')
  shade.addColorStop(1, 'rgba(0,0,0,0.35)')
  ctx.fillStyle = shade
  ctx.fillRect(b.x, b.y, b.w, b.h)
  ctx.restore()
  roundRect(ctx, b.x, b.y, b.w, b.h, 22 * m)
  ctx.strokeStyle = t.border
  ctx.lineWidth = 1.6 * m
  ctx.stroke()
}

function drawFooter(ctx, b, layout) {
  const { card, theme: t, m } = layout
  const rtl = card.isFa

  // 1. Subtle glowing separator line
  const lineGrad = ctx.createLinearGradient(b.x, 0, b.x + b.w, 0)
  lineGrad.addColorStop(0, 'rgba(255,255,255,0.02)')
  lineGrad.addColorStop(0.2, t.grid || 'rgba(255,255,255,0.12)')
  lineGrad.addColorStop(0.5, t.border || t.accent)
  lineGrad.addColorStop(0.8, t.grid || 'rgba(255,255,255,0.12)')
  lineGrad.addColorStop(1, 'rgba(255,255,255,0.02)')
  ctx.strokeStyle = lineGrad
  ctx.lineWidth = 1.4 * m
  ctx.beginPath()
  ctx.moveTo(b.x, b.y)
  ctx.lineTo(b.x + b.w, b.y)
  ctx.stroke()

  const centerY = b.y + 36 * m
  const logoSize = 44 * m

  // 2. Primary Brand Section (BioPad Vector Logo + Name + Tagline)
  if (rtl) {
    const logoCx = b.x + b.w - 24 * m - logoSize / 2
    drawBioPadLogoMark(ctx, logoCx, centerY, logoSize, {
      outerColor: t.accent,
      smileColor: t.accent2,
      dotColor: t.accent3 || t.accent,
    })
    const textX = logoCx - logoSize / 2 - 14 * m
    text(ctx, layout, 'بیوپاد', textX, centerY - 4 * m, { size: 26, weight: 900, color: t.ink, align: 'right' })
    text(ctx, layout, card.footer || 'پایش هوشمند عملکرد', textX, centerY + 22 * m, { size: 16, weight: 600, color: t.muted, align: 'right' })
  } else {
    const logoCx = b.x + 24 * m + logoSize / 2
    drawBioPadLogoMark(ctx, logoCx, centerY, logoSize, {
      outerColor: t.accent,
      smileColor: t.accent2,
      dotColor: t.accent3 || t.accent,
    })
    const textX = logoCx + logoSize / 2 + 14 * m
    text(ctx, layout, 'BioPad', textX, centerY - 4 * m, { size: 26, weight: 900, color: t.ink, align: 'left' })
    text(ctx, layout, card.footer || 'Smart Performance Tracking', textX, centerY + 22 * m, { size: 16, weight: 600, color: t.muted, align: 'left' })
  }

  // 3. Handle / Tag Pill Badge on opposite side
  const pillH = 34 * m
  const pillW = 156 * m
  const pillY = centerY - pillH / 2
  const pillX = rtl ? b.x + 10 * m : b.x + b.w - pillW - 10 * m

  roundRect(ctx, pillX, pillY, pillW, pillH, pillH / 2)
  ctx.fillStyle = t.surfaceAlt
  ctx.fill()
  ctx.strokeStyle = t.border
  ctx.lineWidth = 1 * m
  ctx.stroke()

  const dotX = rtl ? pillX + pillW - 16 * m : pillX + 16 * m
  ctx.beginPath()
  ctx.arc(dotX, centerY, 3.5 * m, 0, Math.PI * 2)
  ctx.fillStyle = t.accent
  ctx.fill()

  const handleX = rtl ? pillX + (pillW - 16 * m) / 2 : pillX + 16 * m + (pillW - 16 * m) / 2
  text(ctx, layout, card.handle || '@biopad.app', handleX, centerY + 6 * m, { size: 16, weight: 800, color: t.ink, align: 'center' })

  // 4. Hashtags row (if enabled)
  if (card.show.hashtags && card.hashtags.length) {
    const tags = card.hashtags.join('   ')
    text(ctx, layout, tags, rtl ? b.x + b.w : b.x, b.y + 78 * m, { size: 17, weight: 800, color: t.accent2, align: rtl ? 'right' : 'left' })
  }
}

const DRAWERS = {
  header: drawHeader,
  achievement: drawAchievement,
  hero: drawHero,
  chart: drawChart,
  ladder: drawLadder,
  progress: drawProgress,
  metrics: drawMetrics,
  awards: drawAwards,
  quote: drawQuote,
  basis: drawBasis,
  note: drawNote,
  photo: drawPhoto,
  footer: drawFooter,
}

/** Draws the whole card into a prepared 2D context at the layout's pixel size. */
export function drawShareCard(ctx, layout, photoImage = null, bodyPaths = null, heroImage = null, awardImages = []) {
  const { width, height, theme: t, m } = layout
  ctx.save()
  // Behind the rounded clip: an exported PNG must never carry transparent corners.
  ctx.fillStyle = t.bg[2]
  ctx.fillRect(0, 0, width, height)
  roundRect(ctx, 0, 0, width, height, 40 * m)
  ctx.clip()
  drawBackground(ctx, layout)
  const images = { photo: photoImage, hero: heroImage, awards: awardImages }
  for (const block of layout.blocks) {
    const drawer = DRAWERS[block.type]
    if (drawer) drawer(ctx, block, layout, images[block.type], bodyPaths)
  }
  roundRect(ctx, 2 * m, 2 * m, width - 4 * m, height - 4 * m, 38 * m)
  ctx.strokeStyle = t.border
  ctx.lineWidth = 2 * m
  ctx.stroke()
  ctx.restore()
}

/**
 * Paints a canvas element (preview or export) from a card. `width` is the output pixel width;
 * the design is always 1080 units wide, so a 540px preview is the same drawing at half scale.
 */
export async function paintShareCard(canvas, cardInput, { formatId, themeId, width = 1080 } = {}) {
  const probe = canvas.getContext('2d')
  if (!probe) return null
  const measure = (str, fontPx) => {
    probe.font = `700 ${fontPx}px ${FONT}`
    return probe.measureText(str).width
  }
  const layout = computeShareLayout({ ...cardInput, themeId: themeId || cardInput.themeId }, formatId || cardInput.formatId, measure)
  const scale = width / DESIGN_W
  const outW = Math.round(layout.width * scale)
  const outH = Math.round(layout.height * scale)
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.save()
  ctx.scale(scale, scale)
  const awards = layout.blocks.some(block => block.type === 'awards') ? layout.card.awards : []
  const [photoImage, bodyPaths, heroImage, awardImages] = await Promise.all([
    layout.card.show.photo && layout.card.photo ? loadImage(layout.card.photo) : Promise.resolve(null),
    layout.card.chart?.type === 'bodymap' ? loadBodyPaths() : Promise.resolve(null),
    layout.card.hero.imageUrl ? loadImage(layout.card.hero.imageUrl) : Promise.resolve(null),
    Promise.all(awards.map(award => loadImage(award.imageUrl))),
  ])
  drawShareCard(ctx, layout, photoImage, bodyPaths, heroImage, awardImages)
  ctx.restore()
  return { width: outW, height: outH, layout }
}

async function renderToCanvas(cardInput, opts) {
  const canvas = document.createElement('canvas')
  const result = await paintShareCard(canvas, cardInput, opts)
  return result ? canvas : null
}

export async function renderShareCardBlob(cardInput, opts = {}) {
  try {
    const canvas = await renderToCanvas(cardInput, { width: 1080, ...opts })
    if (!canvas) return null
    return await new Promise((resolve) => {
      try {
        canvas.toBlob((blob) => resolve(blob || null), 'image/png')
      } catch {
        resolve(null)
      }
    })
  } catch {
    return null
  }
}

export async function renderShareCardDataUrl(cardInput, opts = {}) {
  try {
    const canvas = await renderToCanvas(cardInput, { width: 720, ...opts })
    return canvas ? canvas.toDataURL('image/png') : null
  } catch {
    return null
  }
}
