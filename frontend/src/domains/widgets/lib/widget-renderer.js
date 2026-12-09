// Offscreen Canvas renderer for BioPad Home Screen Widgets.
// Renders crisp Light & Dark PNGs using BioPad's Ever Health Design System (DESIGN.md):
// Pearl Alabaster / Dark Sanctuary surfaces, atmospheric corner glows, and Persian digits.
import { BIOPAD_WIDGET_PALETTE, fmtWidgetNum, fmtWidgetDecimal } from './widget-snapshot.js'

const FONT = 'IRANYekanXFaNum, Vazirmatn, system-ui, sans-serif'

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function drawCardBase(ctx, w, h, pal, glowHex, dark, glass, opacity) {
  ctx.clearRect(0, 0, w, h)
  ctx.save()
  roundRect(ctx, 0, 0, w, h, 44)
  ctx.clip()

  // Card surface
  const alpha = glass ? opacity : 1
  ctx.fillStyle = dark
    ? `rgba(20, 24, 33, ${alpha})`
    : `rgba(255, 255, 255, ${alpha})`
  ctx.fillRect(0, 0, w, h)

  // Atmospheric corner glow (top-right for RTL)
  const gx = w * 0.86
  const gy = h * 0.14
  const grad = ctx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(w, h) * 0.65)
  grad.addColorStop(0, dark ? `${glowHex}33` : glowHex)
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  // Hairline border
  ctx.strokeStyle = pal.hairline
  ctx.lineWidth = 2
  roundRect(ctx, 1, 1, w - 2, h - 2, 43)
  ctx.stroke()
  ctx.restore()
}

function drawHeader(ctx, w, title, badge, badgeBg, badgeInk, pal, isFa) {
  ctx.textBaseline = 'middle'
  ctx.font = `700 24px ${FONT}`
  ctx.fillStyle = pal.ink
  ctx.textAlign = isFa ? 'right' : 'left'
  ctx.fillText(title, isFa ? w - 32 : 32, 44)

  if (badge) {
    ctx.font = `700 18px ${FONT}`
    const tw = ctx.measureText(badge).width
    const pw = tw + 26
    const ph = 32
    const px = isFa ? 28 : w - 28 - pw
    const py = 28
    roundRect(ctx, px, py, pw, ph, 16)
    ctx.fillStyle = badgeBg
    ctx.fill()
    ctx.fillStyle = badgeInk
    ctx.textAlign = 'center'
    ctx.fillText(badge, px + pw / 2, py + ph / 2 + 1)
  }
}

function renderToday(ctx, w, h, snap, pal, dark) {
  const { today, isFa } = snap
  const statusBg = today.done ? (dark ? '#14532d' : '#eaf9f1') : today.planned ? (dark ? '#1e3a8a' : '#eff6ff') : (dark ? '#1e293b' : '#f3f4f6')
  const statusInk = today.done ? (dark ? '#4ade80' : '#15803d') : today.planned ? (dark ? '#60a5fa' : '#155dfc') : pal.secondary
  const badge = today.done ? (isFa ? 'انجام شد' : 'Done') : today.planned ? (isFa ? 'برنامه امروز' : 'Planned') : (isFa ? 'استراحت' : 'Rest')
  drawHeader(ctx, w, isFa ? 'امروز' : 'Today', badge, statusBg, statusInk, pal, isFa)

  ctx.textAlign = isFa ? 'right' : 'left'
  ctx.font = `800 30px ${FONT}`
  ctx.fillStyle = pal.ink
  const line = today.title.length > 20 ? today.title.slice(0, 19) + '…' : today.title
  ctx.fillText(line, isFa ? w - 32 : 32, h * 0.50)

  // Streak footer pill
  const streakText = isFa ? `استریک: ${fmtWidgetNum(today.streak, true)} روز` : `Streak: ${today.streak}d`
  ctx.font = `600 22px ${FONT}`
  ctx.fillStyle = pal.secondary
  ctx.fillText(streakText, isFa ? w - 32 : 32, h - 42)
}

function renderStats(ctx, w, h, snap, pal, dark) {
  const { stats, isFa } = snap
  drawHeader(ctx, w, isFa ? 'آمار' : 'Stats', `${fmtWidgetNum(stats.goalPct, isFa)}٪`, dark ? '#431407' : '#ffedd5', pal.kcal, pal, isFa)

  ctx.textAlign = isFa ? 'right' : 'left'
  ctx.font = `900 72px ${FONT}`
  ctx.fillStyle = pal.ink
  ctx.fillText(fmtWidgetNum(stats.streak, isFa), isFa ? w - 32 : 32, h * 0.52)

  ctx.font = `600 20px ${FONT}`
  ctx.fillStyle = pal.secondary
  const sub = isFa
    ? `روز تداوم · ${fmtWidgetNum(stats.sessionsThisWeek, true)} از ${fmtWidgetNum(stats.weeklyGoal, true)} جلسه`
    : `day streak · ${stats.sessionsThisWeek}/${stats.weeklyGoal} wk`
  ctx.fillText(sub, isFa ? w - 32 : 32, h - 40)
}

function renderWeek(ctx, w, h, snap, pal, dark) {
  const { week, isFa } = snap
  const badge = `${fmtWidgetNum(week.sessions, isFa)} / ${fmtWidgetNum(week.goal, isFa)}`
  drawHeader(ctx, w, isFa ? 'برنامه هفته' : 'This Week', badge, dark ? '#1e3a8a' : '#eff6ff', pal.brand, pal, isFa)

  const pad = 32
  const gap = 14
  const cellW = (w - pad * 2 - gap * 6) / 7
  const y = 96
  const days = isFa ? [...week.days].reverse() : week.days
  days.forEach((d, idx) => {
    const x = pad + idx * (cellW + gap)
    roundRect(ctx, x, y, cellW, 92, 22)
    ctx.fillStyle = d.done
      ? pal.brand
      : d.isToday
        ? (dark ? '#1e293b' : '#eff6ff')
        : pal.subcard
    ctx.fill()
    if (d.isToday && !d.done) {
      ctx.strokeStyle = pal.brand
      ctx.lineWidth = 3
      ctx.stroke()
    }

    ctx.textAlign = 'center'
    ctx.font = `700 20px ${FONT}`
    ctx.fillStyle = d.done ? '#ffffff' : pal.secondary
    ctx.fillText(d.label, x + cellW / 2, y + 32)

    ctx.beginPath()
    ctx.arc(x + cellW / 2, y + 66, 8, 0, Math.PI * 2)
    ctx.fillStyle = d.done ? '#ffffff' : d.planned ? pal.brand : pal.muted
    ctx.fill()
  })
}

function renderHeatmap(ctx, w, h, snap, pal, dark) {
  const { heatmap, isFa } = snap
  const badge = isFa ? `${fmtWidgetNum(heatmap.streak, true)} روز` : `${heatmap.streak}d`
  drawHeader(ctx, w, isFa ? 'نقشه فعالیت' : 'Activity', badge, dark ? '#14532d' : '#eaf9f1', pal.activity, pal, isFa)

  const cols = heatmap.weeks
  const rows = 7
  const padX = 28
  const startY = 82
  const availW = w - padX * 2
  const availH = h - startY - 24
  const gap = 4
  const cell = Math.min((availW - gap * (cols - 1)) / cols, (availH - gap * (rows - 1)) / rows)
  const totalW = cols * cell + (cols - 1) * gap
  const offsetX = (w - totalW) / 2

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const lvl = heatmap.levels[c * rows + r] || 0
      const x = offsetX + c * (cell + gap)
      const y = startY + r * (cell + gap)
      roundRect(ctx, x, y, cell, cell, Math.max(3, cell * 0.28))
      ctx.fillStyle = pal.heat[Math.min(4, Math.max(0, lvl))]
      ctx.fill()
    }
  }
}

function renderBody(ctx, w, h, snap, pal, dark) {
  const { body, isFa } = snap
  const count = Object.keys(body.intensity || {}).length
  drawHeader(ctx, w, isFa ? 'نقشه بدن (۷ روز)' : 'Body Map (7d)', fmtWidgetNum(count, isFa), dark ? '#500724' : '#fce7f3', pal.cycle, pal, isFa)

  // Stylized BioPad geometric silhouette with intensity dots
  const zones = [
    { id: 'shoulders', x: 0.28, y: 0.42 },
    { id: 'chest', x: 0.28, y: 0.52 },
    { id: 'abdomen', x: 0.28, y: 0.64 },
    { id: 'quads', x: 0.28, y: 0.78 },
    { id: 'back', x: 0.72, y: 0.48 },
    { id: 'glutes', x: 0.72, y: 0.65 },
    { id: 'hamstrings', x: 0.72, y: 0.78 },
  ]

  for (const z of zones) {
    const val = body.intensity?.[z.id] || 0
    const cx = w * z.x
    const cy = h * z.y
    ctx.beginPath()
    ctx.arc(cx, cy, 20 + val * 12, 0, Math.PI * 2)
    ctx.fillStyle = val > 0
      ? (dark ? `rgba(244,114,182,${0.25 + val * 0.65})` : `rgba(236,72,153,${0.22 + val * 0.68})`)
      : pal.subcard
    ctx.fill()
  }

  ctx.textAlign = 'center'
  ctx.font = `600 18px ${FONT}`
  ctx.fillStyle = pal.secondary
  ctx.fillText(isFa ? 'نمای جلو' : 'Front', w * 0.28, h - 20)
  ctx.fillText(isFa ? 'نمای پشت' : 'Back', w * 0.72, h - 20)
}

function renderMuscles(ctx, w, h, snap, pal, dark) {
  const { muscles, isFa } = snap
  drawHeader(ctx, w, isFa ? 'ریکاوری عضلات' : 'Muscle Recovery', isFa ? '۷ روز' : '7d', dark ? '#2e1065' : '#f3e8ff', pal.protein, pal, isFa)

  const items = muscles.items.length
    ? muscles.items.slice(0, 4)
    : [{ label: isFa ? 'آماده تمرین' : 'Ready to train', recoveryPct: 100 }]

  items.forEach((m, i) => {
    const y = 86 + i * 36
    ctx.font = `700 19px ${FONT}`
    ctx.fillStyle = pal.ink
    ctx.textAlign = isFa ? 'right' : 'left'
    ctx.fillText(m.label, isFa ? w - 32 : 32, y + 10)

    const barW = w - 210
    const barX = isFa ? 32 : 178
    roundRect(ctx, barX, y + 4, barW, 12, 6)
    ctx.fillStyle = pal.subcard
    ctx.fill()

    roundRect(ctx, barX, y + 4, Math.max(12, barW * (m.recoveryPct / 100)), 12, 6)
    ctx.fillStyle = m.recoveryPct >= 75 ? pal.activity : m.recoveryPct >= 45 ? pal.kcal : pal.protein
    ctx.fill()
  })
}

function renderVessel(ctx, w, h, snap, kind, pal, dark) {
  const isWater = kind === 'water'
  const isFa = snap.isFa
  const data = isWater ? snap.water : snap.protein
  const accent = isWater ? pal.water : pal.protein
  const val = isWater ? data.valueMl : data.valueG
  const goal = isWater ? data.goalMl : data.goalG
  const pct = Math.min(1, goal > 0 ? val / goal : 0)

  drawHeader(
    ctx,
    w,
    isWater ? (isFa ? 'آب روزانه' : 'Water') : (isFa ? 'پروتئین' : 'Protein'),
    `${fmtWidgetNum(Math.round(pct * 100), isFa)}٪`,
    dark ? (isWater ? '#082f49' : '#2e1065') : (isWater ? '#e0f2fe' : '#f3e8ff'),
    accent,
    pal,
    isFa,
  )

  // Vessel fill ring / liquid bar
  const vx = 32
  const vy = 86
  const vw = w - 64
  const vh = 88
  roundRect(ctx, vx, vy, vw, vh, 24)
  ctx.fillStyle = pal.subcard
  ctx.fill()

  ctx.save()
  roundRect(ctx, vx, vy, vw, vh, 24)
  ctx.clip()
  const fillH = Math.max(8, vh * pct)
  ctx.fillStyle = dark ? `${accent}55` : `${accent}33`
  ctx.fillRect(vx, vy + vh - fillH, vw, fillH)
  ctx.restore()

  ctx.textAlign = 'center'
  ctx.font = `900 42px ${FONT}`
  ctx.fillStyle = pal.ink
  const mainVal = isWater
    ? fmtWidgetDecimal(val / 1000, isFa, 1)
    : fmtWidgetNum(val, isFa)
  const unit = isWater
    ? (isFa ? `از ${fmtWidgetDecimal(goal / 1000, true, 1)} لیتر` : `/ ${(goal / 1000).toFixed(1)} L`)
    : (isFa ? `از ${fmtWidgetNum(goal, true)} گرم` : `/ ${goal} g`)
  ctx.fillText(mainVal, w / 2, vy + 38)
  ctx.font = `600 17px ${FONT}`
  ctx.fillStyle = pal.secondary
  ctx.fillText(unit, w / 2, vy + 70)

  // Bottom quick-add pill
  const pill = isWater ? (isFa ? '+ ۲۵۰ میلی‌لیتر' : '+ 250 ml') : (isFa ? '+ ۲۴ گرم' : '+ 24 g')
  roundRect(ctx, 32, h - 58, w - 64, 38, 19)
  ctx.fillStyle = accent
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.font = `700 18px ${FONT}`
  ctx.fillText(pill, w / 2, h - 38)
}

function renderKcal(ctx, w, h, snap, pal, dark) {
  const { kcal, isFa } = snap
  const pct = Math.min(100, Math.round((kcal.value / Math.max(1, kcal.goal)) * 100))
  drawHeader(ctx, w, isFa ? 'کالری امروز' : 'Calories', `${fmtWidgetNum(pct, isFa)}٪`, dark ? '#431407' : '#ffedd5', pal.kcal, pal, isFa)

  ctx.textAlign = isFa ? 'right' : 'left'
  ctx.font = `900 50px ${FONT}`
  ctx.fillStyle = pal.ink
  ctx.fillText(fmtWidgetNum(kcal.value, isFa), isFa ? w - 32 : 32, 114)

  ctx.font = `600 20px ${FONT}`
  ctx.fillStyle = pal.secondary
  ctx.fillText(isFa ? `از ${fmtWidgetNum(kcal.goal, true)} کالری` : `/ ${kcal.goal} kcal`, isFa ? w - 32 : 32, 152)

  const macros = [
    { label: isFa ? 'پروتئین' : 'P', val: kcal.protein, goal: kcal.proteinGoal, color: pal.protein },
    { label: isFa ? 'کرب' : 'C', val: kcal.carbs, goal: kcal.carbsGoal, color: pal.kcal },
    { label: isFa ? 'چربی' : 'F', val: kcal.fat, goal: kcal.fatGoal, color: pal.water },
  ]
  const barX = isFa ? 32 : w * 0.48
  const barW = w * 0.44
  macros.forEach((m, i) => {
    const y = 90 + i * 38
    ctx.font = `700 16px ${FONT}`
    ctx.fillStyle = pal.secondary
    ctx.textAlign = isFa ? 'right' : 'left'
    ctx.fillText(`${m.label} · ${fmtWidgetNum(m.val, isFa)}g`, isFa ? barX + barW : barX, y)

    roundRect(ctx, barX, y + 12, barW, 10, 5)
    ctx.fillStyle = pal.subcard
    ctx.fill()
    roundRect(ctx, barX, y + 12, Math.max(8, barW * Math.min(1, m.val / Math.max(1, m.goal))), 10, 5)
    ctx.fillStyle = m.color
    ctx.fill()
  })
}

const DIMENSIONS = {
  today: [340, 340],
  stats: [340, 340],
  water: [340, 340],
  protein: [340, 340],
  week: [680, 240],
  heatmap: [680, 260],
  body: [680, 300],
  muscles: [680, 260],
  kcal: [680, 240],
}

const GLOWS = {
  today: '#dcfce7',
  stats: '#ffedd5',
  week: '#dcfce7',
  heatmap: '#dcfce7',
  body: '#fce7f3',
  muscles: '#f3e8ff',
  water: '#e0f2fe',
  protein: '#f3e8ff',
  kcal: '#ffedd5',
}

export function renderWidgetPng(widgetId, snap, dark = false) {
  if (typeof document === 'undefined') return null
  const [w, h] = DIMENSIONS[widgetId] || [340, 340]
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const pal = dark ? BIOPAD_WIDGET_PALETTE.dark : BIOPAD_WIDGET_PALETTE.light
  drawCardBase(ctx, w, h, pal, GLOWS[widgetId] || '#dcfce7', dark, snap.appearance.glass, snap.appearance.opacity)

  switch (widgetId) {
    case 'today': renderToday(ctx, w, h, snap, pal, dark); break
    case 'stats': renderStats(ctx, w, h, snap, pal, dark); break
    case 'week': renderWeek(ctx, w, h, snap, pal, dark); break
    case 'heatmap': renderHeatmap(ctx, w, h, snap, pal, dark); break
    case 'body': renderBody(ctx, w, h, snap, pal, dark); break
    case 'muscles': renderMuscles(ctx, w, h, snap, pal, dark); break
    case 'water': renderVessel(ctx, w, h, snap, 'water', pal, dark); break
    case 'protein': renderVessel(ctx, w, h, snap, 'protein', pal, dark); break
    case 'kcal': renderKcal(ctx, w, h, snap, pal, dark); break
    default: break
  }

  return canvas.toDataURL('image/png')
}

export function renderAllWidgetPngs(snap) {
  const light = {}
  const dark = {}
  for (const id of Object.keys(DIMENSIONS)) {
    const l = renderWidgetPng(id, snap, false)
    const d = renderWidgetPng(id, snap, true)
    if (l) light[id] = l
    if (d) dark[id] = d
  }
  return { light, dark }
}
