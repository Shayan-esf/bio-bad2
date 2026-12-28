// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import StreakMilestonesView from '@views/today/StreakMilestonesView.jsx'
import { useStore } from '@store/core/useStore.js'
import { isoOf } from '@shared/lib/i18n/format.js'
import { setLang } from '@shared/lib/i18n/i18n.js'

vi.mock('@shared/lib/i18n/i18n.js', async importOriginal => {
  const actual = await importOriginal()
  return {
    ...actual,
    baseLang: () => 'fa',
    getLang: () => 'fa',
  }
})

let root, host
globalThis.IS_REACT_ACT_ENVIRONMENT = true

beforeAll(async () => {
  await setLang('fa')
})
afterAll(async () => {
  await setLang('en')
})

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  root = null
  host = null
})

describe('StreakMilestonesView', () => {
  beforeEach(() => {
    const today = new Date()
    const workouts = [0, 2, 4, 6].map(offset => {
      const d = new Date(today)
      d.setDate(today.getDate() - offset)
      return {
        id: `w-${offset}`,
        d: isoOf(d),
        start: d.getTime() - 2400000,
        end: d.getTime(),
        vol: 3200,
        entries: [{ id: 'bench', sets: [{ w: 80, r: 10, done: true }] }],
      }
    })
    useStore.setState({
      S: {
        ...useStore.getState().S,
        lang: 'fa',
        unit: 'kg',
        workouts,
        routines: [{ id: 'r1', name: 'Push', ex: [] }],
        profile: { fullName: 'شایان', seenMedals: [], pinnedMedals: [] },
      },
      user: { name: 'شایان' },
    })
  })

  it('renders 3D hero badge, stats, GitHub heatmap, freeze rules, 12 milestones, and medals shelf', () => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/streak']}>
          <StreakMilestonesView />
        </MemoryRouter>
      )
    })

    const txt = host.textContent
    expect(txt).toContain('پیوستگی و نشان‌ها')
    expect(txt).toContain('جلسه پیوسته')
    expect(txt).toContain('جلسه در این ماه')
    expect(txt).toContain('جلسه در امسال')
    expect(txt).toContain('تقویم پیوستگی تمرین')
    expect(txt).toContain('فریز پیوستگی و قوانین زنجیره')
    expect(txt).toContain('نشان‌های ردهٔ پیوستگی')
    expect(txt).toContain('مدال‌ها و افتخارات')
    expect(txt).toContain('گام اول')
    expect(txt).toContain('تالار مشاهیر')
    expect(host.querySelectorAll('.hm-grid .hm-c').length).toBeGreaterThan(300)
  })

  it('opens the streak share studio from the sub-page header', () => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/streak']}>
          <StreakMilestonesView />
        </MemoryRouter>
      )
    })

    const shareButton = host.querySelector('.sp-nav button[aria-label="ساخت و اشتراک‌گذاری کارت پیوستگی"]')
    expect(shareButton).toBeTruthy()
    act(() => shareButton.click())

    const studio = host.querySelector('[aria-labelledby="share-studio-title"]')
    expect(studio.querySelector('canvas')).toBeTruthy()
    const calendarLayer = [...studio.querySelectorAll('button[aria-pressed]')].find(button => button.textContent === 'تقویم پیوستگی')
    const awardsLayer = [...studio.querySelectorAll('button[aria-pressed]')].find(button => button.textContent === 'مدال‌های افتخار')
    expect(calendarLayer?.getAttribute('aria-pressed')).toBe('true')
    expect(awardsLayer?.getAttribute('aria-pressed')).toBe('true')
    expect(studio.querySelector('textarea')).toBeTruthy()
    expect(studio.querySelector('button[aria-label="اشتراک‌گذاری تصویر"]')).toBeTruthy()
    act(() => studio.querySelector('button[aria-label="بستن"]').click())
    expect(host.querySelector('[aria-labelledby="share-studio-title"]')).toBeNull()
  })

  it('opens the awards gallery modal from the medals shelf and previews a 3D milestone tier on click', () => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/streak']}>
          <StreakMilestonesView />
        </MemoryRouter>
      )
    })

    const seeAllBtn = [...host.querySelectorAll('button')].find(b => b.textContent.trim() === 'مشاهده همه')
    expect(seeAllBtn).toBeTruthy()
    act(() => seeAllBtn.click())
    expect(document.body.textContent).toContain('تالار افتخارات بیوپاد')

    const closeBtn = [...document.body.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'بستن')
    act(() => closeBtn.click())

    const firstStepCard = [...host.querySelectorAll('button')].find(b => b.textContent.includes('گام اول') && b.textContent.includes('۳ جلسه'))
    expect(firstStepCard).toBeTruthy()
    act(() => firstStepCard.click())
    expect(document.body.textContent).toContain('این رده را باز کرده‌اید')
  })

  it.each([
    ['گام اول', 'first_step', 1],
    ['استمرار ۷تایی', 'streak_7', 2],
  ])('previews %s with its raised flame faces', (title, assetId, faceCount) => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/streak']}>
          <StreakMilestonesView />
        </MemoryRouter>
      )
    })

    const tier = [...host.querySelectorAll('button[aria-haspopup="dialog"]')]
      .find(button => button.textContent.includes(title))
    expect(tier).toBeTruthy()
    act(() => tier.click())

    const badge = document.body.querySelector('[role="dialog"] [role="img"]')
    const texturedFaces = [...badge.querySelectorAll('div[style*="clip-path"]')]
      .filter(face => face.style.backgroundImage.includes(`/streak-badges/medallions/${assetId}.webp`))
    expect(texturedFaces).toHaveLength(faceCount)
    expect(new Set(texturedFaces.map(face => face.style.transform)).size).toBe(faceCount)
  })
})
