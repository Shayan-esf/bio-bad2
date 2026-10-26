#!/usr/bin/env node
// CLI utility to manage, scaffold, and check progress for exercise coaching data (cues, mistakes, tempo, rest).
//
// Usage:
//   node scripts/catalogue/enrich-coaching.mjs --status
//   node scripts/catalogue/enrich-coaching.mjs --phases
//   node scripts/catalogue/enrich-coaching.mjs --phase 1
//   node scripts/catalogue/enrich-coaching.mjs --filter bp=chest,eq=barbell
//   node scripts/catalogue/enrich-coaching.mjs --scaffold <id>

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const CAT = path.join(ROOT, 'catalogue')
const EX_DIR = path.join(CAT, 'exercises')
const COACH_DIR = path.join(CAT, 'coaching')
const FA_FILE = path.join(CAT, 'i18n/fa.json')

if (!fs.existsSync(COACH_DIR)) {
  fs.mkdirSync(COACH_DIR, { recursive: true })
}

// 5 Development Phases based on filters
export const PHASES = [
  {
    phase: 1,
    titleFa: 'فاز ۱: حرکات چندمفصلی پایه وزن آزاد (Big Compounds)',
    titleEn: 'Foundation Free-Weight Compounds',
    filter: (e) =>
      ['barbell', 'dumbbell'].includes(e.equipment) &&
      ['chest', 'back', 'upper legs'].includes(e.bodyPart) &&
      !e.variantOf
  },
  {
    phase: 2,
    titleFa: 'فاز ۲: دستگاه‌ها و سیم‌کش‌های بدنسازی (Gym Machines & Cables)',
    titleEn: 'Gym Machines & Cables Hypertrophy',
    filter: (e) =>
      ['cable', 'leverage machine', 'smith machine'].includes(e.equipment) &&
      !e.variantOf
  },
  {
    phase: 3,
    titleFa: 'فاز ۳: سرشانه، بازوها و ساق (Shoulders, Arms & Calves)',
    titleEn: 'Shoulders, Arms & Calves Isolation',
    filter: (e) =>
      ['shoulders', 'upper arms', 'lower legs'].includes(e.bodyPart) &&
      !['stretching', 'mobility'].includes(e.category) &&
      !e.variantOf
  },
  {
    phase: 4,
    titleFa: 'فاز ۴: شکم، تنه، پلیومتریک و وزن بدن (Core & Bodyweight)',
    titleEn: 'Core, Bodyweight & Plyometrics',
    filter: (e) =>
      (e.bodyPart === 'waist' || e.equipment === 'body weight' || e.category === 'plyometrics') &&
      !e.variantOf
  },
  {
    phase: 5,
    titleFa: 'فاز ۵: موبیلیتی، حرکات کششی و توانبخشی (Mobility & Rehab)',
    titleEn: 'Mobility, Stretching & Flexibility',
    filter: (e) =>
      (['stretching', 'mobility', 'rehab', 'yoga'].includes(e.category) ||
        ['neck', 'cardio'].includes(e.bodyPart)) &&
      !e.variantOf
  }
]

export const TIER_1_IDS = [
  '0025', // barbell bench press
  '0032', // barbell deadlift
  '0043', // barbell full squat
  '0027', // barbell bent over row
  '0091', // barbell seated overhead press
  '0652', // pull-up
  '0251', // chest dip
  '0033', // barbell decline bench press
  '0047', // barbell incline bench press
  '0085', // barbell romanian deadlift
  '0095', // barbell front squat
  '0108', // barbell hip thrust
  '0287', // dumbbell bench press
  '0334', // dumbbell lunge
  '0336', // dumbbell romanian deadlift
  '0507', // lat pulldown
  '0585', // leg press
  '4208', // 2 to 1 jump box
]

function getAllExercises() {
  const files = fs.readdirSync(EX_DIR).filter(f => /^\d{4,5}\.json$/.test(f)).sort()
  const list = []
  for (const f of files) {
    try {
      const e = JSON.parse(fs.readFileSync(path.join(EX_DIR, f), 'utf8'))
      list.push(e)
    } catch {}
  }
  return list
}

function getFaNames() {
  try {
    const raw = JSON.parse(fs.readFileSync(FA_FILE, 'utf8'))
    return Object.fromEntries(Object.entries(raw).map(([id, val]) => [id, val.name || '']))
  } catch {
    return {}
  }
}

function getExistingCoachingIds() {
  return new Set(
    fs.readdirSync(COACH_DIR)
      .filter(f => f.endsWith('.json'))
      .map(f => f.slice(0, -5))
  )
}

function showStatus() {
  const exercises = getAllExercises().filter(e => !e.variantOf)
  const existing = getExistingCoachingIds()
  const tier1Done = TIER_1_IDS.filter(id => existing.has(id))

  console.log('=============================================')
  console.log('   EXERCISE COACHING PROGRESS OVERVIEW       ')
  console.log('=============================================')
  console.log(`Total active catalogue exercises: ${exercises.length}`)
  console.log(`Coaching enriched:               ${existing.size} (${((existing.size / exercises.length) * 100).toFixed(1)}%)`)
  console.log(`Tier 1 Core movements:           ${tier1Done.length}/${TIER_1_IDS.length} completed\n`)
  showPhases(false)
}

function showPhases(detailed = true) {
  const exercises = getAllExercises()
  const existing = getExistingCoachingIds()
  const faNames = getFaNames()

  console.log('=== DEVELOPMENT PHASES BY FILTER ===')
  for (const p of PHASES) {
    const matched = exercises.filter(p.filter)
    const completed = matched.filter(e => existing.has(e.id))
    const pct = matched.length ? ((completed.length / matched.length) * 100).toFixed(1) : 0
    console.log(`\n[Phase ${p.phase}] ${p.titleFa}`)
    console.log(`  English:   ${p.titleEn}`)
    console.log(`  Count:     ${completed.length} / ${matched.length} (${pct}%)`)

    if (detailed) {
      const pending = matched.filter(e => !existing.has(e.id)).slice(0, 10)
      if (pending.length) {
        console.log('  Next targets:')
        for (const e of pending) {
          const fa = faNames[e.id] || ''
          console.log(`    - [${e.id}] ${e.name} (${e.equipment} · ${e.target})${fa ? ` | ${fa}` : ''}`)
        }
        if (matched.length - completed.length > 10) {
          console.log(`    ... and ${matched.length - completed.length - 10} more exercises`)
        }
      }
    }
  }
}

function scaffoldExercise(id) {
  const filePath = path.join(COACH_DIR, `${id}.json`)
  if (fs.existsSync(filePath)) {
    return false
  }

  const exFile = path.join(EX_DIR, `${id}.json`)
  if (!fs.existsSync(exFile)) {
    console.error(`[Error] Exercise ${id} does not exist in ${EX_DIR}`)
    return false
  }

  const ex = JSON.parse(fs.readFileSync(exFile, 'utf8'))
  const faNames = getFaNames()
  const faName = faNames[id] || ex.name

  const template = {
    id,
    tempo: '3-0-1-0',
    rest: ['upper legs', 'back', 'chest'].includes(ex.bodyPart) ? 90 : 60,
    cues: {
      fa: [
        `کنترل فاز منفی: در طول دامنه بازگشت، وزن را به آرامی و با کنترل کامل عضله هدف هدایت کنید.`,
        `تنفس هماهنگ: در فاز اعمال نیرو (انقباض) بازدم و در فاز بازگشت دم عمیق بگیرید.`,
        `راستای مفاصل: ستون فقرات را خنثی نگه داشته و از قفل کردن کامل مفصل در انتهای دامنه خودداری کنید.`
      ],
      en: [
        `Controlled eccentric: lower the weight smoothly with constant muscular tension on target muscle.`,
        `Breathing: exhale on exertion and inhale during the eccentric return phase.`,
        `Joint alignment: maintain neutral spine and avoid locking joints at peak extension.`
      ]
    },
    mistakes: {
      fa: [
        `استفاده از ضربه و شتاب بدن به جای تمرکز بر انقباض عضله هدف`,
        `قفل کردن ناگهانی مفاصل در انتهای دامنه مثبت حرکت`,
        `دامنه حرکتی ناقص و عدم کشش و انقباض کامل فیبرهای عضلانی`
      ],
      en: [
        `Using momentum or body swing instead of strict target muscle contraction.`,
        `Violently locking joints at the end of the concentric phase.`,
        `Partial range of motion without full stretch and contraction.`
      ]
    }
  }

  fs.writeFileSync(filePath, JSON.stringify(template, null, 2) + '\n', 'utf8')
  console.log(`[Created] Scaffolded template for ${id} (${ex.name} / ${faName})`)
  return true
}

// CLI args
const args = process.argv.slice(2)
if (args.includes('--status') || args.length === 0) {
  showStatus()
} else if (args.includes('--phases')) {
  showPhases(true)
} else if (args.includes('--phase')) {
  const pNum = parseInt(args[args.indexOf('--phase') + 1], 10)
  const p = PHASES.find(x => x.phase === pNum)
  if (!p) {
    console.error('Invalid phase number. Choose 1-5.')
    process.exit(1)
  }
  const exercises = getAllExercises().filter(p.filter)
  const existing = getExistingCoachingIds()
  const faNames = getFaNames()

  console.log(`=== Phase ${p.phase}: ${p.titleFa} ===`)
  console.log(`Total exercises matching filter: ${exercises.length}`)
  for (const e of exercises) {
    const status = existing.has(e.id) ? '✓ DONE' : '○ PENDING'
    const fa = faNames[e.id] || ''
    console.log(`  [${status}] ${e.id} : ${e.name} (${e.equipment} · ${e.target}) ${fa ? `| ${fa}` : ''}`)
  }
} else if (args.includes('--scaffold-phase')) {
  const pNum = parseInt(args[args.indexOf('--scaffold-phase') + 1], 10)
  const p = PHASES.find(x => x.phase === pNum)
  if (!p) {
    console.error('Invalid phase number. Choose 1-5.')
    process.exit(1)
  }
  const exercises = getAllExercises().filter(p.filter)
  let count = 0
  for (const e of exercises) {
    if (scaffoldExercise(e.id)) count++
  }
  console.log(`\nCreated ${count} scaffolded files for Phase ${pNum}. Run build.mjs to compile.`)
} else if (args.includes('--scaffold')) {
  const idIdx = args.indexOf('--scaffold') + 1
  const id = args[idIdx]
  if (!id) {
    console.error('Specify id: --scaffold <id>')
    process.exit(1)
  }
  scaffoldExercise(id.padStart(4, '0'))
} else {
  console.log('Options: --status, --phases, --phase <1-5>, --scaffold-phase <1-5>, --scaffold <id>')
}
