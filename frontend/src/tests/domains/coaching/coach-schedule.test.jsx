// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, describe, expect, it } from 'vitest'
import {
  buildCoachWeeklySchedule,
  resolveActiveTimeSlots,
  DEFAULT_SCHEDULE_SETTINGS,
} from '@domains/coaching/features/profile/lib/coach-schedule-data.js'
import { CoachScheduleGrid } from '@domains/coaching/features/profile/components/CoachScheduleGrid.jsx'
import CoachWeeklyScheduleSheet from '@domains/coaching/features/profile/components/CoachWeeklyScheduleSheet.jsx'

describe('CoachScheduleGrid and coach-schedule-data', () => {
  let container
  let root

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    localStorage.clear()
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
    localStorage.clear()
  })

  it('resolves active time slots correctly based on presets', () => {
    const morningSlots = resolveActiveTimeSlots({
      ...DEFAULT_SCHEDULE_SETTINGS,
      shiftPreset: 'morning',
    })
    expect(morningSlots.length).toBeGreaterThan(0)
    morningSlots.forEach(s => {
      expect(s.start >= '06:00' && s.end <= '14:00').toBe(true)
    })

    const eveningSlots = resolveActiveTimeSlots({
      ...DEFAULT_SCHEDULE_SETTINGS,
      shiftPreset: 'evening',
    })
    expect(eveningSlots.length).toBeGreaterThan(0)
    eveningSlots.forEach(s => {
      expect(s.start >= '15:00' && s.end <= '22:00').toBe(true)
    })
  })

  it('merges custom ad-hoc slots into schedule matrix and dynamically creates slot if outside standard hours', () => {
    const customSlot = {
      id: 'adhoc_test_1',
      title: 'مشاوره اختصاصی این‌بادی',
      type: 'consultation',
      typeLabel: 'مشاوره و ارزیابی',
      dayGroupId: 'even',
      venueId: 'main_hall',
      start: '13:30',
      end: '14:30',
      slotId: 't_adhoc_1330_1430',
      notes: 'تست اختصاصی شاگرد',
      isAdhoc: true,
    }

    const schedule = buildCoachWeeklySchedule(
      { name: 'شایان رسمی' },
      [],
      [customSlot],
      DEFAULT_SCHEDULE_SETTINGS
    )

    // Check that custom slot is included in timeSlots
    const matchingTimeSlot = schedule.timeSlots.find(s => s.start === '13:30')
    expect(matchingTimeSlot).toBeDefined()
    expect(matchingTimeSlot.periodLabel).toBe('خارج از برنامه')

    // Check cell has the custom class
    const cellKey = `main_hall_even_t_adhoc_1330_1430`
    const cellCards = schedule.scheduleByCell[cellKey]
    expect(cellCards).toBeDefined()
    expect(cellCards.length).toBe(1)
    expect(cellCards[0].isAdhoc).toBe(true)
    expect(cellCards[0].title).toBe('مشاوره اختصاصی این‌بادی')
  })

  it('renders CoachScheduleGrid with light mode classes, RTL direction, and management buttons', async () => {
    const coach = {
      id: 'c_test_1',
      name: 'شایان رسمی',
      photoUrl: '',
      sessionPrice: 1500000,
    }

    await act(async () => {
      root.render(
        <CoachScheduleGrid
          coach={coach}
          inPersonClasses={[]}
          isFa={true}
        />
      )
    })

    // Check RTL direction
    const wrapper = container.querySelector('[dir="rtl"]')
    expect(wrapper).not.toBeNull()

    // Check Light-friendly background classes
    expect(wrapper.className).toContain('bg-white')
    expect(wrapper.className).toContain('dark:bg-[#0c0d12]')

    // Check action buttons for personalization & ad-hoc slots
    const buttonsText = Array.from(container.querySelectorAll('button')).map(b => b.textContent)
    expect(buttonsText.some(t => t.includes('تایم خارج از برنامه'))).toBe(true)
    expect(buttonsText.some(t => t.includes('ساعت کاری'))).toBe(true)

    // Check desktop header row sequence (Time column should be present in header)
    const clockHeader = container.querySelector('.text-amber-500')
    expect(clockHeader).not.toBeNull()
  })

  it('renders CoachWeeklyScheduleSheet with all tabs, shifts, and day cards', async () => {
    const coach = { id: 'c_test_1', name: 'استاد شایان' }

    await act(async () => {
      root.render(
        <CoachWeeklyScheduleSheet
          coach={coach}
          settings={DEFAULT_SCHEDULE_SETTINGS}
          customSlots={[]}
          initialTab="schedule"
          onSaveSettings={() => {}}
          onAddCustomSlot={() => {}}
          onDeleteCustomSlot={() => {}}
          onClose={() => {}}
        />
      )
    })

    const titleEl = container.querySelector('.sheet-shell__title')
    expect(titleEl).not.toBeNull()
    expect(titleEl.textContent).toContain('برنامه هفتگی و ساعات کاری')

    const tabs = Array.from(container.querySelectorAll('button')).map(b => b.textContent)
    expect(tabs.some(t => t.includes('ساعات کاری و شیفت‌ها'))).toBe(true)
    expect(tabs.some(t => t.includes('سانس‌های خارج از برنامه'))).toBe(true)
    expect(tabs.some(t => t.includes('قوانین و سالن‌ها'))).toBe(true)

    // Check days list rendered
    const daysContent = container.textContent
    expect(daysContent).toContain('شنبه')
    expect(daysContent).toContain('پنج‌شنبه')
  })
})
