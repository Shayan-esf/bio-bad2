import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { loadImage } from './stat-ugc-store.js'

const FONT = 'Vazirmatn, sans-serif'
export const CARD_WIDTH = 380
const PAD = 24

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

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean)
  const lines = []
  let line = ''
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)
  return lines
}

/**
 * Draws the shareable achievement card: tier band, stage ladder, the metric, and whatever the
 * user wrote or attached. Returns nothing — the caller owns the canvas and the blob.
 */
export function drawAchievementCard(ctx, { scale, width, height, isDark, card, photoImage }) {
  const s = (n) => n * scale
  const tier = card.tier
  const rtl = card.isFa !== false
  const edge = rtl ? width - s(PAD) : s(PAD)
  const farEdge = rtl ? s(PAD) : width - s(PAD)
  const align = rtl ? 'right' : 'left'
  const ink = isDark ? '#FFFFFF' : '#0F172A'
  const muted = isDark ? 'rgba(255,255,255,0.62)' : 'rgba(15,23,42,0.6)'

  ctx.save()
  roundRect(ctx, 0, 0, width, height, s(28))
  ctx.clip()

  const bg = ctx.createLinearGradient(0, 0, width, height)
  if (isDark) {
    bg.addColorStop(0, tier.surfaceDark)
    bg.addColorStop(0.55, tier.surfaceMid)
    bg.addColorStop(1, '#03060F')
  } else {
    bg.addColorStop(0, '#FFFFFF')
    bg.addColorStop(0.6, '#F8FAFC')
    bg.addColorStop(1, '#EEF2F7')
  }
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, width, height)

  const glow = ctx.createRadialGradient(rtl ? width - s(60) : s(60), s(60), 0, rtl ? width - s(60) : s(60), s(60), s(260))
  glow.addColorStop(0, tier.glow)
  glow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  ctx.direction = rtl ? 'rtl' : 'ltr'
  ctx.textAlign = align
  ctx.textBaseline = 'alphabetic'

  let y = s(38)
  ctx.fillStyle = tier.primaryLight
  ctx.font = `bold ${s(12)}px ${FONT}`
  ctx.fillText(rtl ? 'بیوپاد • کارت دستاورد تمرین' : 'BioPad • Training achievement', edge, y)

  y += s(18)
  ctx.fillStyle = muted
  ctx.font = `${s(10.5)}px ${FONT}`
  ctx.fillText(card.dateText || '', edge, y)

  // Stage emblem + name
  y += s(26)
  const discR = s(21)
  const discX = rtl ? width - s(PAD) - discR : s(PAD) + discR
  const discY = y + discR
  const discGrad = ctx.createLinearGradient(discX - discR, discY - discR, discX + discR, discY + discR)
  discGrad.addColorStop(0, tier.primaryLight)
  discGrad.addColorStop(0.55, tier.primary)
  discGrad.addColorStop(1, tier.secondary)
  ctx.beginPath()
  ctx.arc(discX, discY, discR, 0, Math.PI * 2)
  ctx.fillStyle = discGrad
  ctx.fill()
  ctx.lineWidth = s(1.5)
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'
  ctx.stroke()
  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'center'
  ctx.font = `900 ${s(15)}px ${FONT}`
  ctx.fillText(rtl ? toPersianDigits(card.stageIndex + 1) : String(card.stageIndex + 1), discX, discY + s(5.5))
  ctx.textAlign = align

  const textX = rtl ? discX - discR - s(12) : discX + discR + s(12)
  ctx.fillStyle = ink
  ctx.font = `900 ${s(16)}px ${FONT}`
  ctx.fillText(`${card.stageLabel} · ${card.epithet}`, textX, discY - s(1))
  ctx.fillStyle = muted
  ctx.font = `${s(10.5)}px ${FONT}`
  ctx.fillText(card.metricLabel || '', textX, discY + s(15))

  // Metric value
  y += discR * 2 + s(30)
  ctx.fillStyle = ink
  ctx.font = `900 ${s(38)}px ${FONT}`
  ctx.fillText(card.valueText || '', edge, y)
  const valueWidth = ctx.measureText(card.valueText || '').width
  ctx.fillStyle = tier.primaryLight
  ctx.font = `bold ${s(12)}px ${FONT}`
  ctx.fillText(card.unit || '', rtl ? edge - valueWidth - s(8) : edge + valueWidth + s(8), y)

  // Stage ladder
  y += s(28)
  const count = Math.max(1, card.stages.length)
  const gap = (width - s(PAD * 2)) / count
  card.stages.forEach((stage, i) => {
    const cx = rtl ? width - s(PAD) - gap * (i + 0.5) : s(PAD) + gap * (i + 0.5)
    if (i < count - 1) {
      const nx = rtl ? cx - gap : cx + gap
      ctx.beginPath()
      ctx.moveTo(cx, y)
      ctx.lineTo(nx, y)
      ctx.lineWidth = s(2.5)
      ctx.strokeStyle = stage.reached ? stage.color : 'rgba(148,163,184,0.35)'
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.arc(cx, y, stage.current ? s(9) : s(6.5), 0, Math.PI * 2)
    ctx.fillStyle = stage.reached ? stage.color : 'rgba(148,163,184,0.3)'
    ctx.fill()
    if (stage.current) {
      ctx.lineWidth = s(2)
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'
      ctx.stroke()
    }
  })

  // Progress + next stage
  y += s(24)
  const barW = width - s(PAD * 2)
  roundRect(ctx, s(PAD), y, barW, s(7), s(4))
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)'
  ctx.fill()
  const fillW = Math.max(s(6), barW * Math.max(0, Math.min(1, card.percent / 100)))
  roundRect(ctx, rtl ? width - s(PAD) - fillW : s(PAD), y, fillW, s(7), s(4))
  ctx.fillStyle = tier.primary
  ctx.fill()

  y += s(22)
  ctx.fillStyle = tier.primaryLight
  ctx.font = `bold ${s(11.5)}px ${FONT}`
  ctx.fillText(card.nextHint || '', edge, y)
  ctx.fillStyle = muted
  ctx.font = `bold ${s(11.5)}px ${FONT}`
  ctx.textAlign = rtl ? 'left' : 'right'
  ctx.fillText(rtl ? `${toPersianDigits(card.percent)}٪` : `${card.percent}%`, farEdge, y)
  ctx.textAlign = align

  // Basis line
  y += s(18)
  ctx.font = `${s(10.5)}px ${FONT}`
  ctx.fillStyle = muted
  for (const line of card.basisLines || []) {
    ctx.fillText(line, edge, y)
    y += s(15)
  }

  // The user's own words
  if (card.noteLines?.length) {
    y += s(6)
    const boxH = s(20) + card.noteLines.length * s(19)
    roundRect(ctx, s(PAD), y, width - s(PAD * 2), boxH, s(16))
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.05)'
    ctx.fill()
    ctx.lineWidth = s(1)
    ctx.strokeStyle = tier.glowSoft
    ctx.stroke()
    let noteY = y + s(24)
    ctx.fillStyle = ink
    ctx.font = `bold ${s(12.5)}px ${FONT}`
    for (const line of card.noteLines) {
      ctx.fillText(line, rtl ? width - s(PAD + 14) : s(PAD + 14), noteY)
      noteY += s(19)
    }
    y += boxH
  }

  // The user's photo
  if (photoImage) {
    y += s(14)
    const boxW = width - s(PAD * 2)
    const boxH = s(168)
    ctx.save()
    roundRect(ctx, s(PAD), y, boxW, boxH, s(18))
    ctx.clip()
    const ratio = Math.max(boxW / photoImage.width, boxH / photoImage.height)
    const dw = photoImage.width * ratio
    const dh = photoImage.height * ratio
    ctx.drawImage(photoImage, s(PAD) + (boxW - dw) / 2, y + (boxH - dh) / 2, dw, dh)
    ctx.restore()
    ctx.lineWidth = s(1.2)
    ctx.strokeStyle = tier.glowSoft
    roundRect(ctx, s(PAD), y, boxW, boxH, s(18))
    ctx.stroke()
    y += boxH
  }

  // Footer
  y += s(30)
  ctx.fillStyle = muted
  ctx.font = `${s(10)}px ${FONT}`
  ctx.fillText(rtl ? 'ثبت‌شده در بیوپاد' : 'Logged in BioPad', edge, y)
  if (card.stamp) {
    ctx.textAlign = rtl ? 'left' : 'right'
    ctx.font = `${s(20)}px ${FONT}`
    ctx.fillText(card.stamp, farEdge, y + s(4))
    ctx.textAlign = align
  }

  ctx.restore()
}

function cardHeight({ scale, noteLines, basisLines, hasPhoto }) {
  const s = (n) => n * scale
  let h = s(38 + 18 + 26 + 42 + 30 + 28 + 24 + 22 + 18)
  h += basisLines.length * s(15)
  if (noteLines.length) h += s(6) + s(20) + noteLines.length * s(19)
  if (hasPhoto) h += s(14 + 168)
  h += s(46)
  return Math.round(h)
}

/** Renders the card to a PNG blob, or null where canvas is unavailable. */
export async function renderAchievementCardBlob(card, { isDark = true, scale = 3 } = {}) {
  try {
    return await renderCard(card, { isDark, scale })
  } catch {
    return null
  }
}

async function renderCard(card, { isDark, scale }) {
  const canvas = document.createElement('canvas')
  let ctx = canvas.getContext('2d')
  if (!ctx) return null

  const photoImage = card.photo ? await loadImage(card.photo) : null
  const innerWidth = (CARD_WIDTH - PAD * 2) * scale

  ctx.font = `bold ${12.5 * scale}px ${FONT}`
  const noteLines = card.note ? wrapText(ctx, card.note, innerWidth - 28 * scale).slice(0, 6) : []
  ctx.font = `${10.5 * scale}px ${FONT}`
  const basisLines = card.basis ? wrapText(ctx, card.basis, innerWidth).slice(0, 3) : []

  const width = CARD_WIDTH * scale
  const height = cardHeight({ scale, noteLines, basisLines, hasPhoto: Boolean(photoImage) })
  canvas.width = width
  canvas.height = height
  ctx = canvas.getContext('2d')
  if (!ctx) return null

  drawAchievementCard(ctx, {
    scale,
    width,
    height,
    isDark,
    card: { ...card, noteLines, basisLines },
    photoImage,
  })

  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob || null), 'image/png')
    } catch {
      resolve(null)
    }
  })
}

export function achievementShareText(card) {
  const rtl = card.isFa !== false
  const num = (n) => (rtl ? toPersianDigits(n) : String(n))
  const stageLine = rtl
    ? `مرحله ${num(card.stageIndex + 1)} از ${num(card.stageCount)} · ${card.stageLabel}`
    : `Stage ${card.stageIndex + 1} of ${card.stageCount} · ${card.stageLabel}`
  const lines = rtl
    ? [
      `${card.stamp || '🏅'} دستاورد تمرینی من در بیوپاد`,
      `📅 ${card.dateText}`,
      `🎯 ${card.metricLabel}: ${card.valueText} ${card.unit}`,
      `🏆 ${stageLine} — ${card.epithet}`,
      `📈 ${card.nextHint} (${num(card.percent)}٪)`,
    ]
    : [
      `${card.stamp || '🏅'} My training achievement on BioPad`,
      `📅 ${card.dateText}`,
      `🎯 ${card.metricLabel}: ${card.valueText} ${card.unit}`,
      `🏆 ${stageLine} — ${card.epithet}`,
      `📈 ${card.nextHint} (${card.percent}%)`,
    ]
  if (card.note) lines.push('', `“${card.note}”`)
  return lines.join('\n')
}