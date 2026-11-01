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

  it('opens PlanImportModal when clicking import button', () => {
    act(() => root.render(<Plan />))
    const importBtn = host.querySelector('button[title*="درون‌ریزی"]')
    act(() => importBtn.click())

    // Modal should now be open
    expect(host.textContent).toContain('درون‌ریزی برنامه تمرینی')
    expect(host.textContent).toContain('ورزش پیش‌فرض: بدنسازی')
    expect(host.textContent).toContain('دانلود بانک شناسه‌ها')
    expect(host.textContent).toContain('پیش از شروع: تنظیم تجهیزات')
  })
})
