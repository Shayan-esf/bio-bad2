// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'

const fetchCheckins = vi.fn()
vi.mock('@domains/today/lib/checkin-api.js', () => ({
  fetchCheckins: (...args) => fetchCheckins(...args),
  reviewCheckin: vi.fn(async () => ({ ok: true })),
  saveCoachDirective: vi.fn(async () => ({ ok: true })),
}))

import TraineeCheckinsSection from './TraineeCheckinsSection.jsx'
globalThis.IS_REACT_ACT_ENVIRONMENT = true

const trainee = { id: 'tr_1', userId: 'u_1', name: 'سهراب' }

const fullCheckin = {
  id: 'chk_full',
  weekNumber: 6,
  submittedAt: '2026-11-01T06:00:00.000Z',
  fastingWeightKg: 81.6,
  avgSleepHours: 6.5,
  sleepQuality: 'poor',
  energyLevel: 3,
  dietAdherencePct: 78,
  workoutAdherencePct: 85,
  jointPain: [],
  photos: {},
  status: 'pending_review',
}

// A genuine submission where the trainee skipped the optional fields.
const sparseCheckin = {
  id: 'chk_sparse',
  weekNumber: 2,
  submittedAt: '2026-10-20T06:00:00.000Z',
  status: 'pending_review',
  photos: {},
}

let container
let root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  fetchCheckins.mockReset()
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

async function renderSection(checkins) {
  fetchCheckins.mockResolvedValue({ ok: true, checkins })
  await act(async () => {
    root.render(
      <TraineeCheckinsSection
        selectedTrainee={trainee}
        onOpenWorkoutBuilder={() => {}}
        onOpenNutritionRx={() => {}}
      />
    )
  })
  await act(async () => {})
  return container.textContent
}

describe('TraineeCheckinsSection data honesty', () => {
  it('shows a real empty state instead of a fabricated sample check-in', async () => {
    const text = await renderSection([])
    expect(text).toContain('هنوز فرم ارزیابی هفتگی توسط این شاگرد ارسال نشده است')
    expect(text).not.toContain('۷۸.۴')
    expect(text).not.toContain('زانو و کشکک')
    expect(text).not.toContain('پایبندی رژیم')
  })

  it('never invents adherence, energy or sleep-quality when the trainee left them blank', async () => {
    const text = await renderSection([sparseCheckin])
    expect(text).toContain('ارزیابی هفته ۲')
    expect(text).toContain('—')
    expect(text).toContain('ثبت نشده')
    expect(text).not.toContain('٪۹۰')
    expect(text).not.toContain('٪۹۵')
    expect(text).not.toContain('★')
    expect(text).not.toContain('از ۵')
  })

  it('does not claim "no pain reported" when the pain question was never answered', async () => {
    const text = await renderSection([sparseCheckin])
    expect(text).toContain('پاسخ شاگرد به پرسش درد مفصل در این ارزیابی ثبت نشده است')
    expect(text).not.toContain('هیچ‌گونه احساس درد مفصل یا تاندونی گزارش نکرده است')
  })

  it('reports "no pain" when the trainee answered the question with an empty list', async () => {
    const text = await renderSection([fullCheckin])
    expect(text).toContain('هیچ‌گونه احساس درد مفصل یا تاندونی گزارش نکرده است')
  })

  it('still surfaces every value the trainee actually logged', async () => {
    const text = await renderSection([fullCheckin])
    expect(text).toContain('۸۱.۶')
    expect(text).toContain('۶.۵')
    expect(text).toContain('٪۷۸')
    expect(text).toContain('٪۸۵')
    expect(text).toContain('۳ از ۵')
    expect(text).toContain('ثبت شاگرد')
    expect(text).toContain('★★★☆☆')
  })

  it('hides the weight delta when one of the two weeks has no recorded weigh-in', async () => {
    fetchCheckins.mockResolvedValue({ ok: true, checkins: [sparseCheckin, fullCheckin] })
    await act(async () => {
      root.render(
        <TraineeCheckinsSection
          selectedTrainee={trainee}
          onOpenWorkoutBuilder={() => {}}
          onOpenNutritionRx={() => {}}
        />
      )
    })
    await act(async () => {})
    expect(container.textContent).not.toContain('تغییر وزن')
    expect(container.textContent).toContain('مقایسه با هفته‌های قبل')
  })

  it('keeps the coach review panel wired for a real pending check-in', async () => {
    const text = await renderSection([fullCheckin])
    expect(text).toContain('در صف بررسی مربی')
    const submit = [...container.querySelectorAll('button')].find(b =>
      /ثبت بازخورد|ارسال بازخورد|تایید/.test(b.textContent)
    )
    expect(submit).toBeTruthy()
  })
})
