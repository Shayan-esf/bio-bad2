import { describe, expect, it } from 'vitest'
import { parseCsvExercises } from './csv.js'

describe('parseCsvExercises', () => {
  it('returns nothing for an empty or header-only file', () => {
    expect(parseCsvExercises('')).toEqual([])
    expect(parseCsvExercises('name,bodypart\n')).toEqual([])
  })

  it('maps the header row onto the exercise fields with defaults', () => {
    const csv = [
      'name,nameFa,bodypart,equipment,category,difficulty,instructions,rest',
      'Bench Press,پرس سینه,chest,barbell,strength,advanced,"Grip;Lower;Press",90',
    ].join('\n')

    expect(parseCsvExercises(csv)).toEqual([
      {
        n: 'Bench Press',
        nameFa: 'پرس سینه',
        bp: 'chest',
        eq: 'barbell',
        cat: 'strength',
        difficulty: 'advanced',
        desc: '',
        instructions: ['Grip', 'Lower', 'Press'],
        tempo: '',
        rest: 90,
        img: '',
        gif: '',
      },
    ])
  })

  it('uses the short aliases and falls back for missing columns', () => {
    const csv = ['n,bp', 'Squat,upper legs'].join('\n')
    const [row] = parseCsvExercises(csv)

    expect(row).toMatchObject({
      n: 'Squat',
      nameFa: '',
      bp: 'upper legs',
      eq: 'bodyweight',
      cat: 'strength',
      difficulty: 'intermediate',
      rest: 60,
    })
  })

  it('keeps commas inside quoted cells', () => {
    const csv = ['name,equipment', '"Row, seated",barbell'].join('\n')
    const [row] = parseCsvExercises(csv)

    expect(row.n).toBe('Row, seated')
    expect(row.eq).toBe('barbell')
  })
})
