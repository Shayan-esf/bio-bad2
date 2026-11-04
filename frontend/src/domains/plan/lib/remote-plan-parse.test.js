import { describe, expect, it, vi, beforeEach } from 'vitest'
import { exerciseNameText } from '@shared/lib/i18n/format.js'

const api = vi.fn()
vi.mock('@shared/api/api.js', () => ({ api: (...a) => api(...a) }))

const { mapBackendAnswer, parseTextWithBackend, pickedExercise, storedRoutine } = await import('./remote-plan-parse.js')

// Trimmed from a real answer of POST /api/exercises/parse-text for a seven-line note, so the
// shapes below are the server's, not ones this test would like it to send.
const ANSWER = {
  ok: true,
  engine: 'catalog-v1',
  routines: [{
    key: 'r1',
    name: 'سینه و جلو بازو',
    sequence: 1,
    weekday: null,
    ex: [
      {
        id: '0025', nameFa: 'پرس سینه هالتر', nameEn: 'barbell bench press',
        sets: 4, reps: 10, repsMax: null, weight: 50, unit: 'kg', restSec: 60, sec: null,
        mode: 'reps', note: '', confidence: 'high', sourceLine: 1,
        alternatives: [{ id: '0045', nameFa: 'پرس سینه هالتر', score: 114 }],
      },
      {
        id: '0308', nameFa: 'قفسه سینه دمبل', nameEn: 'dumbbell fly',
        sets: 3, reps: 15, repsMax: null, weight: null, unit: null, restSec: 60, sec: null,
        mode: 'reps', note: 'فلای', confidence: 'low', sourceLine: 3,
        alternatives: [{ id: '3234', nameFa: 'قفسه سینه دمبل', score: 102 }],
      },
      {
        id: '0464', nameFa: 'پلانک', nameEn: 'front plank with twist',
        sets: 3, reps: null, repsMax: null, weight: null, unit: null, restSec: null, sec: 60,
        mode: 'time', note: '', confidence: 'high', sourceLine: 6, alternatives: [],
      },
    ],
  }, {
    key: 'r2',
    name: 'شنبه',
    sequence: null,
    weekday: 1,
    ex: [{
      id: 'my-1', nameFa: 'فلان حرکت من', nameEn: 'فلان حرکت من',
      sets: 3, reps: 10, repsMax: 12, weight: null, unit: null, restSec: 90, sec: null,
      mode: 'reps', note: 'هر پا', confidence: 'high', sourceLine: 8, alternatives: [],
    }],
  }],
  unmatchedLines: [{ line: 'یک خط که هیچ حرکتی نیست', index: 7, reason: 'not-found', alternatives: [] }],
  stats: { lines: 8, high: 4, low: 1, none: 1, routines: 2, matched: 5 },
  warnings: [],
}

beforeEach(() => { api.mockResolvedValue({}) })

describe('mapBackendAnswer', () => {
  it('turns each session of the answer into a routine of this app', () => {
    const mapped = mapBackendAnswer(ANSWER)
    expect(mapped.ok).toBe(true)
    expect(mapped.source).toBe('backend')
    expect(mapped.engine).toBe('catalog-v1')
    expect(mapped.routines).toHaveLength(2)
    expect(mapped.routines[0].name).toBe('سینه و جلو بازو')
    expect(mapped.routines[0].emoji).toBe('dumbbell')
    expect(mapped.routines[0].ex.map(e => e.name)).toEqual(['پرس سینه هالتر', 'قفسه سینه دمبل', 'پلانک'])
  })

  it('gives every routine its own id and keeps a catalogue id with its leading zero', () => {
    const mapped = mapBackendAnswer(ANSWER)
    expect(mapped.routines[0].id).not.toBe(mapped.routines[1].id)
    expect(mapped.routines[0].id).toMatch(/^[a-z0-9]+$/)
    expect(mapped.routines[0].ex[0].id).toBe('0025')
  })

  it('carries the review fields the preview chooses with', () => {
    const [low, high] = [mapBackendAnswer(ANSWER).routines[0].ex[1], mapBackendAnswer(ANSWER).routines[0].ex[0]]
    expect(low.confidence).toBe('low')
    expect(low.note).toBe('فلای')
    expect(low.alternatives).toEqual([{ id: '3234', name: 'قفسه سینه دمبل' }])
    expect(high.confidence).toBe('high')
  })

  it('reads a hold as seconds and never as repetitions', () => {
    const plank = mapBackendAnswer(ANSWER).routines[0].ex[2]
    expect(plank.mode).toBe('time')
    expect(plank.sec).toBe(60)
    expect('reps' in plank).toBe(false)
    expect(plank.sets).toBe(3)
  })

  it('reads a written range as the app stores one: reps is the top, repsMin the bottom', () => {
    const ranged = mapBackendAnswer(ANSWER).routines[1].ex[0]
    expect(ranged.reps).toBe(12)
    expect(ranged.repsMin).toBe(10)
    expect('repsMax' in ranged).toBe(false)
    expect(ranged.restSec).toBe(90)
  })

  it('keeps the day the note named, and the lines it could not answer in both shapes', () => {
    const mapped = mapBackendAnswer(ANSWER)
    expect(mapped.routines[0].sequence).toBe(1)
    expect(mapped.routines[1].weekday).toBe(1)
    expect(mapped.unmatchedLines).toEqual(['یک خط که هیچ حرکتی نیست'])
    expect(mapped.unmatched[0].alternatives).toEqual([])
    expect(mapped.stats.matched).toBe(5)
  })

  it('reads a body that has nothing in it as nothing, without throwing', () => {
    const mapped = mapBackendAnswer({ ok: true })
    expect(mapped.routines).toEqual([])
    expect(mapped.unmatchedLines).toEqual([])
  })
})

describe('parseTextWithBackend', () => {
  it('sends the note, the person’s own exercises and their kit', async () => {
    api.mockResolvedValue(ANSWER)
    const res = await parseTextWithBackend('متن', {
      customs: [{ id: 'my-1', n: 'فلان حرکت من' }],
      equipment: ['barbell'],
      defaults: { sets: 4 },
    })
    const [path, opts] = api.mock.calls[0]
    expect(path).toBe('/api/exercises/parse-text')
    expect(opts.method).toBe('POST')
    expect(JSON.parse(opts.body)).toEqual({
      text: 'متن', customs: [{ id: 'my-1', n: 'فلان حرکت من' }], equipment: ['barbell'], defaults: { sets: 4 },
    })
    expect(res.ok).toBe(true)
    expect(res.routines).toHaveLength(2)
  })

  // api() throws rather than returning an error, and only `code` and `status` say which kind it
  // was. A rejection built outside the call would sit unhandled for a tick and fail the test.
  it.each([
    [{ code: 'not-paired', status: 0 }, 'not-paired'],
    [{ code: 'timeout' }, 'timeout'],
    [{ code: 'bad-response', status: 200 }, 'bad-response'],
    [{ status: 503 }, 'server'],
    [{ status: 429 }, 'locked'],
    [{ status: 401 }, 'signed-out'],
    [{ status: 403 }, 'forbidden'],
    [{ status: 413 }, 'too-large'],
    [{}, 'offline'],
  ])('names why the server could not answer (%#)', async (spec, status) => {
    api.mockImplementation(() => { throw Object.assign(new Error('the server said no'), spec) })
    expect(await parseTextWithBackend('متن')).toEqual({ ok: false, status })
  })

  it('falls back when the server answered but matched nothing', async () => {
    api.mockResolvedValue({ ok: true, routines: [], unmatchedLines: [], stats: {} })
    expect(await parseTextWithBackend('یک خط بی‌ربط')).toEqual({ ok: false, status: 'empty' })
  })

  it('falls back when the routine it returned has no exercises', async () => {
    api.mockResolvedValue({ ok: true, routines: [{ key: 'r1', name: 'خالی', ex: [] }] })
    expect((await parseTextWithBackend('متن')).ok).toBe(false)
  })
})

describe('pickedExercise', () => {
  // The row the app's exercise picker hands back: a catalogue entry, named the way the app names it.
  const PICK = { id: '0123', n: 'incline dumbbell press', fa: 'پرس بالاسینه دمبل' }

  it('keeps the numbers the line said instead of starting at the defaults', () => {
    const read = {
      line: 'حرکت من ۴ ست ۱۲ تایی با ۵۰ کیلو',
      prescription: { sets: 4, reps: 12, repsMax: null, weight: 50, unit: 'kg', restSec: 60, sec: null, mode: 'reps' },
      alternatives: [],
    }
    const ex = pickedExercise(PICK, read)
    expect(ex.id).toBe('0123')
    expect(ex.name).toBe(exerciseNameText(PICK))
    expect(ex).toMatchObject({ sets: 4, reps: 12, weight: 50, restSec: 60, confidence: 'high' })
    expect(ex.alternatives).toEqual([])
    // the words they wrote stay on the row that stands for them
    expect(ex.note).toBe(read.line)
  })

  it('starts a line that said nothing at what the plan form starts at', () => {
    expect(pickedExercise(PICK, { line: 'یک خط بی‌عدد', alternatives: [] }))
      .toMatchObject({ sets: 3, reps: 10, restSec: 60 })
  })

  it('keeps a hold as seconds', () => {
    const ex = pickedExercise(PICK, {
      line: 'حرکت ناشناخته ۳ ست ۶۰ ثانیه',
      prescription: { sets: 3, reps: null, repsMax: null, weight: null, unit: null, restSec: null, sec: 60, mode: 'time' },
      alternatives: [],
    })
    expect(ex.mode).toBe('time')
    expect(ex.sec).toBe(60)
    expect('reps' in ex).toBe(false)
  })

  it('is a row the plan stores as it stands', () => {
    const routine = mapBackendAnswer(ANSWER).routines[0]
    routine.ex.push(pickedExercise(PICK, ANSWER.unmatchedLines[0]))
    const stored = storedRoutine(routine)
    expect(stored.ex).toHaveLength(4)
    expect(stored.ex[3].id).toBe('0123')
    expect('confidence' in stored.ex[3]).toBe(false)
  })
})

describe('storedRoutine', () => {
  it('keeps the plan and drops what only the review screen used', () => {
    const stored = storedRoutine(mapBackendAnswer(ANSWER).routines[0])
    expect(stored.ex.map(e => e.id)).toEqual(['0025', '0308', '0464'])
    expect(stored.ex[0].sets).toBe(4)
    expect(stored.ex[0].weight).toBe(50)
    expect(stored.ex[0].restSec).toBe(60)
    expect(stored.ex[1].note).toBe('فلای')
    for (const e of stored.ex) {
      expect('confidence' in e).toBe(false)
      expect('alternatives' in e).toBe(false)
      expect('sourceLine' in e).toBe(false)
      expect('nameEn' in e).toBe(false)
    }
    expect('sequence' in stored).toBe(false)
    expect('weekday' in stored).toBe(false)
  })

  it('drops a range whose bottom was edited up to its top', () => {
    const routine = mapBackendAnswer(ANSWER).routines[1]
    routine.ex[0].reps = 8
    expect(storedRoutine(routine).ex[0].repsMin).toBeUndefined()
    routine.ex[0].reps = 20
    expect(storedRoutine(routine).ex[0].repsMin).toBe(10)
  })
})
