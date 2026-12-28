// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import ExerciseProgressCard from './ExerciseProgressCard.jsx'

// Two lifts, three sessions of the heavier one: enough to draw a curve.
const S = {
  unit: 'kg',
  workouts: [
    { d: '2026-10-01', entries: [
      { id: 'press-x', n: 'پرس سینه', sets: [{ w: 80, r: 8, done: true }] },
      { id: 'curl-x', n: 'جلو بازو', sets: [{ w: 30, r: 12, done: true }] },
    ] },
    { d: '2026-10-15', entries: [
      { id: 'press-x', n: 'پرس سینه', sets: [{ w: 90, r: 7, done: true }] },
    ] },
    { d: '2026-11-05', entries: [
      { id: 'press-x', n: 'پرس سینه', sets: [{ w: 95, r: 6, done: true }, { w: 85, r: 10, done: true }] },
    ] },
  ],
}

function LocationProbe() {
  const location = useLocation()
  return <div data-testid="where">{location.pathname + location.search}</div>
}

async function renderCard(state) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={['/stats']}>
        <Routes>
          <Route path="/stats" element={<ExerciseProgressCard S={state} workouts={state.workouts} />} />
          <Route path="/history" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>
    )
  })
  return { host, root }
}

describe('ExerciseProgressCard — the compact stats card', () => {
  beforeAll(async () => {
    await setLang('fa')
  })

  afterAll(async () => {
    await setLang('en')
  })

  it('summarises the tracked lifts in one screenful: count, heaviest lift and one curve', async () => {
    const { host, root } = await renderCard(S)
    const text = host.textContent

    expect(text).toContain('پیشرفت حرکت')
    expect(text).toContain('حرکت')
    expect(text).toContain('پرس سینه')
    expect(text).toContain('۹۵')
    expect(text).toContain('روند بیشینه وزنه')

    // One chart, and none of the detail that belongs to the records page.
    expect(host.querySelectorAll('.card-spec-chart').length).toBe(1)
    expect(host.querySelectorAll('[role="img"]').length).toBe(1)
    expect(text).not.toContain('ماشین‌حساب')
    expect(text).not.toContain('تخمین 1RM')
    expect(text).not.toContain('اضافه‌بار حجمی')
    expect(host.querySelectorAll('[role="button"]').length).toBe(1)

    root.unmount()
    host.remove()
  })

  it('draws the curve from the heaviest lift that has two sessions behind it', async () => {
    const { host, root } = await renderCard({
      unit: 'kg',
      workouts: [
        { d: '2026-10-01', entries: [{ id: 'press-x', n: 'پرس سینه', sets: [{ w: 100, r: 5, done: true }] }] },
        { d: '2026-10-08', entries: [{ id: 'row-x', n: 'زیر بغل', sets: [{ w: 60, r: 10, done: true }] }] },
        { d: '2026-11-01', entries: [{ id: 'row-x', n: 'زیر بغل', sets: [{ w: 70, r: 8, done: true }] }] },
      ],
    })
    const text = host.textContent

    // The badge still states the heaviest lift of the whole log…
    expect(text).toContain('۱۰۰')
    expect(text).toContain('پرس سینه')
    // …while the curve follows the lift that actually has a trend.
    expect(text).toContain('زیر بغل')
    expect(text.match(/\+۱۰/g)).toHaveLength(1)
    expect(host.querySelectorAll('[role="img"]').length).toBe(1)

    root.unmount()
    host.remove()
  })

  it('compares two sessions once and keeps the record on the heavier session', async () => {
    const { host, root } = await renderCard({ ...S, workouts: S.workouts.slice(1) })
    expect(host.textContent.match(/۹۵/g)).toHaveLength(1)
    expect(host.textContent.match(/\+۵/g)).toHaveLength(1)
    expect(host.textContent).toContain('۹۰')
    expect(host.textContent).toContain('بهترین رکورد')
    await act(() => root.unmount())
    host.remove()
  })

  it('opens the records page when the card is tapped', async () => {
    const { host, root } = await renderCard(S)

    await act(async () => {
      host.querySelector('[role="button"]').click()
    })
    expect(host.textContent).toContain('/history?tab=records')

    root.unmount()
    host.remove()
  })

  it('keeps the empty state short when nothing is logged yet', async () => {
    const { host, root } = await renderCard({ unit: 'kg', workouts: [] })

    expect(host.textContent).toContain('هنوز رکورد حرکتی ثبت نشده است')
    expect(host.textContent).toContain('شروع تمرین')
    expect(host.querySelectorAll('.card-spec-chart').length).toBe(0)

    root.unmount()
    host.remove()
  })
})
