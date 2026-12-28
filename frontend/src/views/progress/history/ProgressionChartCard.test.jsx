// @vitest-environment happy-dom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import ProgressionChartCard from './ProgressionChartCard.jsx'

beforeEach(async () => { await setLang('fa') })
afterEach(async () => { await setLang('en') })

const { openSheet } = vi.hoisted(() => ({ openSheet: vi.fn() }))
vi.mock('@store/ui/useUI.js', () => ({ useUI: selector => selector({ openSheet }) }))
vi.mock('@store/core/useStore.js', () => ({ useStore: selector => selector({ S: { bodyweight: [{ d: '2026-12-01', w: 80 }] } }) }))
vi.mock('@domains/media/index.js', () => ({ Thumb: () => <span className="thumb" /> }))
vi.mock('@app/sheets.jsx', () => ({ exerciseHistorySheet: vi.fn() }))

const records = [
  { id: '0025', name: 'پرس سینه', completedSessions: 1, best1rm: 100 },
  { id: '0043', name: 'اسکوات', completedSessions: 1, best1rm: 140 },
]

function Fixture({ sheet }) {
  const [selectedId, select] = useState(records[0].id)
  const current = records.find(record => record.id === selectedId)
  const points = [
    { d: '2026-10-05', t: Date.parse('2026-10-05T12:00:00Z'), y: current.best1rm - 10 },
    { d: '2026-12-05', t: Date.parse('2026-12-05T12:00:00Z'), y: current.best1rm },
  ]
  return (
    <>
      <ProgressionChartCard
        currentChartEx={current} records={records} setSelectedExId={select}
        isFa chartMetric="e1rm" historyData={{ mode: 'reps', metric: 'weight', e1rmPoints: points }}
        chartPoints={points} displayUnit="کیلوگرم" unit="kg"
        num={value => value.toLocaleString('fa-IR')} weight={value => value.toLocaleString('fa-IR')}
      />
      {sheet}
    </>
  )
}

it('opens the exercise sheet and updates the strength chart when another exercise is selected', async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  const host = document.createElement('div')
  const root = createRoot(host)
  const close = vi.fn()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-09T12:00:00'))
  try {
    await act(async () => root.render(<Fixture />))
    expect(host.querySelector('.exercise-chart-caption').textContent).toContain('۲ جلسه')
    await act(async () => host.querySelector('.exercise-progress-range button:first-child').click())
    expect(host.querySelector('.exercise-chart-caption').textContent).toContain('۱ جلسه')
    await act(async () => host.querySelector('[aria-haspopup="dialog"]').click())
    const renderSheet = openSheet.mock.calls[0][0]
    await act(async () => root.render(<Fixture sheet={renderSheet(close)} />))
    expect(host.querySelector('.exercise-progress-picker [aria-pressed="true"]').textContent).toContain('پرس سینه')
    await act(async () => host.querySelector('.exercise-progress-picker [aria-pressed="false"]').click())
    expect(host.querySelector('.exercise-lift-select').textContent).toContain('اسکوات')
    expect(host.querySelector('.exercise-strength-value').textContent).toContain('۱۴۰')
    expect(close).toHaveBeenCalledOnce()
  } finally {
    await act(async () => root.unmount())
    vi.useRealTimers()
  }
})
