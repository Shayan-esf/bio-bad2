// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import {
  HeartLiveMeasurementCard,
  HeartMiniMetricsRow,
  HeartBreathingAssistantCard,
  HeartRateTimelineCard,
  HrvTrendCard,
  RestingHeartRateCard,
  HeartEducationalCard,
} from './index.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

vi.mock('framer-motion', () => ({
  AnimatePresence: ({ children }) => children,
  motion: {
    div: React.forwardRef(({ children, layout, initial, animate, exit, transition, ...rest }, ref) => (
      <div ref={ref} {...rest}>{children}</div>
    )),
  },
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Heart Details Modular Components', () => {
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
  })

  it('renders HeartLiveMeasurementCard and measures live pulse', () => {
    act(() => {
      root.render(<HeartLiveMeasurementCard initialBpm={74} />)
    })

    const text = host.textContent
    expect(text).toContain('ضربان قلب لحظه‌ای')
    expect(text).toContain('۷۴')

    const refreshBtn = host.querySelector('button[aria-label="اندازه‌گیری لحظه‌ای نبض"]')
    expect(refreshBtn).not.toBeNull()
    act(() => {
      refreshBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(host.textContent).toContain('در حال اندازه‌گیری نبض...')
    expect(host.textContent).toContain('میدونستی؟')
  })

  it('renders HeartMiniMetricsRow with max, avg, and min BPM', () => {
    act(() => {
      root.render(<HeartMiniMetricsRow maxBpm={110} avgBpm={80} minBpm={60} />)
    })

    const text = host.textContent
    expect(text).toContain('حداکثر')
    expect(text).toContain('۱۱۰')
    expect(text).toContain('میانگین')
    expect(text).toContain('۸۰')
    expect(text).toContain('کمترین')
    expect(text).toContain('۶۰')
  })

  it('renders HeartBreathingAssistantCard with assistant metrics and button', () => {
    const onAssistantClick = vi.fn()
    act(() => {
      root.render(
        <MemoryRouter>
          <HeartBreathingAssistantCard avgBpm={76} restingBpm={64} onAssistantClick={onAssistantClick} />
        </MemoryRouter>
      )
    })

    const text = host.textContent
    expect(text).toContain('تحلیل ضربان قلب و ریکاوری هوشمند')
    expect(text).toContain('۷۶')
    expect(text).toContain('۶۴')

    const chatBtn = host.querySelector('button')
    act(() => {
      chatBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onAssistantClick).toHaveBeenCalledTimes(1)
  })

  it('renders HeartRateTimelineCard with period tabs and zone legend', () => {
    act(() => {
      root.render(<HeartRateTimelineCard currentBpm={74} restingBpm={58} />)
    })

    const text = host.textContent
    expect(text).toContain('دامنه و روند ضربان قلب')
    expect(text).toContain('خط استراحت')
    expect(text).toContain('دامنه ضربان')
    expect(text).toContain('خواب')
    expect(text).toContain('تمرین')
    expect(text).toContain('استرس')
    expect(host.querySelector('svg')).not.toBeNull()
  })

  it('renders HrvTrendCard with range tabs and RMSSD metric (without nightly/daily tabs)', () => {
    act(() => {
      root.render(<HrvTrendCard baselineMs={58} />)
    })

    const text = host.textContent
    expect(text).toContain('تغییرپذیری ضربان قلب (HRV)')
    expect(text).toContain('هفته')
    expect(text).toContain('ماه')
    expect(text).toContain('۶ ماه')
    expect(text).not.toContain('شبانه')
    expect(text).not.toContain('روزانه')
    expect(text).toContain('RMSSD')
    expect(host.querySelector('svg')).not.toBeNull()
  })

  it('renders RestingHeartRateCard with personal baseline', () => {
    act(() => {
      root.render(<RestingHeartRateCard baselineBpm={58} />)
    })

    const text = host.textContent
    expect(text).toContain('ضربان قلب استراحت (RHR)')
    expect(text).toContain('۵۸')
    expect(text).toContain('بیس‌لاین: ۵۸ bpm')
  })

  it('renders HeartEducationalCard and toggles expandable content', () => {
    act(() => {
      root.render(<HeartEducationalCard />)
    })

    expect(host.textContent).toContain('HRV چیست و چرا برای ریکاوری ورزشکار حیاتی است؟')
    expect(host.textContent).not.toContain('سیستم سمپاتیک (پدال گاز / استرس)')

    const toggle = host.querySelector('.cursor-pointer')
    act(() => {
      toggle.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(host.textContent).toContain('۱. فاصله بین ضربان‌ها یکنواخت نیست')
    expect(host.textContent).toContain('۲. شاخص توازن سیستم عصبی مرکزی (CNS)')
    expect(host.textContent).toContain('۳. خودتنظیمی هوشمند تمرین (Autoregulation)')
  })
})
