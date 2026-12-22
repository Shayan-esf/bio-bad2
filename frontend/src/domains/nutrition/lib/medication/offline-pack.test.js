import { describe, it, expect } from 'vitest'
import { checkOfflineMedicationSafety, saveOfflinePackData, deleteOfflinePack } from './offline-pack.js'

describe('offline medication safety engine', () => {
  it('detects both DDInter drug interactions and drug allergies 100% offline', async () => {
    await saveOfflinePackData({
      schema: 1,
      version: 'test12345678',
      complete: true,
      drugCount: 3,
      interactionCount: 1,
      drugs: { warfarin: 1, acetylsalicylicacid: 2, amoxicillin: 3 },
      pairs: { major: ['1:2'], moderate: [], minor: [] },
      aliases: { وارفارین: 'warfarin', آسپرین: 'aspirin', آموکسیسیلین: 'amoxicillin' },
      allergyRules: [
        {
          id: 'penicillin',
          labelFa: 'پنی‌سیلین‌ها',
          pattern: '(?:پنی\\s*سیلین|آموکسی\\s*سیلین|amoxicillin|penicillin)',
        },
      ],
    })

    const interactionRes = checkOfflineMedicationSafety('آسپرین', ['وارفارین'], [])
    expect(interactionRes.checkedOffline).toBe(true)
    expect(interactionRes.interactions.length).toBe(1)
    expect(interactionRes.interactions[0].severity).toBe('major')

    const allergyRes = checkOfflineMedicationSafety('آموکسی‌سیلین ۵۰۰', [], ['penicillin'])
    expect(allergyRes.checkedOffline).toBe(true)
    expect(allergyRes.allergyConflicts.length).toBe(1)
    expect(allergyRes.allergyConflicts[0].allergyId).toBe('penicillin')

    await deleteOfflinePack()
  })
})
