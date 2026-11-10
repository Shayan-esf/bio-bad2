import { describe, expect, it } from 'vitest'
import {
  COACH_BANK_MIGRATED_FLAG,
  LEGACY_BANK_KEYS,
  addBankItem,
  findFoodBankRecords,
  makeBankItem,
  migrateLegacyLocalStorage,
  patchBankItem,
  removeBankItem,
  selectByKind,
} from './coach-bank.js'

function fakeStorage(entries = {}) {
  const map = new Map(Object.entries(entries))
  return {
    getItem: key => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: key => map.delete(key),
    dump: () => Object.fromEntries(map),
  }
}

const NOW = Date.parse('2026-11-06T10:00:00.000Z')

describe('coach bank records', () => {
  it('tags every record with a kind and keeps the payload the appliers read', () => {
    const item = makeBankItem({
      kind: 'workout',
      title: 'پوش / پول / لگز',
      payload: { days: [{ title: 'روز ۱' }], split: 'PPL' },
      coachId: 'coach_1',
      now: NOW,
    })

    expect(item).toMatchObject({
      kind: 'workout',
      title: 'پوش / پول / لگز',
      coachId: 'coach_1',
      source: 'custom',
      isCoachBank: true,
    })
    expect(item.id).toMatch(/^cbank_/)
    expect(item.createdAt).toBe(new Date(NOW).toISOString())
    expect(item.payload.days).toHaveLength(1)
  })

  it('adds to the front, patches in place and removes by id', () => {
    const first = makeBankItem({ kind: 'diet', title: 'کات', now: NOW })
    const second = makeBankItem({ kind: 'supplement', title: 'استک حجم', now: NOW })

    let bank = addBankItem([], first)
    bank = addBankItem(bank, second)
    expect(bank.map(b => b.id)).toEqual([second.id, first.id])

    const patched = patchBankItem(bank, first.id, { title: 'کات سخت' }, NOW + 1000)
    expect(patched.find(b => b.id === first.id).title).toBe('کات سخت')
    expect(patched.find(b => b.id === first.id).updatedAt).toBe(new Date(NOW + 1000).toISOString())
    expect(patched.find(b => b.id === second.id).updatedAt).toBe(new Date(NOW).toISOString())

    expect(removeBankItem(patched, second.id).map(b => b.id)).toEqual([first.id])
  })

  it('splits the bank by kind and hands food records back in picker shape', () => {
    const bank = [
      makeBankItem({ kind: 'workout', title: 'PPL', now: NOW }),
      makeBankItem({ kind: 'food', title: 'خورش', payload: { nameFa: 'خورش', kcalPer100g: 120 }, now: NOW }),
      makeBankItem({
        kind: 'exercise',
        title: 'پرس سینه دمبل دست مربی',
        payload: {
          id: 'cex_1',
          name: 'پرس سینه دمبل دست مربی',
          gifUrl: 'https://example.com/coach.gif',
          cues: { fa: ['کتف‌ها قفل به نیمکت'] },
          mistakes: { fa: ['قوس دادن شدید به کمر'] },
        },
        now: NOW,
      }),
    ]

    expect(selectByKind(bank, 'workout')).toHaveLength(1)
    expect(selectByKind(bank, 'food')[0].title).toBe('خورش')
    expect(selectByKind(bank, 'exercise')).toHaveLength(1)
    expect(selectByKind(bank, 'exercise')[0].payload.gifUrl).toBe('https://example.com/coach.gif')
    expect(selectByKind(bank, 'exercise')[0].payload.cues.fa).toEqual(['کتف‌ها قفل به نیمکت'])
    expect(selectByKind(undefined, 'food')).toEqual([])
    expect(findFoodBankRecords(bank)).toEqual([{ nameFa: 'خورش', kcalPer100g: 120 }])
  })
})

describe('migrating the device-only libraries', () => {
  const legacyRoutines = [{ id: 'custom_split_1', title: 'الگوی مربی', desc: 'حجم', days: [{ title: 'روز ۱' }] }]
  const legacyFoods = [{ id: 'coach_fav_9', nameFa: 'خورش فسنجان', categoryFa: 'غذاهای شخصی من' }]

  it('moves both libraries with derived ids and renames the old keys', () => {
    const storage = fakeStorage({
      [LEGACY_BANK_KEYS.routines]: JSON.stringify(legacyRoutines),
      [LEGACY_BANK_KEYS.foods]: JSON.stringify(legacyFoods),
    })

    const { items, migrated } = migrateLegacyLocalStorage(storage, { coachId: 'coach_1' })

    expect(items.map(i => i.id)).toEqual(['cbank_custom_split_1', 'cbank_coach_fav_9'])
    expect(items[0]).toMatchObject({ kind: 'workout', title: 'الگوی مربی', coachId: 'coach_1' })
    expect(items[0].payload).toEqual({ days: [{ title: 'روز ۱' }], split: 'الگوی مربی' })
    expect(items[1].payload.nameFa).toBe('خورش فسنجان')
    expect(migrated).toEqual([LEGACY_BANK_KEYS.routines, LEGACY_BANK_KEYS.foods])

    const after = storage.dump()
    expect(after[LEGACY_BANK_KEYS.routines]).toBeUndefined()
    expect(after[`${LEGACY_BANK_KEYS.routines}_migrated_v1`]).toContain('custom_split_1')
    expect(after[`${LEGACY_BANK_KEYS.foods}_migrated_v1`]).toContain('خورش فسنجان')
    expect(after[COACH_BANK_MIGRATED_FLAG]).toBeTruthy()
  })

  it('runs only once and leaves an empty device alone', () => {
    const storage = fakeStorage({
      [LEGACY_BANK_KEYS.routines]: JSON.stringify(legacyRoutines),
    })
    migrateLegacyLocalStorage(storage, { coachId: 'coach_1' })

    expect(migrateLegacyLocalStorage(storage, { coachId: 'coach_1' }).items).toEqual([])
    expect(migrateLegacyLocalStorage(fakeStorage(), {}).items).toEqual([])
  })

  it('drops unreadable json instead of throwing', () => {
    const storage = fakeStorage({ [LEGACY_BANK_KEYS.foods]: '{not json' })
    expect(migrateLegacyLocalStorage(storage, {}).items).toEqual([])
  })
})
