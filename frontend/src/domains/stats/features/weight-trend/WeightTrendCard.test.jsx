// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import WeightTrendCard from './WeightTrendCard.jsx'

const S = {
  unit: 'kg',
  targetW: 135,
  bodyweight: [
    { d: '2026-11-01', w: 140 },
    { d: '2026-11-08', w: 139.6 },
    { d: '2026-11-12', w: 138.2 },
  ],
}

async function renderCard(state) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  await act(async () => {
    root.render(
      <MemoryRouter>
        <WeightTrendCard S={state} nav={() => {}} />
      </MemoryRouter>
    )
  })
  return { host, root }
}

describe('WeightTrendCard — the compact stats card', () => {
  beforeAll(async () => {
    // Copy is written in the chosen language; the cases read the Persian one.
    await setLang('fa')
  })

  afterAll(async () => {
    await setLang('en')
  })

  it('shows the current weight, the delta, the goal and one sparkline — nothing else', async () => {
    const { host, root } = await renderCard(S)
    const text = host.textContent

    expect(text).toContain('وزن بدن')
    expect(text).toContain('هدف')
    expect(text).toContain('۱۳۵')

    // The trend card carries exactly one chart, and no secondary blocks
    expect(host.querySelectorAll('.card-spec-chart').length).toBe(1)
    expect(host.querySelectorAll('[role="img"]').length).toBe(1)
    expect(text).not.toContain('ثبت‌های اخیر')
    expect(text).not.toContain('میانگین ۷ روزه')
    expect(text).not.toContain('نوسانات آب')

    root.unmount()
    host.remove()
  })

  it('still draws the curve to the goal with a single weigh-in', async () => {
    const { host, root } = await renderCard({
      unit: 'kg',
      targetW: 70,
      bodyweight: [{ d: '2026-11-12', w: 75 }],
    })

    expect(host.querySelectorAll('[role="img"]').length).toBe(1)
    expect(host.textContent).toContain('وزن بدن')

    root.unmount()
    host.remove()
  })

  it('keeps the logging prompt when no weigh-in exists yet', async () => {
    const { host, root } = await renderCard({ unit: 'kg', bodyweight: [] })

    expect(host.textContent).toContain('هنوز وزنی ثبت نشده است')
    expect(host.querySelectorAll('.card-spec-chart').length).toBe(0)

    root.unmount()
    host.remove()
  })
})
