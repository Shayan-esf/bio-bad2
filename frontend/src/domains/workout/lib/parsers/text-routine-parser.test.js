import { describe, it, expect } from 'vitest'
import { parseTextToRoutine, extractSetsRepsWeight } from './text-routine-parser.js'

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

  it('handles empty or blank text gracefully', () => {
    const { routine, stats, error } = parseTextToRoutine('')
    expect(routine.ex.length).toBe(0)
    expect(stats.matched).toBe(0)
    expect(error).toBeDefined()
  })
})
