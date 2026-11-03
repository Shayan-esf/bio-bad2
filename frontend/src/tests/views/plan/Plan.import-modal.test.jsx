// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { DEF, useStore } from '../../../store/core/useStore.js'
import Plan from '../../../views/plan/Plan.jsx'

vi.mock('react-router-dom', () => ({ useNavigate: () => vi.fn() }))
vi.mock('../../../app/lib/sound.js', () => ({ beep: vi.fn(), chime: vi.fn(), vibrate: vi.fn(), alertBuzz: vi.fn(), unlock: vi.fn() }))
vi.mock('../../../shared/api/api.js', () => ({ api: vi.fn(() => Promise.resolve({})), beacon: vi.fn(), appBase: () => '/' }))
vi.mock('../../../app/sheets.jsx', () => ({
  dayAssignSheet: vi.fn(), starterPlanSheet: vi.fn(), menuSheet: vi.fn(), confirmSheet: vi.fn(),
  planHasRoutines: () => true, exportPlanFile: vi.fn(), printWholePlan: vi.fn(), importPlanFile: vi.fn(),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let host, root

beforeEach(() => {
  useStore.setState({ S: JSON.parse(JSON.stringify(DEF)), user: null })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

describe('Plan View Import Modal Integration', () => {
  it('renders download import button beside share button in header', () => {
    act(() => root.render(<Plan />))
    const importBtn = host.querySelector('button[title*="درون‌ریزی"]')
    const shareBtn = host.querySelector('button[title*="Plan options"]')
    expect(importBtn).toBeTruthy()
    expect(shareBtn).toBeTruthy()
  })

  it('opens PlanImportModal when clicking import button with text tab default and allows switching to JSON', () => {
    act(() => root.render(<Plan />))
    const importBtn = host.querySelector('button[title*="درون‌ریزی"]')
    act(() => importBtn.click())

    // Modal should now be open
    expect(host.textContent).toContain('درون‌ریزی برنامه تمرینی')
    expect(host.textContent).toContain('متن هوشمند / عامیانه')
    expect(host.textContent).toContain('تبدیل هوشمند متن عامیانه به روتین استاندارد')

    // Switch to JSON tab
    const jsonTabBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('فایل پیشرفته JSON'))
    expect(jsonTabBtn).toBeTruthy()
    act(() => jsonTabBtn.click())

    expect(host.textContent).toContain('ورزش پیش‌فرض: بدنسازی')
    expect(host.textContent).toContain('دانلود بانک شناسه‌ها')
    expect(host.textContent).toContain('پیش از شروع: تنظیم تجهیزات')
  })

  it('populates sample text, parses routine, and previews exercises', () => {
    act(() => root.render(<Plan />))
    const importBtn = host.querySelector('button[title*="درون‌ریزی"]')
    act(() => importBtn.click())

    // Click "درج نمونه آماده"
    const sampleBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('درج نمونه آماده'))
    expect(sampleBtn).toBeTruthy()
    act(() => sampleBtn.click())

    const textarea = host.querySelector('textarea')
    expect(textarea.value).toContain('پرس سینه با هالتر')

    // Click "تحلیل و استخراج حرکات"
    const parseBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('تحلیل و استخراج حرکات'))
    expect(parseBtn).toBeTruthy()
    act(() => parseBtn.click())

    // Should transition to preview
    expect(host.textContent).toContain('پیش‌نمایش روتین استخراج‌شده')
    expect(host.textContent).toContain('تایید و ذخیره در برنامه')
  })

  it('renders empty-state CTA nudge card when user has no routines and opens modal on click', () => {
    // S without routines
    useStore.setState({ S: { ...JSON.parse(JSON.stringify(DEF)), routines: [] }, user: null })
    act(() => root.render(<Plan />))

    expect(host.textContent).toContain('هنوز برنامه تمرینی ثبت نکرده‌اید؟')
    const ctaBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('ساخت برنامه از روی متن'))
    expect(ctaBtn).toBeTruthy()
    act(() => ctaBtn.click())

    expect(host.textContent).toContain('درون‌ریزی برنامه تمرینی')
  })

  it('renders 2-week update prompt for dev/admin user even when user has routines', () => {
    // User with routines + dev/admin
    useStore.setState({
      S: {
        ...JSON.parse(JSON.stringify(DEF)),
        routines: [{ id: 'r1', name: 'سینه', ex: [] }]
      },
      user: { isAdmin: true }
    })
    act(() => root.render(<Plan />))

    expect(host.textContent).toContain('پیشنهاد تغییر دوره تمرینی')
    expect(host.textContent).toContain('لوکال‌هاست / ادمین')
  })
})
