import { describe, it, expect } from 'vitest'
import {
  SPORTS_CONFIG,
  STANDARD_EXERCISES_CATALOG,
  generateAiPrompt,
  parseAndNormalizePlan
} from './plan-importer.js'

describe('plan-importer', () => {
  it('provides configuration and sample plans for bodybuilding by default', () => {
    expect(SPORTS_CONFIG.bodybuilding).toBeDefined()
    expect(SPORTS_CONFIG.bodybuilding.samplePlan.opengym_plan).toBe(1)
    expect(SPORTS_CONFIG.bodybuilding.samplePlan.sport).toBe('bodybuilding')
    expect(SPORTS_CONFIG.bodybuilding.samplePlan.routines.length).toBeGreaterThan(0)
  })

  it('generates Persian AI prompts containing valid JSON schemas', () => {
    const prompt = generateAiPrompt('bodybuilding')
    expect(prompt).toContain('بدنسازی')
    expect(prompt).toContain('opengym_plan')
    expect(prompt).toContain('routines')
  })

  it('parses and normalizes standard JSON with sport bodybuilding', () => {
    const sample = SPORTS_CONFIG.bodybuilding.samplePlan
    const res = parseAndNormalizePlan(JSON.stringify(sample), 'kg')
    expect(res.routineCount).toBe(sample.routines.length)
    expect(res.bundle.name).toContain('بدنسازی')
  })

  it('handles markdown codeblocks and Persian digits in JSON', () => {
    const raw = `\`\`\`json
{
  "opengym_plan": 1,
  "name": "برنامه تست",
  "week": { "شنبه": ["r-1"] },
  "routines": [
    {
      "id": "r-1",
      "name": "تست",
      "ex": [
        { "name": "پرس سینه با هالتر", "sets": 4, "reps": 10, "weight": 60 }
      ]
    }
  ]
}
\`\`\``
    const res = parseAndNormalizePlan(raw, 'kg')
    expect(res.routineCount).toBe(1)
    expect(res.exerciseCount).toBe(1)
    expect(res.bundle.week['6']).toEqual(['r-1'])
  })

  it('automatically registers unknown exercises as custom exercises without dropping them', () => {
    const raw = {
      opengym_plan: 1,
      name: 'برنامه با حرکت ابداعی',
      routines: [
        {
          id: 'r-custom',
          name: 'حرکات خاص',
          ex: [
            { name: 'حرکت ابداعی فوق‌العاده برای رشد سینه', sets: 3, reps: 12, weight: 20 }
          ]
        }
      ]
    }
    const res = parseAndNormalizePlan(raw, 'kg')
    expect(res.routineCount).toBe(1)
    expect(res.exerciseCount).toBe(1)
    expect(res.bundle.customEx.length).toBe(1)
    expect(res.bundle.customEx[0].n).toBe('حرکت ابداعی فوق‌العاده برای رشد سینه')
  })

  it('provides a rich STANDARD_EXERCISES_CATALOG with valid canonical exercise IDs', () => {
    expect(STANDARD_EXERCISES_CATALOG.length).toBeGreaterThan(30)
    const bench = STANDARD_EXERCISES_CATALOG.find(e => e.id === '0025')
    expect(bench).toBeDefined()
    expect(bench.nameFa).toContain('پرس سینه')
  })

  it('intelligently resolves canonical exercise IDs from Persian names and unpadded IDs', () => {
    const raw = {
      opengym_plan: 1,
      name: 'برنامه هوش مصنوعی با نام‌های فارسی',
      routines: [
        {
          id: 'r-ai',
          name: 'روز فول بادی',
          ex: [
            { name: 'پرس سینه با هالتر', sets: 4, reps: 10, weight: 70 },
            { id: '43', name: 'اسکوات هالتر', sets: 4, reps: 8, weight: 90 },
            { name: 'پرس بالاسینه دمبل', sets: 3, reps: 12, weight: 24 },
            { name: 'بارفیکس دست باز', sets: 3, reps: 8, weight: 0 },
            { name: 'پشت بازو سیم‌کش طناب', sets: 3, reps: 12, weight: 25 }
          ]
        }
      ]
    }
    const res = parseAndNormalizePlan(raw, 'kg')
    const exList = res.bundle.routines[0].ex
    expect(exList[0].id).toBe('0025') // barbell bench press
    expect(exList[1].id).toBe('0043') // padded from '43'
    expect(exList[2].id).toBe('0314') // dumbbell incline bench press
    expect(exList[3].id).toBe('0652') // pull-up
    expect(exList[4].id).toBe('1605') // cable triceps pushdown
  })

  it('embeds equipment profile constraints in generated AI prompt', () => {
    const mockS = {
      equipProfiles: [{ id: 'p1', name: 'خانه', equipment: ['dumbbell', 'bench'] }],
      activeEquipId: 'p1',
      equipFilterOn: true,
      unit: 'kg'
    }
    const prompt = generateAiPrompt('bodybuilding', mockS)
    expect(prompt).toContain('خانه')
    expect(prompt).toContain('dumbbell')
    expect(prompt).toContain('bench')
  })
})

