// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import React from 'react'
import { renderToString } from 'react-dom/server'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { normalizeCareerTimeline } from '@domains/coaching/lib/coach-career.js'
import { CoachCareerTimeline } from '@domains/coaching/features/profile/sections/CoachCareerTimeline.jsx'

beforeEach(async () => { await setLang('fa') })
afterEach(async () => { await setLang('en') })

describe('coach-career lib (normalizeCareerTimeline)', () => {
  it('normalizes custom career timeline items', () => {
    const rawCoach = {
      careerTimeline: [
        {
          id: 'test_1',
          club: 'باشگاه اکسیر',
          role: 'سر‌مربی بدنسازی',
          period: '۱۴۰۱ - اکنون',
          isCurrent: true,
          location: 'تهران، سعادت‌آباد',
          description: 'مدیریت و آموزش ورزشکاران نخبه',
          highlights: ['کسب مدال طلا'],
        },
        {
          club: 'باشگاه تندیس',
          role: 'مربی فیتنس',
          period: '۱۳۹۹ - ۱۴۰۱',
        },
      ],
    }

    const normalized = normalizeCareerTimeline(rawCoach, true)
    expect(normalized).toHaveLength(2)
    expect(normalized[0].id).toBe('test_1')
    expect(normalized[0].club).toBe('باشگاه اکسیر')
    expect(normalized[0].isCurrent).toBe(true)
    expect(normalized[0].highlights).toEqual(['کسب مدال طلا'])

    expect(normalized[1].id).toBe('career_2')
    expect(normalized[1].club).toBe('باشگاه تندیس')
    expect(normalized[1].isCurrent).toBe(false)
    expect(normalized[1].highlights).toEqual([])
  })

  it('generates fallback timeline based on coach category', () => {
    const correctiveCoach = { category: 'corrective', experienceYears: 6 }
    const resCorrective = normalizeCareerTimeline(correctiveCoach, true)
    expect(resCorrective.length).toBeGreaterThanOrEqual(3)
    expect(resCorrective[0].isCurrent).toBe(true)
    expect(resCorrective[0].club).toContain('پالادیوم')

    const bbCoach = { category: 'bodybuilding', experienceYears: 8 }
    const resBb = normalizeCareerTimeline(bbCoach, true)
    expect(resBb.length).toBeGreaterThanOrEqual(3)
    expect(resBb[0].club).toContain('چامپ')

    const cfCoach = { category: 'crossfit', experienceYears: 10 }
    const resCf = normalizeCareerTimeline(cfCoach, true)
    expect(resCf.length).toBeGreaterThanOrEqual(3)
    expect(resCf[0].club).toContain('انقلاب')
  })

  it('handles empty coach input safely', () => {
    const res = normalizeCareerTimeline({}, false)
    expect(Array.isArray(res)).toBe(true)
    expect(res.length).toBeGreaterThan(0)
  })
})

describe('CoachCareerTimeline Component', () => {
  const mockCoach = {
    name: 'استاد علی امینی',
    experienceYears: 8,
    category: 'crossfit',
    careerTimeline: [
      {
        id: 'c_1',
        club: 'مجموعه ورزشی انقلاب',
        role: 'سرمربی ارشد کراس‌فیت',
        period: '۱۴۰۲ - اکنون',
        isCurrent: true,
        location: 'تهران، خیابان سئول',
        description: 'هدایت کلاس‌های قهرمانی',
        highlights: ['مدال طلای کشوری'],
      },
      {
        id: 'c_2',
        club: 'باشگاه اکسیژن پرو',
        role: 'مربی بدنسازی',
        period: '۱۴۰۰ - ۱۴۰۲',
        isCurrent: false,
        location: 'تهران، زعفرانیه',
      },
      {
        id: 'c_3',
        club: 'باشگاه هیربد',
        role: 'مربی فیتنس عمومی',
        period: '۱۳۹۸ - ۱۴۰۰',
        isCurrent: false,
      },
    ],
  }

  it('renders summary badges and top timeline items', () => {
    const html = renderToString(
      <CoachCareerTimeline coach={mockCoach} timeline={mockCoach.careerTimeline} isFa={true} />
    )

    expect(html).toContain('مسیر حرفه‌ای و فعالیت در باشگاه‌ها')
    expect(html).toContain('مجموعه ورزشی انقلاب')
    expect(html).toContain('باشگاه اکسیژن پرو')
    // In collapsed state, 3rd item should not be in the initial 2 visible items
    expect(html).not.toContain('باشگاه هیربد')
    expect(html).toContain('مشاهده تمام مسیر حرفه‌ای')
    expect(html).toContain('همکاری جاری')
  })

  it('renders full items when initialExpanded is true', () => {
    const html = renderToString(
      <CoachCareerTimeline
        coach={mockCoach}
        timeline={mockCoach.careerTimeline}
        isFa={true}
        initialExpanded={true}
      />
    )

    expect(html).toContain('مجموعه ورزشی انقلاب')
    expect(html).toContain('باشگاه اکسیژن پرو')
    expect(html).toContain('باشگاه هیربد')
    expect(html).toContain('نمایش خلاصه سوابق')
  })

  it('renders CoachCareerTimelineTab correctly in coach panel', async () => {
    const { default: CoachCareerTimelineTab } = await import('@domains/coaching/features/profile/components/CoachCareerTimelineTab.jsx')
    const html = renderToString(
      <CoachCareerTimelineTab
        careerTimeline={mockCoach.careerTimeline}
        isCareerFormOpen={false}
      />
    )
    expect(html).toContain('مسیر حرفه‌ای و سوابق باشگاهی مربی')
    expect(html).toContain('مجموعه ورزشی انقلاب')
    expect(html).toContain('سرمربی ارشد کراس‌فیت')
    expect(html).toContain('هم‌اکنون فعال')
  })
})
