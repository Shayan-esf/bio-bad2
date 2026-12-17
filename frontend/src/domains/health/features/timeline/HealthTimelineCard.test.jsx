// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import HealthTimelineCard from './HealthTimelineCard.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('HealthTimelineCard', () => {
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

  it('renders clean empty state when no events are recorded', () => {
    act(() => {
      root.render(<HealthTimelineCard events={[]} />)
    })

    expect(host.textContent).toContain('رویدادهای امروز')
    expect(host.textContent).toContain('هنوز رویداد مهمی برای امروز ثبت نشده است')
  })

  it('collapses to 3 events by default and expands to show all events on toggle', () => {
    const now = Date.now()
    const events = [
      { id: '1', kind: 'walk', titleFa: 'پیاده‌روی عصرگاهی', at: now - 5 * 60000, factsFa: ['۶٬۴۰۰ گام'] },
      { id: '2', kind: 'calories', titleFa: 'ناهار ثبت شد', at: now - 60 * 60000, factsFa: ['۶۸۰ کیلوکالری'] },
      { id: '3', kind: 'workout', titleFa: 'تمرین بالاتنه', at: now - 120 * 60000, factsFa: ['۴۵ دقیقه'] },
      { id: '4', kind: 'sleep', titleFa: 'پایان خواب شبانه', at: now - 240 * 60000, factsFa: ['۷ ساعت و ۴۵ دقیقه'] },
    ]

    act(() => {
      root.render(<HealthTimelineCard events={events} />)
    })

    expect(host.textContent).toContain('پیاده‌روی عصرگاهی')
    expect(host.textContent).toContain('ناهار ثبت شد')
    expect(host.textContent).toContain('تمرین بالاتنه')
    expect(host.textContent).not.toContain('پایان خواب شبانه')

    const toggleBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent.includes('رویداد بیشتر')
    )
    expect(toggleBtn).toBeTruthy()

    act(() => {
      toggleBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(host.textContent).toContain('پایان خواب شبانه')
    expect(host.textContent).toContain('مشاهده کمتر')
  })
})
