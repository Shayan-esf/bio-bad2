import { FORMAT_BY_ID, getShareTheme, normalizeShareCard } from './share-card-model.js'

export const DESIGN_W = 1080

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))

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
