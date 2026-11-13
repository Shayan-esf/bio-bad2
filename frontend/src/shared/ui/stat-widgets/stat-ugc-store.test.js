// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  UGC_MAX_ENTRIES,
  UGC_MAX_PHOTOS,
  UGC_STORAGE_KEY,
  addUgcEntry,
  entriesFor,
  loadUgcEntries,
  removeUgcEntry,
  saveUgcEntries,
  trimUgcEntries,
} from './stat-ugc-store.js'

const entry = (id, extra = {}) => ({
  id,
  scope: 'activity',
  statKey: 'month',
  tierId: 'gold',
  note: `note ${id}`,
  createdAt: Number(id.replace(/\D/g, '')) || 1,
  ...extra,
})

beforeEach(() => localStorage.clear())
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('stat UGC store', () => {
  it('round-trips entries through localStorage', () => {
    const result = addUgcEntry(entry('e1'))
    expect(result.ok).toBe(true)
    expect(loadUgcEntries()).toHaveLength(1)
    expect(JSON.parse(localStorage.getItem(UGC_STORAGE_KEY))[0].note).toBe('note e1')
  })

  it('replaces an entry with the same id instead of duplicating it', () => {
    addUgcEntry(entry('e1'))
    addUgcEntry(entry('e1', { note: 'edited' }))
    const list = loadUgcEntries()
    expect(list).toHaveLength(1)
    expect(list[0].note).toBe('edited')
  })

  it('removes one entry and leaves the rest', () => {
    addUgcEntry(entry('e1'))
    addUgcEntry(entry('e2'))
    const result = removeUgcEntry('e1')
    expect(result.entries.map((e) => e.id)).toEqual(['e2'])
  })

  it('filters the timeline by scope and metric', () => {
    const list = [entry('e1'), entry('e2', { statKey: 'total' }), entry('e3', { scope: 'plan' })]
    expect(entriesFor(list, 'activity', 'month').map((e) => e.id)).toEqual(['e1'])
    expect(entriesFor(list, 'plan', 'month').map((e) => e.id)).toEqual(['e3'])
  })

  it('caps the log and keeps photos only on the newest entries', () => {
    const list = Array.from({ length: UGC_MAX_ENTRIES + 5 }, (_, i) => entry(`e${i + 1}`, { photo: 'data:image/jpeg;base64,AA' }))
    const trimmed = trimUgcEntries(list)
    expect(trimmed).toHaveLength(UGC_MAX_ENTRIES)
    expect(trimmed.filter((e) => e.photo)).toHaveLength(UGC_MAX_PHOTOS)
    expect(trimmed[0].id).toBe(`e${UGC_MAX_ENTRIES + 5}`)
  })

  it('drops photos rather than the words when storage refuses the write', () => {
    const store = new Map()
    let calls = 0
    vi.stubGlobal('localStorage', {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => {
        calls += 1
        if (calls === 1) throw new Error('QuotaExceededError')
        store.set(key, value)
      },
    })
    const result = saveUgcEntries([entry('e1', { photo: 'data:image/jpeg;base64,AA' })])
    expect(result.ok).toBe(true)
    expect(result.photoDropped).toBe(true)
    expect(result.entries[0].photo).toBeNull()
    expect(result.entries[0].note).toBe('note e1')
  })

  it('reports failure when even the light write is refused', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => { throw new Error('QuotaExceededError') },
    })
    const result = saveUgcEntries([entry('e1')])
    expect(result.ok).toBe(false)
  })

  it('ignores corrupt storage instead of throwing', () => {
    localStorage.setItem(UGC_STORAGE_KEY, '{not json')
    expect(loadUgcEntries()).toEqual([])
    localStorage.setItem(UGC_STORAGE_KEY, JSON.stringify([{ nope: true }, entry('e9')]))
    expect(loadUgcEntries().map((e) => e.id)).toEqual(['e9'])
  })
})