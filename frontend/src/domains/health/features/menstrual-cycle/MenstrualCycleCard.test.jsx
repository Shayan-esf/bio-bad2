// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MenstrualCycleCard from './MenstrualCycleCard.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

import { WOMENS_CYCLE_SYNC_EVENT } from '../../lib/womens/womens-model.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('MenstrualCycleCard', () => {
  let host, root

  beforeEach(() => {
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
    localStorage.removeItem('biopod_womens_health_v1')
  })

  it('shows the period countdown without inventing symptoms or medication', () => {
    act(() => {
      root.render(<MenstrualCycleCard currentDay={2} periodLength={5} />)
    })
    expect(host.textContent).toContain('روز ۲ چرخه')
    expect(host.textContent).toContain('پریود')
    expect(host.textContent).toContain('۴ روز مانده')
    expect(host.textContent).not.toContain('ایبوپروفن')
    expect(host.innerHTML).toContain('health_menstrual_cycle.webp')
    expect(host.innerHTML).not.toContain('period-bone.svg')
  })

  it.each([
    [8, 'فولیکولار'],
    [14, 'تخمک‌گذاری'],
    [20, 'لوتئال'],
  ])('positions today on the path for day %i', (day, phase) => {
    act(() => {
      root.render(<MenstrualCycleCard currentDay={day} cycleLength={28} />)
    })
    expect(host.textContent).toContain(phase)
    expect(host.querySelectorAll('[data-cycle-day]')).toHaveLength(28)
    expect(host.querySelector('[data-current-day]').getAttribute('data-current-day')).toBe(String(day))
    expect(host.textContent.match(/روز تا چرخه‌ی بعدی/g)).toHaveLength(1)
    if (day === 20) expect(host.textContent).toContain('۹ روز تا چرخه‌ی بعدی')
    expect(host.querySelector('.cycle-journal')).toBeNull()
  })

  it.each([
    [5, 28, 'period'],
    [6, 28, 'follicular'],
    [11, 28, 'follicular'],
    [12, 28, 'ovulation'],
    [16, 28, 'ovulation'],
    [17, 28, 'luteal'],
    [23, 28, 'luteal'],
    [24, 28, 'pms'],
    [28, 28, 'pms'],
    [29, 28, 'neutral'],
    [21, 24, 'pms'],
    [24, 32, 'luteal'],
  ])('selects the garden on day %s of %i', (day, length, scene) => {
    act(() => {
      root.render(<MenstrualCycleCard currentDay={day} cycleLength={length} />)
    })
    expect(host.querySelector('.cycle-scene-' + scene + ' .cycle-garden')).not.toBeNull()
  })

  it('updates the artwork when the phase changes without remounting the card', () => {
    act(() => {
      root.render(<MenstrualCycleCard currentDay={14} />)
    })
    const garden = host.querySelector('.cycle-garden')
    const previous = garden.innerHTML
    act(() => {
      root.render(<MenstrualCycleCard currentDay={14} phase="follicular" />)
    })
    expect(garden.closest('.cycle-scene-follicular')).not.toBeNull()
    expect(garden.innerHTML).not.toBe(previous)
  })

  it('uses today instead of a browsed day and updates logged symptoms', () => {
    const save = (today) =>
      localStorage.setItem(
        'biopod_womens_health_v1',
        JSON.stringify({
          today,
          day: 8,
          cycleLength: 30,
          logs: [{ day: 20, answers: { physical: ['cramps'] } }],
        })
      )
    save(20)
    act(() => {
      root.render(<MenstrualCycleCard syncWithStore />)
    })
    expect(host.innerHTML).toContain('period-bone.svg')
    expect(host.querySelectorAll('[data-cycle-day]')).toHaveLength(30)
    save(21)
    act(() => {
      window.dispatchEvent(new Event(WOMENS_CYCLE_SYNC_EVENT))
    })
    expect(host.querySelector('.cycle-journal')).toBeNull()
    expect(host.textContent).toContain('روز ۲۱ چرخه')
  })

  it('respects a shorter recorded period even in a long cycle', () => {
    act(() => {
      root.render(<MenstrualCycleCard currentDay={5} periodLength={4} cycleLength={32} />)
    })
    expect(host.textContent).toContain('فولیکولار')
  })

  it('does not wrap an overdue cycle back to day one', () => {
    act(() => {
      root.render(<MenstrualCycleCard currentDay={31} cycleLength={30} />)
    })
    expect(host.textContent).toContain('زمان پیش‌بینی‌شده گذشته')
    expect(host.querySelector('[data-current-day]')).toBeNull()
  })

  it('triggers onClick handler on details button and container click', () => {
    const onClick = vi.fn()
    act(() => {
      root.render(<MenstrualCycleCard currentDay={14} onClick={onClick} />)
    })

    const btn = host.querySelector('button[aria-label="مشاهده جزئیات چرخه"]')
    expect(btn).not.toBeNull()
    act(() => {
      btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)

    const card = host.querySelector('.card.pink')
    act(() => {
      card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('renders clean empty state without a marker when hasData is false', () => {
    act(() => {
      root.render(<MenstrualCycleCard currentDay={null} hasData={false} />)
    })
    const text = host.textContent
    expect(host.querySelector('[data-current-day]')).toBeNull()
    expect(text).toContain('تاریخ شروع آخرین پریود را ثبت کن')
    expect(host.querySelector('.widget-empty')).not.toBeNull()
    expect(host.querySelector('.cycle-garden')).toBeNull()
    expect(host.querySelector('.cycle-landscape')).toBeNull()
    expect(host.querySelector('header p')).toBeNull()
  })
})
