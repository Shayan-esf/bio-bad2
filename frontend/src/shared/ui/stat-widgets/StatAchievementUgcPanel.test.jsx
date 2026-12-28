// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { buildWidgetAchievement } from './widget-tiers.js'
import { UGC_STORAGE_KEY, loadUgcEntries } from '../share/ugc-store.js'
import StatAchievementUgcPanel from './StatAchievementUgcPanel.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

const stages = [
  { id: 's1', tier: 'iron', min: 0, epithetFa: 'راه‌اندازی', epithetEn: 'Ramp-up' },
  { id: 's2', tier: 'bronze', min: 4, epithetFa: 'ریتم پایه', epithetEn: 'Baseline' },
  { id: 's3', tier: 'silver', min: 8, epithetFa: 'ریتم پایدار', epithetEn: 'Steady' },
  { id: 's4', tier: 'gold', min: 12, epithetFa: 'شتاب طلایی', epithetEn: 'Golden' },
  { id: 's5', tier: 'diamond', min: 16, epithetFa: 'چگالی الماسی', epithetEn: 'Diamond' },
]

const achievement = {
  ...buildWidgetAchievement({ statKey: 'month', value: 10, stages, unitFa: 'جلسه', isFa: true }),
  basis: '۱۰ جلسه ثبت‌شده در ماه جاری',
}

const render = (props = {}) => {
  act(() => {
    root.render(
      <StatAchievementUgcPanel
        scope="activity"
        achievement={achievement}
        metricLabel="جلسات ماه جاری"
        valueText="۱۰"
        unitText="جلسه در این ماه"
        isFa
        {...props}
      />
    )
  })
}

const buttonByText = (text) => Array.from(host.querySelectorAll('button')).find((b) => b.textContent?.trim() === text)

const typeNote = (value) => {
  const area = host.querySelector('textarea')
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set
  act(() => {
    setter.call(area, value)
    area.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

beforeEach(async () => {
  await setLang('fa')
  localStorage.clear()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(async () => {
  act(() => root.unmount())
  host.remove()
  await setLang('en')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('StatAchievementUgcPanel', () => {
  it('opens with a composer, five stamps and the four export actions', () => {
    render()
    expect(host.querySelector('textarea')).toBeTruthy()
    expect(host.textContent).toContain('ثبت دستاورد من')
    expect(host.textContent).toContain('۰ ثبت برای این شاخص')
    expect(host.querySelectorAll('button[aria-pressed]')).toHaveLength(7) // 5 stamps + 2 card themes
    for (const label of ['ذخیره', 'کارت', 'متن', 'اشتراک‌گذاری']) {
      expect(buttonByText(label), label).toBeTruthy()
    }
  })

  it('counts the note against the limit', () => {
    render()
    const note = 'این ماه را با ده جلسه بستم'
    typeNote(note)
    expect(host.textContent).toContain(`${toPersianDigits(note.length)}/${toPersianDigits(240)}`)
  })

  it('refuses an empty entry and says why', () => {
    render()
    act(() => buttonByText('ذخیره').click())
    expect(host.textContent).toContain('یک یادداشت بنویس یا عکس اضافه کن')
    expect(loadUgcEntries()).toHaveLength(0)
  })

  it('saves a note against the current stage and lists it in the timeline', () => {
    render()
    typeNote('ده جلسه، بدون یک روز غیبت')
    act(() => buttonByText('ذخیره').click())

    const stored = JSON.parse(localStorage.getItem(UGC_STORAGE_KEY))
    expect(stored).toHaveLength(1)
    expect(stored[0]).toMatchObject({ scope: 'activity', statKey: 'month', tierId: 'silver', stageId: 's3', note: 'ده جلسه، بدون یک روز غیبت' })
    expect(host.textContent).toContain('دستاورد ثبت شد')
    expect(host.textContent).toContain('گاه‌شمار دستاوردهای این شاخص')
    expect(host.textContent).toContain('ده جلسه، بدون یک روز غیبت')
    expect(host.textContent).toContain('۱ ثبت برای این شاخص')
  })

  it('deletes an entry from the timeline and from storage', () => {
    render()
    typeNote('ثبت آزمایشی')
    act(() => buttonByText('ذخیره').click())
    const remove = host.querySelector('button[aria-label="حذف این ثبت"]')
    expect(remove).toBeTruthy()
    act(() => remove.click())
    expect(loadUgcEntries()).toHaveLength(0)
    expect(host.textContent).toContain('ثبت حذف شد')
    expect(host.textContent).not.toContain('گاه‌شمار دستاوردهای این شاخص')
  })

  it('copies a share text carrying the stage and the note', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    try {
      render()
      typeNote('ده جلسه پشت سر هم')
      await act(async () => { buttonByText('متن').click() })
      expect(writeText).toHaveBeenCalledTimes(1)
      const text = writeText.mock.calls[0][0]
      expect(text).toContain('نقره')
      expect(text).toContain('جلسات ماه جاری')
      expect(text).toContain('ده جلسه پشت سر هم')
      expect(host.textContent).toContain('متن دستاورد کپی شد')
    } finally {
      if (original) Object.defineProperty(navigator, 'clipboard', original)
      else delete navigator.clipboard
    }
  })

  it('degrades to a message when the browser cannot build the card image', async () => {
    render()
    typeNote('کارت تصویری')
    await act(async () => { buttonByText('کارت').click() })
    expect(host.textContent).toContain('ساخت تصویر در این مرورگر ممکن نشد')
  })

  it('renders nothing without an achievement', () => {
    render({ achievement: null })
    expect(host.innerHTML).toBe('')
  })
})