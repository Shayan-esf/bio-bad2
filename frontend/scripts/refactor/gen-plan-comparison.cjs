const fs = require('fs')
const path = require('path')

const BASE = 'src/domains/coaching/features/program-bank'
const SRC = path.join(BASE, 'components/TraineePlanComparisonEngine.jsx')
const lines = fs.readFileSync(SRC, 'utf8').split('\n')

if (!lines[5].startsWith('// Helper to classify exercises')) throw new Error('helper start shifted')
if (!lines[298].startsWith('}')) throw new Error('helper end shifted')
if (!lines[3].includes('getRpTier')) throw new Error('unused import line shifted')

fs.mkdirSync(path.join(BASE, 'lib'), { recursive: true })

const body = lines.slice(5, 299).join('\n')
fs.writeFileSync(
  path.join(BASE, 'lib/plan-comparison-helpers.js'),
  body
    .replace('function classifyMovement', 'export function classifyMovement')
    .replace('function getHistoricalSnapshotsForTrainee', 'export function getHistoricalSnapshotsForTrainee') +
    '\n'
)

let out = lines.slice()
out.splice(5, 294, `import {
  classifyMovement,
  getHistoricalSnapshotsForTrainee,
} from '../lib/plan-comparison-helpers.js'`)
// drop the unused getRpTier import (index 3)
if (!out[3].includes('getRpTier')) throw new Error('unused import moved')
out.splice(3, 1)

fs.writeFileSync(SRC, out.join('\n'))
console.log('parent lines:', out.length)
