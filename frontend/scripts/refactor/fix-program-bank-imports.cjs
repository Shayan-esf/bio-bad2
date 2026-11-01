const fs = require('fs')
const path = require('path')

const BASE = 'src/domains/coaching/features/program-bank'
const SRC = path.join(BASE, 'CoachProgramBankSection.jsx')

const IMPORTS = {
  Icon: "import Icon from '@shared/ui/Icon.jsx'",
  toPersianDigits: "import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'",
  MEAL_COMBOS_BY_SLOT: "import { MEAL_COMBOS_BY_SLOT } from '@domains/nutrition/lib/diet/diet-combos.js'",
  SUPPLEMENT_CATEGORIES: "import { SUPPLEMENT_CATEGORIES, formatSupplementsForWhatsApp } from '@domains/nutrition/lib/supplements/supplement-catalog.js'",
  formatSupplementsForWhatsApp: null,
}

const TABS = [
  { file: 'components/BundlesTab.jsx', props: ['Icon', 'toPersianDigits'] },
  { file: 'components/WorkoutRoutinesTab.jsx', props: ['Icon', 'toPersianDigits'] },
  { file: 'components/NutritionPresetsTab.jsx', props: ['Icon', 'toPersianDigits', 'MEAL_COMBOS_BY_SLOT'] },
  {
    file: 'components/SupplementStacksTab.jsx',
    props: ['Icon', 'toPersianDigits', 'SUPPLEMENT_CATEGORIES', 'formatSupplementsForWhatsApp'],
  },
]

for (const tab of TABS) {
  const p = path.join(BASE, tab.file)
  let text = fs.readFileSync(p, 'utf8')
  const importLines = [...new Set(tab.props.map(n => IMPORTS[n]).filter(Boolean))]
  const drop = tab.props.map(n => `  ${n},\n`).filter(line => text.includes(line))
  for (const d of drop) text = text.split(d).join('')
  text = importLines.join('\n') + '\n' + text
  fs.writeFileSync(p, text)
}

let parent = fs.readFileSync(SRC, 'utf8')
for (const n of ['Icon', 'toPersianDigits', 'MEAL_COMBOS_BY_SLOT', 'SUPPLEMENT_CATEGORIES', 'formatSupplementsForWhatsApp']) {
  parent = parent.split(`          ${n}={${n}}\n`).join('')
}
fs.writeFileSync(SRC, parent)
console.log('done')
