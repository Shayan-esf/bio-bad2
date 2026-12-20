import { drawView, viewAspect } from '@domains/workout/lib/workout-card.js'
import { MOBILE, shareExportBlob } from '@app/lib/mobile.js'
import { getLang, RTL_LANGS, t } from '@shared/lib/i18n/i18n.js'
import { drawMuscles, muscleNames, visibleTargets } from './muscle-overlay.js'

export function videoType() {
  if (!globalThis.HTMLCanvasElement?.prototype.captureStream || !globalThis.MediaRecorder?.isTypeSupported) return ''
  return ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp8', 'video/webm']
    .find(type => MediaRecorder.isTypeSupported(type)) || ''
}

export function recordStream(stream) {
  const recorder = new MediaRecorder(stream, { mimeType: videoType(), videoBitsPerSecond: 2500000 })
  const chunks = []
  const result = new Promise((resolve, reject) => {
    recorder.ondataavailable = event => {
      if (event.data.size) chunks.push(event.data)
    }
    recorder.onerror = event => reject(event.error || new Error('Recording failed'))
    recorder.onstop = () => {
      if (!chunks.length) reject(new Error('Empty recording'))
      else resolve(new Blob(chunks, { type: chunks[0].type || recorder.mimeType }))
    }
  })
  recorder.start(1000)
  return {
    result,
    stop() {
      if (recorder.state !== 'inactive') recorder.stop()
    },
  }
}

function label(ctx, text, y, size, color = '#fff') {
  ctx.textAlign = 'center'
  ctx.direction = RTL_LANGS.has(getLang()) ? 'rtl' : 'ltr'
  ctx.font = 'bold ' + size + 'px ' + getComputedStyle(document.body).fontFamily
  ctx.fillStyle = color
  ctx.fillText(text, 270, y, 490)
}

const clamp01 = v => Math.max(0, Math.min(1, v))
const easeOutCubic = t => 1 - (1 - clamp01(t)) ** 3
const easeInCubic = t => clamp01(t) ** 3
const easeOutBack = t => {
  const x = clamp01(t) - 1
  return 1 + 2.70158 * x ** 3 + 1.70158 * x ** 2
}

// Exact vector geometry of BioPodLogo (viewBox 26.5 26.5 147 147, center 100,100).
const OUTER_START = -0.7243
const OUTER_SWEEP = 5.2901
const SMILE_START = 0.035
const SMILE_SWEEP = 3.0716

export function drawBiopadMark(ctx, cx, cy, size, {
  outerStart = 0,
  outerEnd = 1,
  smileStart = 0,
  smileEnd = 1,
  dotScale = 1,
  glow = 0,
  alpha = 1,
} = {}) {
  if (alpha <= 0.01) return
  const scale = size / 147
  ctx.save()
  ctx.globalAlpha = clamp01(alpha)
  ctx.translate(cx, cy)
  ctx.scale(scale, scale)
  ctx.translate(-100, -100)
  ctx.lineCap = 'round'

  if (glow > 0.01 && typeof ctx.createRadialGradient === 'function') {
    const aura = ctx.createRadialGradient(100, 100, 10, 100, 100, 105)
    aura.addColorStop(0, `rgba(56,189,248,${(.36 * glow).toFixed(3)})`)
    aura.addColorStop(.55, `rgba(21,93,252,${(.22 * glow).toFixed(3)})`)
    aura.addColorStop(1, 'rgba(21,93,252,0)')
    ctx.fillStyle = aura
    ctx.beginPath()
    ctx.arc(100, 100, 105, 0, Math.PI * 2)
    ctx.fill()
  }

  if (outerEnd - outerStart > 0.005) {
    ctx.beginPath()
    ctx.arc(100, 100, 64, OUTER_START + OUTER_SWEEP * outerStart, OUTER_START + OUTER_SWEEP * outerEnd)
    ctx.strokeStyle = '#2563eb'
    ctx.lineWidth = 19
    ctx.shadowColor = 'rgba(56,189,248,0.55)'
    ctx.shadowBlur = glow * 20
    ctx.stroke()
    ctx.shadowBlur = 0
  }

  if (smileEnd - smileStart > 0.005) {
    ctx.beginPath()
    ctx.arc(100, 100, 34, SMILE_START + SMILE_SWEEP * smileStart, SMILE_START + SMILE_SWEEP * smileEnd)
    ctx.strokeStyle = '#67e8f9'
    ctx.lineWidth = 17
    ctx.shadowColor = 'rgba(103,232,249,0.5)'
    ctx.shadowBlur = glow * 14
    ctx.stroke()
    ctx.shadowBlur = 0
  }

  if (dotScale > 0.01) {
    ctx.beginPath()
    ctx.arc(121.89, 39.86, 11 * dotScale, 0, Math.PI * 2)
    ctx.fillStyle = '#38bdf8'
    ctx.shadowColor = 'rgba(56,189,248,0.65)'
    ctx.shadowBlur = glow * 16
    ctx.fill()
    ctx.shadowBlur = 0
  }
  ctx.restore()
}

function drawWatermark(ctx) {
  ctx.save()
  ctx.fillStyle = 'rgba(9,20,38,0.62)'
  ctx.strokeStyle = 'rgba(103,232,249,0.28)'
  ctx.lineWidth = 1.2
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath()
    ctx.roundRect(18, 126, 146, 36, 18)
    ctx.fill()
    ctx.stroke()
  } else {
    ctx.fillRect(18, 126, 146, 36)
  }
  drawBiopadMark(ctx, 38, 144, 22, { glow: 0.35, alpha: 0.95 })
  ctx.direction = 'ltr'
  ctx.textAlign = 'left'
  ctx.font = 'bold 14px ui-sans-serif, system-ui, sans-serif'
  ctx.fillStyle = 'rgba(224,242,254,0.92)'
  ctx.fillText('@biopadto', 56, 149)
  ctx.restore()
}

export function drawBiopadOutro(ctx, progress) {
  const p = clamp01(progress)
  const W = 540
  const H = 960
  const cx = W / 2
  const cy = H * 0.44

  // Background deep obsidian-navy gradient
  if (typeof ctx.createRadialGradient === 'function') {
    const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 560)
    bg.addColorStop(0, '#0f2547')
    bg.addColorStop(.55, '#091426')
    bg.addColorStop(1, '#040914')
    ctx.fillStyle = bg
  } else {
    ctx.fillStyle = '#091426'
  }
  ctx.fillRect(0, 0, W, H)

  // Phase 1 (0.00..0.34): Logo draws in | Phase 2 (0.30..0.72): @biopadto reveal | Phase 3 (0.72..1.00): Retract & close
  const openArc = easeOutCubic(p / 0.32)
  const openSmile = easeOutCubic((p - 0.05) / 0.27)
  const openDot = p < 0.24 ? 0 : easeOutBack((p - 0.24) / 0.12)

  const closeT = p > 0.72 ? easeInCubic((p - 0.72) / 0.28) : 0
  const closeDot = p > 0.72 ? clamp01(1 - easeInCubic((p - 0.72) / 0.14)) : 1
  const closeArcStart = p > 0.76 ? easeInCubic((p - 0.76) / 0.24) : 0
  const closeSmileStart = p > 0.74 ? easeInCubic((p - 0.74) / 0.22) : 0

  const pulse = p > 0.34 && p < 0.72 ? 1 + 0.035 * Math.sin(((p - 0.34) / 0.38) * Math.PI * 2) : 1
  const logoScale = (0.86 + 0.14 * openArc) * (1 - 0.16 * closeT) * pulse
  const glow = Math.sin(clamp01(p / 0.85) * Math.PI) * (1 - closeT)

  // Expanding biometric ring behind logo during open/hold
  if (p > 0.12 && p < 0.82) {
    const ringT = clamp01((p - 0.12) / 0.65)
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, 78 + ringT * 68, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(103,232,249,${(0.28 * (1 - ringT) * (1 - closeT)).toFixed(3)})`
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()
  }

  drawBiopadMark(ctx, cx, cy, 152 * logoScale, {
    outerStart: closeArcStart,
    outerEnd: openArc,
    smileStart: closeSmileStart,
    smileEnd: openSmile,
    dotScale: openDot * closeDot,
    glow,
    alpha: 1 - closeT * 0.85,
  })

  // Brand name "بیوپاد" + handle "@biopadto"
  const textIn = easeOutCubic((p - 0.28) / 0.16)
  const textOut = p > 0.68 ? 1 - easeInCubic((p - 0.68) / 0.16) : 1
  const textAlpha = textIn * textOut

  if (textAlpha > 0.01) {
    const slideY = (1 - textIn) * 22 + (1 - textOut) * 16
    ctx.save()
    ctx.globalAlpha = textAlpha
    const fontFamily = typeof document !== 'undefined' && document.body
      ? getComputedStyle(document.body).fontFamily
      : 'sans-serif'

    ctx.direction = RTL_LANGS.has(getLang()) ? 'rtl' : 'ltr'
    ctx.textAlign = 'center'
    ctx.font = '900 38px ' + fontFamily
    ctx.fillStyle = '#f8fafc'
    ctx.fillText(t('BioPad'), cx, cy + 132 + slideY)

    // @biopadto pill with subtle shimmer sweep
    const pillW = 228
    const pillH = 48
    const px = cx - pillW / 2
    const py = cy + 158 + slideY
    ctx.fillStyle = 'rgba(56,189,248,0.14)'
    ctx.strokeStyle = 'rgba(103,232,249,0.52)'
    ctx.lineWidth = 1.6
    if (typeof ctx.roundRect === 'function') {
      ctx.beginPath()
      ctx.roundRect(px, py, pillW, pillH, 24)
      ctx.fill()
      ctx.stroke()
    } else {
      ctx.fillRect(px, py, pillW, pillH)
    }

    ctx.direction = 'ltr'
    ctx.textAlign = 'center'
    ctx.font = 'bold 24px ui-sans-serif, system-ui, sans-serif'
    ctx.fillStyle = '#67e8f9'
    ctx.fillText('@biopadto', cx, py + 32)
    ctx.restore()
  }
}

export function setCaption(clip) {
  if (clip.summary.overlayOnly) {
    return clip.duration
      ? t('Clip duration · {0} sec', Math.max(1, Math.round(clip.duration / 1000)))
      : t('Exercise muscle map')
  }
  const count = clip.summary.correctedReps ?? clip.summary.completedSec ?? clip.summary.completedReps
  const side = clip.side ? ' ' + (clip.side === 'L' ? t('Left') : t('Right')) : ''
  const unit = clip.summary.isTimed ? t('sec') : t('reps')
  return t('Set {0}{1} · {2} {3}', clip.index + 1, side, count, unit)
}

export async function muscleCard(clips, body) {
  const geometry = (await import('@domains/exercises/lib/body-paths.js')).default
  const shape = geometry[body] || geometry.male
  const primary = [...new Set(clips.flatMap(clip => clip.primary))]
  const secondary = [...new Set(clips.flatMap(clip => clip.secondary))].filter(key => !primary.includes(key))
  const levels = {}
  for (const key of secondary) levels[key] = 1
  for (const key of primary) levels[key] = 2
  const canvas = document.createElement('canvas')
  canvas.width = 540
  canvas.height = 960
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#091426'
  ctx.fillRect(0, 0, 540, 960)
  drawBiopadMark(ctx, 270, 62, 48, { glow: 0.45 })
  label(ctx, t('BioPad'), 112, 22, '#67e8f9')
  label(ctx, clips.length === 1 ? clips[0].title : t('Workout summary'), 156, 32)
  label(ctx, clips.length === 1 ? setCaption(clips[0]) : t('{0} selected clips', clips.length), 198, 22)
  for (const [index, view] of [shape.front, shape.back].entries()) {
    const w = Math.min(216, 440 / viewAspect(view))
    drawView(ctx, view, { x: 150 + index * 240 - w / 2, y: 242, w, h: w * viewAspect(view) },
      levels, { sil: '#42536b', levels: ['#53657e', '#53d9e7', '#ff7059'] })
  }
  if (primary.length) label(ctx, t('Primary muscles · {0}', muscleNames(primary)), 762, 26, '#ff9179')
  if (secondary.length) label(ctx, t('Helper · {0}', muscleNames(secondary)), 825, 23, '#67e8f9')
  ctx.save()
  ctx.direction = 'ltr'
  ctx.textAlign = 'center'
  ctx.font = 'bold 20px ui-sans-serif, system-ui, sans-serif'
  ctx.fillStyle = 'rgba(103,232,249,0.78)'
  ctx.fillText('@biopadto', 270, 908)
  ctx.restore()
  return canvas
}

function drawReferencePip(ctx, refVideo) {
  if (!refVideo || refVideo.readyState < 2 || !refVideo.videoWidth || !refVideo.videoHeight) return
  const size = 118
  const x = 540 - 18 - size
  const y = 126
  const radius = 16
  ctx.save()
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, size, size, radius)
  } else {
    ctx.rect(x, y, size, size)
  }
  ctx.fillStyle = 'rgba(2,6,23,0.88)'
  ctx.fill()
  ctx.save()
  ctx.clip()
  const scale = Math.min(size / refVideo.videoWidth, size / refVideo.videoHeight)
  const dw = refVideo.videoWidth * scale
  const dh = refVideo.videoHeight * scale
  ctx.drawImage(refVideo, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh)
  ctx.restore()
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.restore()
}

function playClip(clip, ctx, signal, progress, defaultBody = 'male') {
  const video = document.createElement('video')
  video.playsInline = true
  video.muted = true
  const url = URL.createObjectURL(clip.blob)
  let refVideo = null
  const validRef = /^[a-z0-9_-]+\.mp4$/i.test(clip.referenceClip || '') ? clip.referenceClip : null
  if (validRef) {
    refVideo = document.createElement('video')
    refVideo.playsInline = true
    refVideo.muted = true
    refVideo.loop = true
    refVideo.crossOrigin = 'anonymous'
    refVideo.src = `exercise-media/clip/${validRef}`
    refVideo.play().catch(() => {})
  }
  let frame
  let cursor = 0
  let lastTime = -1
  let changed = performance.now()
  return new Promise((resolve, reject) => {
    signal.onabort = () => reject(signal.reason)
    video.onended = resolve
    video.onerror = () => reject(new Error('Playback failed'))
    video.src = url
    function paint() {
      try {
        const ms = video.currentTime * 1000
        if (ms !== lastTime) changed = performance.now()
        if (performance.now() - changed > 8000) throw new Error('Playback stalled')
        lastTime = ms
        while (cursor + 1 < clip.samples.length && clip.samples[cursor + 1].time <= ms) cursor++
        const sample = clip.samples[cursor]
        const scale = Math.min(540 / video.videoWidth, 960 / video.videoHeight)
        const w = video.videoWidth * scale
        const h = video.videoHeight * scale
        ctx.fillStyle = '#091426'
        ctx.fillRect(0, 0, 540, 960)
        ctx.save()
        ctx.translate((540 - w) / 2, (960 - h) / 2)
        ctx.scale(scale, scale)
        if (clip.mirrored) {
          ctx.translate(video.videoWidth, 0)
          ctx.scale(-1, 1)
        }
        ctx.drawImage(video, 0, 0)
        if (sample && ms >= sample.time && ms - sample.time < 300) {
          const finish = clip.reduced ? 0 : Math.max(0, 1 - Math.abs(clip.duration - ms - 120) / 200)
          const secondaryKeys = clip.showSecondary ? (clip.secondary || []) : []
          drawMuscles(ctx, sample, visibleTargets(clip), sample.overlaySide ?? clip.side, false, Math.max(sample.pulse, finish), video, clip.body || defaultBody, secondaryKeys, clip.athleteProfile)
        }
        ctx.restore()
        ctx.fillStyle = 'rgba(5,14,30,.78)'
        ctx.fillRect(0, 0, 540, 112)
        ctx.fillRect(0, 866, 540, 94)
        label(ctx, clip.title, 48, 28)
        label(ctx, muscleNames(visibleTargets(clip)), 89, 22, '#ff9179')
        label(ctx, setCaption(clip), 924, 27)
        drawWatermark(ctx)
        drawReferencePip(ctx, refVideo)
        progress(Math.min(1, ms / Math.max(1, clip.duration)))
        frame = requestAnimationFrame(paint)
      } catch (error) { reject(error) }
    }
    video.play().then(() => { if (!signal.aborted) paint() }, reject)
  }).finally(() => {
    signal.onabort = null
    cancelAnimationFrame(frame)
    video.pause()
    video.removeAttribute('src')
    video.load()
    if (refVideo) {
      refVideo.pause()
      refVideo.removeAttribute('src')
      refVideo.load()
    }
    URL.revokeObjectURL(url)
  })
}

export async function renderClips(clips, body, signal, progress) {
  const effectiveBody = clips[0]?.body || body || 'male'
  const card = await muscleCard(clips, effectiveBody)
  signal.throwIfAborted()
  const canvas = document.createElement('canvas')
  canvas.width = 540
  canvas.height = 960
  const ctx = canvas.getContext('2d')
  const stream = canvas.captureStream(25)
  let output
  try {
    output = recordStream(stream)
    const run = async () => {
      for (const [index, clip] of clips.entries()) {
        signal.throwIfAborted()
        await playClip(clip, ctx, signal, fraction => progress(Math.floor((index + fraction) / clips.length * 75)), effectiveBody)
      }
      for (let i = 0; i < 12; i++) {
        signal.throwIfAborted()
        ctx.drawImage(card, 0, 0)
        progress(75 + Math.floor((i / 12) * 10))
        await new Promise(resolve => setTimeout(resolve, 100))
      }
      // Biopad motion outro: logo draws in → reveals @biopadto → logo retracts & closes (~2.4s @ 25fps)
      const outroFrames = 60
      for (let f = 0; f <= outroFrames; f++) {
        signal.throwIfAborted()
        drawBiopadOutro(ctx, f / outroFrames)
        progress(85 + Math.floor((f / outroFrames) * 14))
        await new Promise(resolve => setTimeout(resolve, 40))
      }
      output.stop()
      return output.result
    }
    return await Promise.race([run(), output.result])
  } finally {
    output?.stop()
    stream.getTracks().forEach(track => track.stop())
  }
}

export async function sendMedia(blob, save = false) {
  const type = blob.type.split(';')[0]
  const name = 'biopad-' + Date.now() + '.' + type.split('/')[1]
  if (MOBILE) return shareExportBlob(blob, name)
  const file = new File([blob], name, { type })
  if (!save && navigator.canShare?.({ files: [file] })) {
    return navigator.share({ files: [file], title: t('BioPad') })
  }
  const link = document.createElement('a')
  link.download = name
  link.href = URL.createObjectURL(blob)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
