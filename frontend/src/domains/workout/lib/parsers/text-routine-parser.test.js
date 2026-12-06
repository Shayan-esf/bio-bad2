// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest'
import { parseTextToRoutine, extractSetsRepsWeight } from './text-routine-parser.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'

describe('extractSetsRepsWeight', () => {
  it('parses standard Persian digits with sets and reps', () => {
    const res = extractSetsRepsWeight('پرس سینه ۴ ست ۱۰ تایی با ۵۰ کیلو')
    expect(res.sets).toBe(4)
    expect(res.reps).toBe(10)
    expect(res.weight).toBe(50)
  })

  it('parses NxM multiplier pattern', () => {
    const res = extractSetsRepsWeight('اسکوات 3x8 با 80kg')
    expect(res.sets).toBe(3)
    expect(res.reps).toBe(8)
    expect(res.weight).toBe(80)
  })

  it('handles default values when sets/reps missing', () => {
    const res = extractSetsRepsWeight('شنا سوئدی')
    expect(res.sets).toBe(3)
    expect(res.reps).toBe(10)
    expect(res.weight).toBe(0)
  })

  it('does not confuse exercise name containing "با هالتر" with weight', () => {
    const res = extractSetsRepsWeight('پرس سینه با هالتر ۴ ست ۱۰ تایی')
    expect(res.sets).toBe(4)
    expect(res.reps).toBe(10)
    expect(res.weight).toBe(0)
  })

  it('parses weight with "با دمبل 15" without unit', () => {
    const res = extractSetsRepsWeight('بالاسینه دمبل ۳*۱۲ با دمبل ۱۵')
    expect(res.sets).toBe(3)
    expect(res.reps).toBe(12)
    expect(res.weight).toBe(15)
  })

  it('parses rest seconds when specified', () => {
    const res = extractSetsRepsWeight('ددلیفت ۳*۵ استراحت ۹۰ ثانیه')
    expect(res.sets).toBe(3)
    expect(res.reps).toBe(5)
    expect(res.restSec).toBe(90)
  })

  it('reads a pyramid as one set per rung', () => {
    const res = extractSetsRepsWeight('بالا سینه اسمیت 20-15-12-10')
    expect(res.sets).toBe(4)
    expect(res.reps).toBe(20)
    expect(res.ladder).toEqual([20, 15, 12, 10])
  })

  it('reads a bare star as a set count, not a rep count', () => {
    const res = extractSetsRepsWeight('پرس سینه دستگاه *3')
    expect(res.sets).toBe(3)
    expect(res.repsUnknown).toBe(true)
  })

  it('reads minutes written before the list marker', () => {
    const res = extractSetsRepsWeight('20 .10مین الپتیکال')
    expect(res.minutes).toBe(20)
  })

  it('keeps the bracket and star of «(4*)12+10» together', () => {
    const res = extractSetsRepsWeight('پرس سینه دستگاه + پرس نیمه پایین (4*)12+10')
    expect(res.sets).toBe(4)
    expect(res.reps).toBe(12)
  })
})

/* The note this screen exists for: the way a person actually writes a week — day headings, list
   numbers jammed against the name («1پرس…», «.2…»), two lifts on one line with the reps after a
   plus, a pyramid, a bare star and cardio in minutes. */
const REAL_NOTE = `روز اول
1پرس سینه دستگاه + پرس نیمه پایین (4*)12+10
.2پرس سینه دمبل چرخشی + موازی (4*)12+12
.3بالا سینه اسمیت 20-15-12-10
.4بالا سینه دمبل پرسی + دمبل جفت (4*)12+12
.5کراس از بالا دست موازی 5*20
.6پرس سینه دستگاه صندلی بالاترین نقطه تا حد ناتوانی *3
.7پشت بازو دیپ دستگاه 4*10
.8پشت بازو سیم کش 4*12
.9پشت بازو سیم کش تک دست برعکس 4*12
20 .10مین الپتیکال

روز دوم
.1زیر بغل دمبل کمر خم 4*12
.2زیر بغل اچ تک دست به پهلو 4*15
.3زیر بغل پول آور سیم کش با طناب 4*15
.4شکم با طناب سیم کش 4*30
.5زیر شکم خوابیده زانو خم 4*20
25 .11مین تردمیل روی شیب`

describe('a written week: the note split into its days', () => {
  const { routines, unmatched, stats } = parseTextToRoutine(REAL_NOTE)

  it('opens one session per day heading and keeps the heading as its name', () => {
    expect(routines.map(r => r.name)).toEqual(['روز اول', 'روز دوم'])
    expect(stats.sessions).toBe(2)
  })

  it('puts each day\'s lifts under its own heading', () => {
    expect(routines[0].ex.length).toBe(13) // 10 lines, three of them pairs
    expect(routines[1].ex.length).toBe(6)
  })

  it('names every row from the bank instead of a placeholder', () => {
    for (const r of routines) {
      for (const e of r.ex) {
        expect(e.name).toBeTruthy()
        expect(e.name).not.toBe('حرکت ورزشی')
        expect(EXIDX[e.id], `id ${e.id} of «${e.name}»`).toBeTruthy()
      }
    }
  })

  it('reads a two-lift line as a superset: adjacent rows, one group, reps in order', () => {
    const [first, second] = routines[0].ex
    expect(first.sg).toBeTruthy()
    expect(second.sg).toBe(first.sg)
    expect(first.sets).toBe(4)
    expect(first.reps).toBe(12)
    expect(second.sets).toBe(4)
    expect(second.reps).toBe(10)
    expect(first.note).toContain('سوپرست')
    expect(second.note).toContain('سوپرست')
  })

  it('keeps every pair adjacent, which is how the workout screen draws one', () => {
    const ex = routines[0].ex
    for (let i = 0; i < ex.length; i++) {
      if (!ex[i].sg) continue
      const next = ex[i + 1]
      if (next?.sg === ex[i].sg) { i++; continue }
      expect(ex.findIndex(e => e.sg === ex[i].sg)).toBe(i)
      expect(ex.filter(e => e.sg === ex[i].sg)).toHaveLength(2)
    }
  })

  it('reads a pyramid as four sets from its first rung and notes the rungs', () => {
    const smith = routines[0].ex.find(e => e.id === '0757')
    expect(smith).toMatchObject({ sets: 4, reps: 20 })
    expect(smith.note).toContain('هرم 20-15-12-10')
  })

  it('reads a bare star as sets and to-failure as a note, not a rep count', () => {
    // The machine press is written twice in this day; the second line is the bare-star one.
    const press = routines[0].ex.filter(e => e.id === '0576').at(-1)
    expect(press.sets).toBe(3)
    expect(press.note).toContain('تا ناتوانی')
  })

  it('reads cardio minutes as a timed row, one bout', () => {
    const elliptical = routines[0].ex.find(e => e.id === '2141')
    expect(elliptical).toMatchObject({ mode: 'time', sets: 1, sec: 20 * 60 })
    const treadmill = routines[1].ex.find(e => e.id === '3666')
    expect(treadmill).toMatchObject({ mode: 'time', sets: 1, sec: 25 * 60 })
  })

  it('leaves no line behind', () => {
    expect(unmatched).toEqual([])
    expect(stats.matched).toBe(19)
  })
})

describe('parseTextToRoutine', () => {
  it('converts multiline Persian text to a complete routine', () => {
    const text = `
      پرس سینه با هالتر ۴ ست ۱۰ تایی ۶۰ کیلو
      بالاسینه دمبل ۳*۱۲ با ۲۰ کیلو
      نشر از جانب ۳ تا ۱۵
    `
    const { routine, stats } = parseTextToRoutine(text)
    expect(routine).toBeDefined()
    expect(routine.ex.length).toBe(3)
    expect(stats.matched).toBe(3)
    expect(routine.ex[0].id).toBe('0025')
    expect(routine.ex[0].sets).toBe(4)
    expect(routine.ex[0].reps).toBe(10)
    expect(routine.ex[0].weight).toBe(60)
  })

  it('keeps the half of a pair the table knows when the other half is unknown', () => {
    const { routines, unmatched } = parseTextToRoutine('پرس سینه دستگاه + حرکت نامعلوم (4*)12+10')
    expect(routines[0].ex).toHaveLength(1)
    expect(routines[0].ex[0].id).toBe('0576')
    expect(unmatched).toHaveLength(1)
    expect(unmatched[0].line).toContain('حرکت نامعلوم')
    // The numbers were read off the line, so naming the half later keeps them.
    expect(unmatched[0].prescription).toMatchObject({ sets: 4, reps: 12 })
  })

  it('offers the closest bank names for a line it could not read', () => {
    const { unmatched } = parseTextToRoutine('حرکت عجیب و غریب سینه 3*12')
    expect(unmatched).toHaveLength(1)
    expect(unmatched[0].alternatives.length).toBeGreaterThan(0)
    expect(unmatched[0].alternatives[0]).toMatchObject({ id: expect.any(String), name: expect.any(String) })
  })

  it('answers a weekday heading in the numbering the plan\'s calendar reads', () => {
    const { routines } = parseTextToRoutine(`شنبه
پرس سینه با هالتر 4*10
سه‌شنبه
زیر بغل هالتر خم 4*10`)
    expect(routines.map(r => r.weekday)).toEqual([1, 4])
  })

  it('handles empty or blank text gracefully', () => {
    const { routine, stats, error } = parseTextToRoutine('')
    expect(routine.ex.length).toBe(0)
    expect(stats.matched).toBe(0)
    expect(error).toBeDefined()
  })

  it('parses sets x rep-range (3x10-12), Persian در, and timed holds like plank', () => {
    const range = extractSetsRepsWeight('پرس سینه 3x10-12 با 60kg')
    expect(range).toMatchObject({ sets: 3, reps: 12, repsMin: 10, weight: 60 })

    const dar = extractSetsRepsWeight('اسکوات ۴ در ۱۲ با وزنه ۸۰')
    expect(dar).toMatchObject({ sets: 4, reps: 12, weight: 80 })

    const { routine } = parseTextToRoutine('🔥 روز اول: شکم\n✅ پلانک ۳ ست ۶۰ ثانیه')
    expect(routine.ex).toHaveLength(1)
    expect(routine.ex[0]).toMatchObject({ mode: 'time', sets: 3, sec: 60 })
  })
})
