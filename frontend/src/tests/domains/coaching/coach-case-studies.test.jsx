// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import React from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { CoachCaseStudiesCarousel } from '@domains/coaching/features/profile/sections/CoachCaseStudiesCarousel.jsx'

beforeEach(async () => { await setLang('fa') })
afterEach(async () => { await setLang('en') })

describe('CoachCaseStudiesCarousel', () => {
  const dummyCoach = {
    id: 'coach_ali',
    name: 'علی احمدی',
    caseStudies: [
      {
        id: 'cs_1',
        traineeName: 'رضا ک.',
        traineeRole: 'کارمند',
        category: 'کاهش وزن',
        durationWeeks: 12,
        durationText: '۱۲ هفته',
        startWeight: 92,
        endWeight: 82,
        startFatPct: 26,
        endFatPct: 18,
        beforePhoto: '/demo/before.jpg',
        afterPhoto: '/demo/after.jpg',
        story: 'کاهش ۱۰ کیلوگرم وزن در ۱۲ هفته با تمرین اصولی',
        keyResults: ['کاهش سایز دور کمر', 'بهبود انرژی روزانه'],
      },
      {
        id: 'cs_2',
        traineeName: 'سارا م.',
        traineeRole: 'دانشجو',
        category: 'هایپرتروفی',
        durationWeeks: 16,
        durationText: '۱۶ هفته',
        startWeight: 54,
        endWeight: 59,
        startFatPct: 22,
        endFatPct: 19,
        beforePhoto: '/demo/before2.jpg',
        afterPhoto: '/demo/after2.jpg',
        story: 'افزایش حجم عضلانی تمیز',
        keyResults: ['افزایش رکورد اسکوات'],
      },
    ],
  }

  it('renders section header and "مشاهده بیشتر" link pointing to dedicated case-studies page', () => {
    const html = renderToString(
      <MemoryRouter>
        <CoachCaseStudiesCarousel coach={dummyCoach} isFa={true} />
      </MemoryRouter>
    )

    // Checks header title
    expect(html).toContain('کیس‌استادی‌ها و تحول واقعی شاگردان')
    expect(html).toContain('نتایج ملموس، مقایسه قبل و بعد و سناریوهای موفق')

    // Checks "مشاهده بیشتر" link
    expect(html).toContain('مشاهده بیشتر')
    expect(html).toContain('href="/coaches/coach_ali/case-studies"')
  })

  it('returns null when coach has no case studies', () => {
    const html = renderToString(
      <MemoryRouter>
        <CoachCaseStudiesCarousel coach={{ id: 'c1', caseStudies: [] }} isFa={true} />
      </MemoryRouter>
    )

    expect(html).toBe('')
  })
})
