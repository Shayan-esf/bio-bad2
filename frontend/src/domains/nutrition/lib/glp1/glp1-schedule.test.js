import { describe, expect, it } from 'vitest'
import { getGlp1ReminderSlots, getGlp1Schedule } from './glp1-schedule.js'
import { addGlp1Injection } from './glp1-store.js'

describe('GLP-1 scheduled schedule', () => {
  const protocol = { drugId: 'semaglutide', currentDoseMg: 0.5, scheduleStart: '2026-12-01T10:00' }
  const now = new Date('2026-12-02T12:00')
  const shot = { id: 'existing', drugId: 'semaglutide', doseMg: 0.25, date: new Date('2026-12-02T09:30').toISOString(), plannedFor: '2026-12-01T10:00' }

  it('moves weekly notifications to the selected day and time while preserving injection slots', () => {
    const state = { protocol: { ...protocol, reminderDay: 6, reminderTime: '09:15' }, injections: [] }
    expect(getGlp1ReminderSlots(state, now)[0]).toMatchObject({
      key: '2026-12-08T10:00',
      date: new Date('2026-12-05T09:15'),
    })
    expect(getGlp1Schedule(state, now).next.date).toEqual(new Date('2026-12-08T10:00'))
  })

  it('keeps the prescribed date and dose when recording a late injection', () => {
    const state = { protocol, injections: [] }
    expect(getGlp1Schedule(state, now).overdue.key).toBe(shot.plannedFor)
    const updated = addGlp1Injection(state, shot)
    expect(getGlp1Schedule(updated, now).overdue).toBeNull()
    expect(getGlp1Schedule(updated, now).next.key).toBe('2026-12-08T10:00')
    expect(updated.protocol.currentDoseMg).toBe(0.5)
  })

  it('edits by id and rejects a second entry for the same planned slot', () => {
    const state = { protocol, injections: [shot] }
    expect(addGlp1Injection(state, { ...shot, id: 'duplicate' })).toBe(state)
    expect(addGlp1Injection(state, { ...shot, note: 'edited' }).injections).toEqual([
      expect.objectContaining({ id: shot.id, note: 'edited', plannedFor: shot.plannedFor }),
    ])
  })
})
