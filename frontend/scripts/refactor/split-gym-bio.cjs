// Splits src/domains/gym/components/GymBioPadServices.jsx into components/gym-bio/*
// (one file per exported component + data/model modules). GymBioPadServices.jsx stays as a barrel.
// Re-runnable: expects the original file, fails loudly otherwise.
const fs = require('fs')
const path = require('path')

const root = process.cwd()
const file = path.join(root, 'src/domains/gym/components/GymBioPadServices.jsx')
const src = fs.readFileSync(file, 'utf8')
if (!src.includes('export function BioPadGymServicesSection({ gym = {} }) {')) {
  console.error('GymBioPadServices.jsx is not the original; restore it first')
  process.exit(1)
}
const lines = src.split(/\r?\n/)
const L = (a, b) => lines.slice(a - 1, b).join('\n')

const outDir = path.join(root, 'src/domains/gym/components/gym-bio')
fs.mkdirSync(outDir, { recursive: true })
const write = (name, text) => fs.writeFileSync(path.join(outDir, name), text + '\n', 'utf8')
// the sliced blocks carry the component's own indentation; drop one level when they become module scope
const undent = text => text.split('\n').map((l, i) => (i === 0 ? l.replace(/^ +/, '') : l.replace(/^  /, ''))).join('\n')

// ---- services-data.js : the static catalogue + coverage mapping
const servicesData = undent(L(35, 141))
  .replace('const rawServicesData = {', 'export const BIO_SERVICES = {')
write(
  'services-data.js',
  'export const DEFAULT_CONTRACT_SERVICES = [\'smart_gate\', \'ai_workouts\', \'coach_portal\', \'telemetry\', \'retention_crm\']\n\n' +
  servicesData + '\n\n' +
  'export function withCoverage(coveredServices) {\n' +
  '  const mark = list => list.map(s => ({ ...s, isCovered: !s.id || coveredServices.includes(s.id) }))\n' +
  '  return { members: mark(BIO_SERVICES.members), coaches: mark(BIO_SERVICES.coaches), gym: mark(BIO_SERVICES.gym) }\n' +
  '}'
)

// ---- tuition-model.js : plan building + membership status themes
const customPlansBlock = L(468, 560)
write(
  'tuition-model.js',
  "import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'\n\n" +
  'export function buildTuitionPlans(gym = {}) {\n' +
  customPlansBlock + '\n\n  return plans\n}\n\n' +
  'export const MEMBERSHIP_STATUS_CONFIGS = ' + undent(L(565, 610)).replace('const statusConfigs = {', '{') +
  '\n\nexport function statusConfigFor(state) {\n  return MEMBERSHIP_STATUS_CONFIGS[state] || MEMBERSHIP_STATUS_CONFIGS.none\n}'
)

// ---- one component per file
const components = [
  {
    name: 'BioPadGymServicesSection.jsx',
    from: 22, to: 267,
    imports: [
      "import { useState } from 'react'",
      "import Icon from '@shared/ui/Icon.jsx'",
      "import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'",
      "import { Section } from '../gym-profile/Section.jsx'",
      "import { DEFAULT_CONTRACT_SERVICES, withCoverage } from './services-data.js'",
    ],
    patch: t => t
      .replace(
        "  const coveredServices = Array.isArray(gym?.contractServices)\n    ? gym.contractServices\n    : ['smart_gate', 'ai_workouts', 'coach_portal', 'telemetry', 'retention_crm']",
        '  const coveredServices = Array.isArray(gym?.contractServices) ? gym.contractServices : DEFAULT_CONTRACT_SERVICES'
      )
      .replace(/  const rawServicesData = {[\s\S]*?\n  const servicesData = {[\s\S]*?\n  }\n/, '  const servicesData = withCoverage(coveredServices)\n'),
  },
  {
    name: 'GymPromotionsCard.jsx',
    from: 269, to: 349,
    imports: ["import { useState } from 'react'", "import Icon from '@shared/ui/Icon.jsx'"],
  },
  {
    name: 'GymSocialChannelsSection.jsx',
    from: 351, to: 447,
    imports: [
      "import Icon from '@shared/ui/Icon.jsx'",
      "import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'",
      "import { Section } from '../gym-profile/Section.jsx'",
      "import { cleanHandle, toAsciiDigits, withProtocol } from './helpers.js'",
    ],
  },
  {
    name: 'GymTuitionAndPlansSection.jsx',
    from: 449, to: 825,
    imports: [
      "import { useEffect, useState } from 'react'",
      "import Icon from '@shared/ui/Icon.jsx'",
      "import { formatToman } from '@shared/lib/i18n/format.js'",
      "import { Section } from '../gym-profile/Section.jsx'",
      "import { buildTuitionPlans, statusConfigFor } from './tuition-model.js'",
    ],
    patch: t => t
      .replace(/  const isPrivateGym = [\s\S]*?\n  \]\n/, '  const plans = buildTuitionPlans(gym)\n')
      .replace(/  \/\/ Membership status visual configs[^\n]*\n  const statusConfigs = {[\s\S]*?\n  \}\n\n  const curStatus = statusConfigs\[activeTabState\] \|\| statusConfigs\.none\n/, '  const curStatus = statusConfigFor(activeTabState)\n'),
  },
]

for (const c of components) {
  let body = L(c.from, c.to)
  if (c.patch) {
    const before = body
    body = c.patch(body)
    if (body === before) throw new Error('patch did not apply for ' + c.name)
  }
  write(c.name, c.imports.join('\n') + '\n\n' + body)
}

// ---- the entry file becomes a barrel
fs.writeFileSync(
  file,
  [
    'export { BioPadGymServicesSection } from \'./gym-bio/BioPadGymServicesSection.jsx\'',
    'export { GymPromotionsCard } from \'./gym-bio/GymPromotionsCard.jsx\'',
    'export { GymSocialChannelsSection } from \'./gym-bio/GymSocialChannelsSection.jsx\'',
    'export { GymTuitionAndPlansSection } from \'./gym-bio/GymTuitionAndPlansSection.jsx\'',
  ].join('\n') + '\n',
  'utf8'
)

console.log('gym-bio files:', components.length + 2)
