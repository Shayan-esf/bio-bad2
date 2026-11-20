// @vitest-environment happy-dom
// Admin coach module access: the per-coach matrix, personal toggles, the group (bulk) template,
// the per-module column actions, and the shared pack library all drive the admin coaches routes.
//
// Labels are read from the module catalogue rather than typed here: the Persian labels carry ZWNJ
// characters (`سفارشها`, `انتخابشدهها`) that a hand-typed literal silently misses.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachAccessPanel from '../../../views/admin/tabs/coaches/CoachAccessPanel.jsx'
import { useCoachesDirectory } from '../../../views/admin/tabs/coaches/useCoachesDirectory.js'
import { COACH_GATEABLE_MODULES } from '../../../views/admin/tabs/coaches/coach-feature-modules.js'
import { coachHasFeature } from '../../../domains/coaching/lib/coach-access.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const labelOf = id => COACH_GATEABLE_MODULES.find(m => m.id === id).label

const mocks = vi.hoisted(() => ({
  calls: [],
  toasts: [],
  packs: [{ id: 'fp_x', name: 'پک تست', features: { shop: true, solar: true } }],
}))

vi.mock('@shared/api/api.js', () => ({
  api: (path, opts) => {
    mocks.calls.push({ path, body: opts?.body ? JSON.parse(opts.body) : null })
    if (path === '/api/admin/coaches') return Promise.resolve({ coaches: [] })
    if (path === '/api/admin/coaches/feature-packs') return Promise.resolve({ packs: mocks.packs })
    return Promise.resolve({ ok: true, coaches: [] })
  },
}))
vi.mock('@store/ui/useUI.js', () => {
  // A single stable snapshot: a fresh `toast` per render would re-key every effect that depends on
  // it and loop forever.
  const state = { toast: msg => mocks.toasts.push(msg) }
  const useUI = selector => (selector ? selector(state) : state)
  useUI.getState = () => state
  return { useUI }
})

const COACHES = [
  { id: 'c1', name: 'استاد امینی', specialty: 'کراسفیت', category: 'crossfit', photoUrl: '', solarEnabled: true },
  { id: 'c2', name: 'استاد رضایی', specialty: 'فیزیک', category: 'bodybuilding', photoUrl: '', features: { shop: false } },
]

let container
let root

function render(el) {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => root.render(el))
  return container
}
const settle = () => act(() => new Promise(resolve => setTimeout(resolve, 0)))

function Host() {
  const { setCoachFeature, applyFeaturesToCoaches } = useCoachesDirectory({ toast: msg => mocks.toasts.push(msg) })
  return (
    <CoachAccessPanel
      coaches={COACHES}
      loading={false}
      setCoachFeature={setCoachFeature}
      applyFeaturesToCoaches={applyFeaturesToCoaches}
    />
  )
}

const toggles = () => [...container.querySelectorAll('button[role="switch"]')]
const toggleFor = (coachName, moduleId) =>
  toggles().find(t => t.getAttribute('aria-label') === `${labelOf(moduleId)} برای ${coachName}`)
const buttonByLabel = label => container.querySelector(`button[aria-label="${label}"]`)
const buttonByText = text => [...container.querySelectorAll('button')].find(b => b.textContent.includes(text))
const selectAll = () => buttonByText('همه مربیان').click()

const setInput = (el, value) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  setter.call(el, value)
  el.dispatchEvent(new window.Event('input', { bubbles: true }))
}

beforeEach(() => {
  document.body.innerHTML = ''
  mocks.calls.length = 0
  mocks.toasts.length = 0
})

afterEach(() => {
  act(() => {
    root && root.unmount()
  })
  container && container.remove()
})

describe('CoachAccessPanel', () => {
  it('renders a switch per gateable module and locks the core modules', async () => {
    render(<Host />)
    await settle()
    // Two coaches × nine gateable modules; the six core modules are shown but not as switches.
    expect(toggles()).toHaveLength(18)
    expect(toggles().some(t => (t.getAttribute('aria-label') || '').includes('داشبورد'))).toBe(false)
    // The core columns still appear in the header.
    expect(container.textContent).toContain('داشبورد')
    expect(container.textContent).toContain('هسته')
    // A non-PRO coach defaults every gateable module off, except solar which follows solarEnabled.
    expect(toggleFor('استاد امینی', 'solar').getAttribute('aria-checked')).toBe('true')
    expect(toggleFor('استاد امینی', 'shop').getAttribute('aria-checked')).toBe('false')
    expect(toggleFor('استاد رضایی', 'shop').getAttribute('aria-checked')).toBe('false')
    expect(coachHasFeature(COACHES[1], 'shop')).toBe(false)
    // The shared pack library loaded.
    expect(container.textContent).toContain('پک تست')
  })

  it('a personal toggle posts a single-coach features update and toasts', async () => {
    render(<Host />)
    await settle()
    // `video_studio` is off by default for a non-PRO coach, so the click grants it.
    act(() => toggleFor('استاد امینی', 'video_studio').click())
    await settle()
    const call = mocks.calls.find(c => c.path === '/api/admin/coaches/features')
    expect(call.body).toEqual({ ids: ['c1'], features: { video_studio: true } })
    expect(mocks.toasts.some(t => t.includes(labelOf('video_studio')) && t.includes('فعال'))).toBe(true)
  })

  it('bulk-applies the chosen template to the selected group', async () => {
    render(<Host />)
    await settle()
    act(selectAll)
    await settle()
    expect(container.querySelectorAll('input[type="checkbox"]:checked')).toHaveLength(2)

    // The default template has every module on except solar and gym: flip those on, shop off.
    act(() => buttonByText(labelOf('solar')).click())
    await settle()
    act(() => buttonByText(labelOf('gym')).click())
    await settle()
    act(() => buttonByText(labelOf('shop')).click())
    await settle()

    act(() => buttonByText('اعمال روی ۲ مربی').click())
    await settle()

    const call = mocks.calls.find(c => c.path === '/api/admin/coaches/features')
    expect(call.body.ids).toEqual(['c1', 'c2'])
    expect(call.body.features).toMatchObject({ solar: true, gym: true, shop: false })
    expect(mocks.toasts.some(t => t.includes('اعمال'))).toBe(true)
  })

  it('a column action toggles one module across the whole selection', async () => {
    render(<Host />)
    await settle()
    act(selectAll)
    await settle()
    act(() => buttonByLabel(`فعالکردن ${labelOf('gym')} برای انتخابشدهها`).click())
    await settle()
    const call = mocks.calls.find(c => c.path === '/api/admin/coaches/features')
    expect(call.body).toEqual({ ids: ['c1', 'c2'], features: { gym: true } })
  })

  it('adds a saved pack onto the selected coaches', async () => {
    render(<Host />)
    await settle()
    act(selectAll)
    await settle()
    act(() => buttonByText('افزودن به انتخابشدهها').click())
    await settle()
    const call = mocks.calls.find(c => c.path === '/api/admin/coaches/features')
    expect(call.body).toMatchObject({ ids: ['c1', 'c2'], features: { shop: true, solar: true } })
  })

  it('saves the current template as a new pack', async () => {
    render(<Host />)
    await settle()
    act(() => buttonByText('ذخیره الگوی فعلی').click())
    await settle()
    const input = container.querySelector('input[type="text"]')
    act(() => setInput(input, 'پک جدید من'))
    await settle()
    act(() => buttonByText('ذخیره').click())
    await settle()
    const call = mocks.calls.find(c => c.path === '/api/admin/coaches/feature-packs/save')
    expect(call).toBeTruthy()
    expect(call.body.name).toBe('پک جدید من')
    // The default template ships with every gateable module on except solar and gym.
    expect(call.body.features).toMatchObject({ shop: true, solar: false, gym: false })
  })

  it('opens pack editor, updates name and features, and saves the pack', async () => {
    render(<Host />)
    await settle()
    const editBtn = container.querySelector('button[aria-label="ویرایش پک پک تست"]')
    expect(editBtn).toBeTruthy()
    act(() => editBtn.click())
    await settle()

    const nameInput = container.querySelector('#pack-name-input')
    expect(nameInput).toBeTruthy()
    expect(nameInput.value).toBe('پک تست')
    act(() => setInput(nameInput, 'پک ویرایش‌شده'))
    await settle()

    act(() => buttonByText('ذخیره تغییرات').click())
    await settle()

    const call = mocks.calls.find(c => c.path === '/api/admin/coaches/feature-packs/save' && c.body?.id === 'fp_x')
    expect(call).toBeTruthy()
    expect(call.body.name).toBe('پک ویرایش‌شده')
    expect(call.body.id).toBe('fp_x')
  })

  it('loads pack features into the bulk template', async () => {
    render(<Host />)
    await settle()
    act(selectAll)
    await settle()

    const loadBtn = container.querySelector('button[title="بارگذاری ماژول‌های این پک در الگوی پایین صفحه"]')
    expect(loadBtn).toBeTruthy()
    act(() => loadBtn.click())
    await settle()

    expect(mocks.toasts.some(t => t.includes('الگوی ماژول‌های پک «پک تست» بارگذاری شد'))).toBe(true)
  })
})
