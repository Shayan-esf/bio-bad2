const fs = require('fs')
const path = require('path')

const root = process.cwd()
const src = path.join(root, 'src/domains/coaching/components/CoachBrowsePanel.jsx')
let text = fs.readFileSync(src, 'utf8')
const lines = text.split(/\r?\n/)

const startIdx = lines.findIndex(l => l.startsWith('export const DEFAULT_COACHES = ['))
if (startIdx < 0) throw new Error('DEFAULT_COACHES start marker not found')
const endIdx = lines.findIndex((l, i) => i > startIdx && l === ']')
if (endIdx < 0) throw new Error('DEFAULT_COACHES end marker not found')

const block = lines.slice(startIdx, endIdx + 1).join('\n')
if (!block.endsWith(']')) throw new Error('unexpected block tail')

const dataDir = path.join(root, 'src/data/coaching')
fs.mkdirSync(dataDir, { recursive: true })
const dataFile = path.join(dataDir, 'default-coaches.js')
fs.writeFileSync(dataFile, block + '\n', 'utf8')

// Remove the block plus the surrounding blank line, then add import + re-export at the top.
const before = lines.slice(0, startIdx)
const after = lines.slice(endIdx + 1)
while (after.length && after[0].trim() === '') after.shift()

const importLine = "import { DEFAULT_COACHES } from '@data/coaching/default-coaches.js'"
const reexportLine = 'export { DEFAULT_COACHES }'
const anchor = "import SuggestedCoachCard from './SuggestedCoachCard.jsx'"
const idx = before.findIndex(l => l === anchor)
if (idx < 0) throw new Error('import anchor not found')
before.splice(idx + 1, 0, importLine)
before.push('')
before.push(reexportLine)

const out = [...before, ...after].join('\n')
fs.writeFileSync(src, out, 'utf8')

console.log('data file lines:', fs.readFileSync(dataFile, 'utf8').split('\n').length)
console.log('panel lines:', out.split('\n').length)
