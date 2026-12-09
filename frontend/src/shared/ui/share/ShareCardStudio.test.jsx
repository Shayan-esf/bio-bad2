// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { SHARE_FORMATS, SHARE_LAYERS, SHARE_THEMES } from './share-card-model.js'
import { UGC_STORAGE_KEY, loadUgcEntries } from './ugc-store.js'
import ShareCardStudio from './ShareCardStudio.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

// happy-dom has no 2D context, so the canvas is stood in for by the real layout engine: the
// studio still receives the same layout object the browser would hand it, shed layers included.
const paint = { fail: false, blob: null }
const native = vi.hoisted(() => ({ enabled: false, share: vi.fn() }))
vi.mock('@app/lib/mobile.js', async (importOriginal) => ({
  ...await importOriginal(),
  get MOBILE() { return native.enabled },
  shareExportBlob: native.share,
}))
vi.mock('./share-card-canvas.js', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    paintShareCard: async (canvas, card, opts = {}) => (
      paint.fail ? null : { width: 540, height: 960, layout: actual.computeShareLayout(card, opts.formatId) }
    ),
    renderShareCardBlob: async () => paint.blob,
  }
})

let host, root

const card = {
  kind: 'weight',
  scope: 'weight',
  statKey: 'trend',
  title: 'روند وزن بدن',
  eyebrow: 'کارنامه وزن',
  hero: { label: 'وزن فعلی', value: '۷۸٫۴', unit: 'کیلوگرم', caption: '۴٫۲- کیلوگرم از شروع' },
  themeId: 'ember',
  formatId: 'story',
}

const dense = {
  ...card,
  metrics: Array.from({ length: 6 }, (_, i) => ({ label: `شاخص ${i}`, value: `${i}` })),
  chart: { type: 'bars', points: Array.from({ length: 12 }, (_, i) => ({ x: i, y: 4 + (i % 5) })) },
  achievement: { tierId: 'gold', stageLabel: 'طلا', epithet: 'پایدار', stageIndex: 3, stageCount: 5, percent: 74, nextHint: 'یک قدم تا الماس' },
  quote: 'برنامهٔ خوب حدس نیست؛ حجم قابل اندازه‌گیری است و هر هفته قابل بازبینی.',
  basis: '۱۶۰ ست کاری در هفته · میانگین ۴٫۶ ست برای هر حرکت · بر پایهٔ ۲٫۵ دقیقه برای هر ست',
  note: 'این چرخه را با مربی بستم.',
  photo: 'data:image/jpeg;base64,AA',
}

const render = (props = {}) => {
  act(() => {
    root.render(<ShareCardStudio isOpen onClose={() => {}} card={card} {...props} />)
  })
}

const settle = async () => {
  await act(async () => { await new Promise((r) => setTimeout(r, 180)) })
}

const buttons = () => Array.from(host.querySelectorAll('button'))
const byText = (text) => buttons().find((b) => b.textContent?.trim() === text)
const byLabel = (label) => host.querySelector(`button[aria-label="${label}"]`)
const chip = (label) => buttons().find((b) => b.getAttribute('aria-pressed') !== null && b.textContent?.trim() === label)

const typeNote = (value) => {
  const area = host.querySelector('textarea')
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set
  act(() => {
    setter.call(area, value)
    area.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

beforeEach(() => {
  _setLangState('fa', null, null, null)
  localStorage.clear()
  paint.fail = false
  paint.blob = null
  native.enabled = false
  native.share.mockReset().mockResolvedValue(undefined)
  document.body.classList.remove('hide-tabbar')
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})

describe('ShareCardStudio', () => {
  it('passes the rendered PNG to native sharing on mobile', async () => {
    native.enabled = true
    paint.blob = new Blob(['image'], { type: 'image/png' })
    render()
    await settle()
    await act(async () => byLabel('اشتراک‌گذاری تصویر').click())
    expect(native.share).toHaveBeenCalledWith(paint.blob, expect.stringMatching(/\.png$/))
  })

  it('does not download an image after the browser share sheet is cancelled', async () => {
    paint.blob = new Blob(['image'], { type: 'image/png' })
    const share = vi.fn().mockRejectedValue(new DOMException('Dismissed', 'AbortError'))
    const download = vi.spyOn(HTMLAnchorElement.prototype, 'click')
    const previousShare = navigator.share
    const previousCanShare = navigator.canShare
    Object.defineProperties(navigator, {
      share: { configurable: true, value: share },
      canShare: { configurable: true, value: () => true },
    })
    try {
      render()
      await settle()
      await act(async () => byLabel('اشتراک‌گذاری تصویر').click())
      expect(share).toHaveBeenCalledOnce()
      expect(download).not.toHaveBeenCalled()
    } finally {
      Object.defineProperties(navigator, {
        share: { configurable: true, value: previousShare },
        canShare: { configurable: true, value: previousCanShare },
      })
    }
  })

  it('stays out of the DOM until it is opened', () => {
    act(() => { root.render(<ShareCardStudio isOpen={false} onClose={() => {}} card={card} />) })
    expect(host.innerHTML).toBe('')
  })

  it('opens on a live canvas with three frames, eight moods and seven layer switches', async () => {
    render()
    await settle()
    expect(host.querySelector('[role="dialog"]')).toBeTruthy()
    expect(host.querySelector('canvas')).toBeTruthy()
    expect(host.textContent).toContain('همان چیزی که می‌بینی، دانلود می‌شود')

    for (const f of SHARE_FORMATS) expect(host.textContent).toContain(f.labelFa)
    for (const t of SHARE_THEMES) expect(host.querySelector(`button[title="${t.nameFa}"]`), t.id).toBeTruthy()
    for (const l of SHARE_LAYERS) expect(chip(l.labelFa), l.id).toBeTruthy()
    expect(chip(SHARE_FORMATS[0].labelFa + SHARE_FORMATS[0].hintFa)?.getAttribute('aria-pressed')).toBe('true')
  })

  it('switches the frame and the mood live', async () => {
    render()
    await settle()
    const square = buttons().find((b) => b.textContent?.includes('مربع'))
    act(() => square.click())
    expect(square.getAttribute('aria-pressed')).toBe('true')
    expect(host.textContent).toContain('۱:۱ · کلاسیک')

    const mint = host.querySelector('button[title="نعنا"]')
    act(() => mint.click())
    expect(mint.getAttribute('aria-pressed')).toBe('true')

    act(() => byText('بعدی').click())
    expect(host.querySelector('button[title="آتش"]').getAttribute('aria-pressed')).toBe('true')
  })

  it('turns a layer off and back on', async () => {
    render({ card: dense })
    await settle()
    const metrics = chip('شاخص‌ها')
    expect(metrics.getAttribute('aria-pressed')).toBe('true')
    act(() => metrics.click())
    expect(chip('شاخص‌ها').getAttribute('aria-pressed')).toBe('false')
    act(() => chip('شاخص‌ها').click())
    expect(chip('شاخص‌ها').getAttribute('aria-pressed')).toBe('true')
  })

  it('names the layers a short frame had to shed, and clears the note when the frame is tall again', async () => {
    render({ card: dense })
    await settle()
    expect(host.textContent).not.toContain('در این قاب جا نشد')

    act(() => buttons().find((b) => b.textContent?.includes('مربع')).click())
    await settle()
    expect(host.textContent).toContain('در این قاب جا نشد')
    expect(host.textContent).toContain('قاب بلندتر همه را برمی‌گرداند')

    act(() => buttons().find((b) => b.textContent?.includes('استوری')).click())
    await settle()
    expect(host.textContent).not.toContain('در این قاب جا نشد')
  })

  it('counts the note, saves it against this report and lists it in the timeline', async () => {
    render()
    await settle()
    const note = 'چهار کیلو کمتر، بدون یک روز جا زدن'
    typeNote(note)
    expect(host.textContent).toContain(`${toPersianDigits(note.length)}/${toPersianDigits(240)}`)
    expect(chip('یادداشت من').getAttribute('aria-pressed')).toBe('true')

    act(() => byText('ثبت در گاه‌شمار').click())
    const stored = JSON.parse(localStorage.getItem(UGC_STORAGE_KEY))
    expect(stored).toHaveLength(1)
    expect(stored[0]).toMatchObject({ scope: 'weight', statKey: 'trend', kind: 'weight', themeId: 'ember', formatId: 'story', valueText: '۷۸٫۴' })
    expect(host.textContent).toContain('دستاورد در گاه‌شمار ثبت شد')
    expect(host.textContent).toContain('گاه‌شمار این کارنامه')
    expect(host.textContent).toContain(note)
  })

  it('keeps typing from re-enabling a note layer the athlete switched off', async () => {
    render()
    await settle()
    typeNote('نویس')
    expect(chip('یادداشت من').getAttribute('aria-pressed')).toBe('true')
    act(() => chip('یادداشت من').click())
    expect(chip('یادداشت من').getAttribute('aria-pressed')).toBe('false')
    typeNote('نویس ادامه‌دار')
    expect(chip('یادداشت من').getAttribute('aria-pressed')).toBe('false')
  })

  it('disables the layers this card has no data for instead of offering a dead switch', async () => {
    render()
    await settle()
    for (const label of ['نشان و مرحله', 'نمودار روند', 'شاخص‌ها', 'جملهٔ مربی', 'یادداشت من', 'عکس من']) {
      expect(chip(label).disabled, label).toBe(true)
    }
    expect(chip('هشتگ‌ها').disabled).toBe(false)
    typeNote('حالا یادداشت هست')
    expect(chip('یادداشت من').disabled).toBe(false)
  })

  it('refuses an empty entry and deletes a saved one', async () => {
    render()
    await settle()
    act(() => byText('ثبت در گاه‌شمار').click())
    expect(host.textContent).toContain('یک یادداشت بنویس یا عکس اضافه کن')
    expect(loadUgcEntries()).toHaveLength(0)

    typeNote('ثبت آزمایشی')
    act(() => byText('ثبت در گاه‌شمار').click())
    act(() => byLabel('حذف این ثبت').click())
    expect(loadUgcEntries()).toHaveLength(0)
    expect(host.textContent).toContain('ثبت حذف شد')
    expect(host.textContent).not.toContain('گاه‌شمار این کارنامه')
  })

  it('copies a caption carrying the hero, the tier and the athlete note', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    try {
      render({ card: dense })
      await settle()
      typeNote('این مسیر را خودم رفتم')
      await act(async () => { byText('کپی متن').click() })
      const text = writeText.mock.calls[0][0]
      expect(text).toContain('روند وزن بدن')
      expect(text).toContain('۷۸٫۴')
      expect(text).toContain('مرحله ۴ از ۵')
      expect(text).toContain('این مسیر را خودم رفتم')
      expect(host.textContent).toContain('متن کارت کپی شد')
    } finally {
      if (original) Object.defineProperty(navigator, 'clipboard', original)
      else delete navigator.clipboard
    }
  })

  it('says so instead of throwing when the browser cannot build the image', async () => {
    render()
    await settle()
    await act(async () => { byText('ذخیرهٔ تصویر کارت').click() })
    expect(host.textContent).toContain('ساخت تصویر در این مرورگر ممکن نشد')
    expect(byText('ذخیرهٔ تصویر کارت').disabled).toBe(false)
  })

  it('survives a browser with no canvas at all', async () => {
    paint.fail = true
    render({ card: dense })
    await settle()
    expect(host.querySelector('canvas')).toBeTruthy()
    expect(host.textContent).not.toContain('در این قاب جا نشد')
  })

  it('resets the composition and keeps a parent re-render from wiping it', async () => {
    render()
    await settle()
    typeNote('یادداشت من')
    act(() => buttons().find((b) => b.textContent?.includes('مربع')).click())

    render()
    expect(host.querySelector('textarea').value).toBe('یادداشت من')
    expect(buttons().find((b) => b.textContent?.includes('مربع')).getAttribute('aria-pressed')).toBe('true')

    act(() => byText('بازنشانی').click())
    expect(host.querySelector('textarea').value).toBe('')
    expect(chip(SHARE_FORMATS[0].labelFa + SHARE_FORMATS[0].hintFa).getAttribute('aria-pressed')).toBe('true')
    expect(host.textContent).toContain('کارت به حالت اول برگشت')
  })

  it('closes on Escape and on the backdrop, and leaves the tab bar as it found it', () => {
    const onClose = vi.fn()
    document.body.classList.add('hide-tabbar')
    render({ onClose })
    expect(document.body.classList.contains('hide-tabbar')).toBe(true)

    act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })) })
    expect(onClose).toHaveBeenCalledTimes(1)

    act(() => { host.querySelector('[role="dialog"]').click() })
    expect(onClose).toHaveBeenCalledTimes(2)

    act(() => root.unmount())
    root = createRoot(host)
    expect(document.body.classList.contains('hide-tabbar')).toBe(true)
  })

  it('shows an attached photo and lets the athlete take it off the card', async () => {
    render({ card: { ...card, photo: 'data:image/jpeg;base64,AA' } })
    await settle()
    expect(host.querySelector('img[alt="عکس پیوست کارت"]')).toBeTruthy()
    expect(chip('عکس من').getAttribute('aria-pressed')).toBe('true')
    act(() => byLabel('حذف عکس').click())
    expect(host.querySelector('img[alt="عکس پیوست کارت"]')).toBeNull()
    expect(chip('عکس من').getAttribute('aria-pressed')).toBe('false')
  })
})