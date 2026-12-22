import { describe, it, expect } from 'vitest'
import {
  getSportMedAlerts,
  buildSmartScheduleHints,
  buildDoctorBriefText,
} from './sport-med-insights.js'

describe('sport-med-insights engine', () => {
  it('detects beta-blocker, NSAID, and GLP-1 sport alerts', () => {
    const alerts = getSportMedAlerts(['پروپرانولول ۱۰', 'ژلوفن ۴۰۰', 'مانجارو'])
    const ids = alerts.map(a => a.id)
    expect(ids).toContain('beta_blocker')
    expect(ids).toContain('nsaid_workout')
    expect(ids).toContain('glp1_hydration')
  })

  it('computes smart schedule hints from wake and sleep times', () => {
    const hints = buildSmartScheduleHints(['لووتیروکسین', 'منیزیم', 'ویتامین D3'], '07:00', '23:00')
    expect(hints.find(h => h.medication === 'لووتیروکسین')?.suggestedTime).toBe('07:15')
    expect(hints.find(h => h.medication === 'منیزیم')?.suggestedTime).toBe('22:00')
    expect(hints.find(h => h.medication === 'ویتامین D3')?.suggestedTime).toBe('13:30')
  })

  it('builds a readable Persian doctor brief text', () => {
    const text = buildDoctorBriefText({
      medications: [{ name: 'متفورمین ۵۰۰', time: '08:00' }],
      drugAllergiesSummary: 'پنی‌سیلین‌ها',
      conditionsSummary: 'دیابت',
      sideEffects: ['nausea'],
      date: '1405-10-01',
    })
    expect(text).toContain('پنی‌سیلین‌ها')
    expect(text).toContain('متفورمین ۵۰۰')
    expect(text).toContain('تهوع')
  })
})
