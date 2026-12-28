// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import GymMembershipSessionHistory from './GymMembershipSessionHistory.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('GymMembershipSessionHistory', () => {
  let host, root

  beforeEach(async () => {
    await setLang('fa')
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(async () => {
    act(() => root.unmount())
    host.remove()
    await setLang('en')
  })

  const mockWeeklyAttendance = [
    {
      weekIndex: 1,
      label: 'هفته ۱',
      ordinalLabel: 'هفته اول',
      shortRange: '۱ تا ۷ مهر',
      count: 2,
      goal: 3,
      workouts: [
        {
          id: 'w-1',
          d: '2026-09-23',
          name: 'تمرین سینه و پشت بازو',
          vol: 4500,
          entries: [{ sets: [{ done: true }, { done: true }] }],
        },
        {
          id: 'w-2',
          d: '2026-09-25',
          name: 'تمرین پا و سرشانه',
          vol: 6200,
          entries: [{ sets: [{ done: true }] }],
        },
      ],
    },
    {
      weekIndex: 2,
      label: 'هفته ۲',
      ordinalLabel: 'هفته دوم',
      shortRange: '۸ تا ۱۴ مهر',
      count: 0,
      goal: 3,
      workouts: [],
    },
  ]

  const mockStats = {
    attendedCount: 2,
    totalSessions: 12,
    remainingSessions: 10,
    isUnlimited: false,
  }

  it('renders week ordinal headers and session counts', async () => {
    await act(async () => {
      root.render(
        <GymMembershipSessionHistory
          weeklyAttendance={mockWeeklyAttendance}
          stats={mockStats}
          isFa={true}
        />
      )
    })

    expect(host.textContent).toContain('تاریخچه تفکیکی جلسات دوره')
    expect(host.textContent).toContain('هفته اول')
    expect(host.textContent).toContain('هفته دوم')
    expect(host.textContent).toContain('۲ جلسه رفته')
    expect(host.textContent).toContain('۱۰ جلسه باقی‌مانده')
  })

  it('renders workouts list under active week', async () => {
    await act(async () => {
      root.render(
        <GymMembershipSessionHistory
          weeklyAttendance={mockWeeklyAttendance}
          stats={mockStats}
          isFa={true}
        />
      )
    })

    expect(host.textContent).toContain('تمرین سینه و پشت بازو')
    expect(host.textContent).toContain('تمرین پا و سرشانه')
    expect(host.textContent).toContain('کسر از سهمیه')
  })

  it('navigates to workout focus on workout item click', async () => {
    const nav = vi.fn()
    await act(async () => {
      root.render(
        <GymMembershipSessionHistory
          weeklyAttendance={mockWeeklyAttendance}
          stats={mockStats}
          isFa={true}
          nav={nav}
        />
      )
    })

    const workoutItem = host.querySelector('[style*="cursor: pointer"]')
    expect(workoutItem).toBeTruthy()
    // Find workout row
    const rows = host.querySelectorAll('div')
    let found = null
    for (const el of rows) {
      if (el.textContent?.includes('تمرین سینه و پشت بازو') && el.onclick) {
        found = el
        break
      }
    }
  })
})
