import { useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'

// Only the selected headline and its unit leave the widget. Keep history and user details private.
async function drawPoster(canvas, card, title, isFa) {
  const value = card.querySelector('.hc-number').textContent
  const unit = card.querySelector('.hc-unit')?.textContent || ''
  const accent = getComputedStyle(card).getPropertyValue('--hc-accent').trim()
  const font = getComputedStyle(card).fontFamily
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#0b1226'
  ctx.fillRect(0, 0, 1080, 1350)
  const light = ctx.createRadialGradient(900, 100, 0, 900, 100, 1080)
  light.addColorStop(0, accent + '88')
  light.addColorStop(1, accent + '00')
  ctx.fillStyle = light
  ctx.fillRect(0, 0, 1080, 1350)
  ctx.translate(540, 675)
  const art = card.querySelector('[data-art]')
  const variant = card.dataset.healthVariant
  if (art) {
    const svg = art.cloneNode(true)
    const { width, height } = art.viewBox.baseVal
    svg.setAttribute('width', width * 4)
    svg.setAttribute('height', height * 4)
    const picture = new Image()
    picture.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(new XMLSerializer().serializeToString(svg))
    await picture.decode()
    const w = variant === 'steps' ? 1080 : 320
    ctx.drawImage(
      picture,
      -w / 2,
      variant === 'steps' ? 675 - (w * height) / width : 104,
      w,
      (w * height) / width
    )
  } else {
    const symbol = {
      pressure: 'M-190 45H-94L-52 -47L0 96L43 -68L79 45H190',
      heart: 'M0 100 C-320 -74 -70 -163 0 -52 C70 -163 320 -74 0 100Z',
      temperature: 'M-184 0H184M-126 -30V30M0 -46V46M126 -30V30',
      body: 'M-194 35 Q0 -95 194 35 M0 -30V45 M-110 -12L-97 20 M110 -12L97 20',
    }[variant]
    if (symbol) {
      ctx.save()
      ctx.translate(0, 265)
      ctx.strokeStyle = accent
      ctx.lineWidth = 18
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.stroke(new Path2D(symbol))
      ctx.restore()
    }
  }
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  function line(text, y, size, color, rtl = false) {
    ctx.direction = rtl ? 'rtl' : 'ltr'
    ctx.font = '800 ' + size + 'px ' + font
    ctx.fillStyle = color
    ctx.fillText(text, 0, y, 750)
  }
  const heading =
    variant === 'heart' && card.querySelector('[data-average="true"]')
      ? isFa
        ? 'میانگین ضربان قلب'
        : 'Average heart rate'
      : variant === 'temperature'
      ? card.querySelector('.hc-caption')?.textContent || title
      : title
  line(heading, -352, 62, '#ffffff', isFa)
  line(value, -175, 166, '#ffffff')
  line(unit, -32, 48, '#dce5ff', isFa)
  line('BioPad', variant === 'steps' ? 190 : 562, 44, '#ffffff')
  if (card.closest('[data-demo="true"]'))
    line(isFa ? 'دادهٔ نمونه' : 'Sample data', -560, 42, '#ffffff', isFa)
}

export default function HealthShare({ title, isFa }) {
  const dialog = useRef(null)
  const canvas = useRef(null)
  const [file, setFile] = useState(null)
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const label = (isFa ? 'اشتراک‌گذاری ' : 'Share ') + title

  async function preview(event) {
    event.stopPropagation()
    const card = event.currentTarget.closest('article')
    setError(false)
    setFile(null)
    dialog.current.showModal()
    try {
      const node = canvas.current
      node.width = 1080
      await drawPoster(node, card, title, isFa)
      const blob = await new Promise((resolve) => node.toBlob(resolve))
      if (!blob) throw new Error()
      setFile(new File([blob], 'health.png', { type: 'image/png' }))
    } catch {
      setError(true)
    }
  }

  async function send() {
    setBusy(true)
    setError(false)
    try {
      const { MOBILE, shareExportBlob } = await import('@app/lib/mobile.js')
      if (MOBILE) await shareExportBlob(file, file.name)
      else if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title })
      } else {
        const link = document.createElement('a')
        link.href = URL.createObjectURL(file)
        link.download = file.name
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 30000)
      }
      dialog.current?.close()
    } catch (e) {
      if (e.name !== 'AbortError' && !/cancel/i.test(e.message)) setError(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button type="button" className="hc-share" aria-label={label} onClick={preview}>
        <Icon name="share" size={19} />
      </button>
      <dialog
        ref={dialog}
        className="hc-preview"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        onClose={() => setFile(null)}
      >
        <canvas ref={canvas} width="1080" height="1350" aria-label={label} />
        {error && <p role="alert">{isFa ? 'اشتراک‌گذاری انجام نشد' : 'Could not share image'}</p>}
        <footer>
          <button type="button" disabled={!file || busy} onClick={send}>
            {isFa ? 'اشتراک یا ذخیرهٔ تصویر' : 'Share or save image'}
          </button>
          <button type="button" onClick={() => dialog.current.close()}>
            {isFa ? 'بستن' : 'Close'}
          </button>
        </footer>
      </dialog>
    </>
  )
}
