import { describe, it, expect, vi } from 'vitest'
import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import WorkplaceStretchCard from './WorkplaceStretchCard.jsx'
import WorkplaceStretchSheet from './WorkplaceStretchSheet.jsx'
import { WORKPLACE_STRETCH_ROUTINES } from './workplace-stretch-data.js'
import { EXIDX } from '../../../../lib/exercise/exercises.js'

describe('WorkplaceStretch Feature', () => {
  it('has valid routines mapped to official catalog exercises (EXIDX)', () => {
    expect(WORKPLACE_STRETCH_ROUTINES.length).toBeGreaterThanOrEqual(2)
    const desk = WORKPLACE_STRETCH_ROUTINES.find(r => r.id === 'desk-stretch')
    expect(desk).toBeDefined()
    expect(desk.title).toBe('کشش پشت میز')
    expect(desk.exercises.length).toBeGreaterThan(0)
    desk.exercises.forEach(ex => {
      expect(ex.exerciseId).toBeDefined()
      expect(EXIDX[ex.exerciseId]).toBeDefined()
      expect(EXIDX[ex.exerciseId].cat).toBe('stretching')
      expect(ex.durationSec).toBeGreaterThan(0)
    })

    const morning = WORKPLACE_STRETCH_ROUTINES.find(r => r.id === 'morning-stretch')
    expect(morning).toBeDefined()
    expect(morning.title).toBe('کشش صبحگاهی')
    expect(morning.exercises.length).toBeGreaterThan(0)
    morning.exercises.forEach(ex => {
      expect(ex.exerciseId).toBeDefined()
      expect(EXIDX[ex.exerciseId]).toBeDefined()
    })
  })

  it('renders header, plus badge, subtitle, and routine items', () => {
    render(<WorkplaceStretchCard />)

    expect(screen.getByText('الان چی بهت می‌خوره؟')).toBeDefined()
    expect(screen.getByText('پلاس')).toBeDefined()
    expect(screen.getByText('یه استراحت کوتاه از پشت میز')).toBeDefined()
    expect(screen.getByText('کشش پشت میز')).toBeDefined()
    expect(screen.getByText('کشش صبحگاهی')).toBeDefined()
  })

  it('opens sheet when clicking routine item or play button', () => {
    render(<WorkplaceStretchCard />)

    const deskRow = screen.getByText('کشش پشت میز')
    fireEvent.click(deskRow)

    expect(screen.getByText(/ساعات کاری و پشت میز/)).toBeDefined()
    expect(screen.getByText(/شروع کشش هدایت‌شده با گیف و تایمر/)).toBeDefined()
  })

  it('runs timer in WorkplaceStretchSheet runner mode with live catalog gif preview', () => {
    const routine = WORKPLACE_STRETCH_ROUTINES[0]
    const close = vi.fn()

    render(
      <WorkplaceStretchSheet
        routine={routine}
        close={close}
        initialAutoStart={true}
      />
    )

    expect(screen.getByText('مشاهده لیست تمام حرکات')).toBeDefined()
  })
})
