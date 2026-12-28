// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'

const api = vi.fn()
vi.mock('@shared/api/api.js', () => ({ api: (...args) => api(...args) }))

import TraineeVisionAnalyticsSection from './TraineeVisionAnalyticsSection.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container
let root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  api.mockReset()
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

async function render(payload, trainee = { id: 'u_9', name: 'سهراب' }) {
  api.mockResolvedValue(payload)
  await act(async () => {
    root.render(<TraineeVisionAnalyticsSection selectedTrainee={trainee} />)
  })
  await act(async () => {})
  return container.textContent
}

describe('TraineeVisionAnalyticsSection data honesty', () => {
  it('leaves the KPI tiles empty instead of averaging missing readings as 85/90', async () => {
    const text = await render({
      ok: true,
      logs: [{ id: 'l1', exerciseId: 'unknown_ex', completedReps: 8, setIndex: 0, createdAt: '2026-11-01T10:00:00Z' }],
    })
    expect(text).not.toContain('۸۵٪')
    expect(text).not.toContain('۹۰٪')
    expect(text).toContain('تمپو –')
    expect(text).toContain('/ –') // unknown target reps
  })

  it('does not dress up an absent ROM reading as a form score', async () => {
    const text = await render({
      ok: true,
      logs: [{ id: 'l1', exerciseId: 'unknown_ex', averageRomPct: 62, setIndex: 1, createdAt: '2026-11-01T10:00:00Z' }],
    })
    expect(text).toContain('۶۲٪') // ROM itself is still shown
    const scorePills = [...container.querySelectorAll('span')].filter(s => s.className.includes('rounded-md'))
    expect(scorePills[0].textContent).toBe('–')
  })

  it('averages only the sets that really carry a form score', async () => {
    const text = await render({
      ok: true,
      logs: [
        { id: 'a', exerciseId: 'x', formScore: 90, averageRomPct: 80, completedReps: 10, targetReps: 10, setIndex: 0, createdAt: '2026-11-01T10:00:00Z' },
        { id: 'b', exerciseId: 'x', formScore: 70, averageRomPct: 90, completedReps: 8, targetReps: 12, setIndex: 1, createdAt: '2026-11-01T10:05:00Z' },
        { id: 'c', exerciseId: 'x', completedReps: 5, setIndex: 2, createdAt: '2026-11-01T10:09:00Z' },
      ],
    })
    expect(text).toContain('۸۰٪') // (90+70)/2, the third log is not padded
    expect(text).toContain('ست ۳')
    expect(text).toContain('۲۳') // 10+8+5 analysed reps
  })

  it('never asks for the guest telemetry of an unselected trainee', async () => {
    await render({ ok: false }, null)
    expect(api).not.toHaveBeenCalled()
  })
})
