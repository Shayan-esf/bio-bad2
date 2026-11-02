// Technical-debt inventory over this working tree: size outliers, the failing-test set by file,
// boundary pins, lint coverage and the frontend→api reference surface. The report is whatever
// `vitest run --reporter=json` last wrote, so run the suite first.
// Usage: node scripts/refactor/debt-inventory.cjs [vitest-report.json]
const fs = require('fs')
const p = require('path')

const FE = p.resolve(__dirname, '..', '..')
const report = process.argv[2]

const SKIP = new Set(['node_modules', 'dist', '.git', 'coverage', 'android', 'ios'])
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue
    const f = p.join(dir, e.name)
    if (e.isDirectory()) walk(f, out)
    else out.push(f)
  }
  return out
}
const rel = f => f.slice(FE.length + 1).replace(/[\\/]/g, '/')
const lines = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).length

const js = walk(p.join(FE, 'src')).filter(f => /\.(js|jsx|mjs)$/.test(f))
const size = js.map(f => [lines(f), rel(f)]).sort((a, b) => b[0] - a[0])
const [data, nonData] = [size.filter(s => s[1].startsWith('src/data/')), size.filter(s => !s[1].startsWith('src/data/'))]

console.log('== source ==')
console.log('files:', js.length, '| lines:', size.reduce((t, s) => t + s[0], 0), '| test files:', js.filter(f => /\.test\./.test(f) || f.includes('tests')).length)
console.log('\n== size outliers ==')
console.log('non-data >800:', nonData.filter(s => s[0] > 800).length)
for (const s of nonData.filter(s => s[0] > 800)) console.log('  ', s[0], s[1])
console.log('non-data 501-800 (next ratchet tier):', nonData.filter(s => s[0] > 500 && s[0] <= 800).length)
console.log('data >800 (exempt, but shipped):', data.filter(s => s[0] > 800).length, '| data lines:', data.reduce((t, s) => t + s[0], 0))

console.log('\n== failing tests ==')
if (report && fs.existsSync(report)) {
  const j = JSON.parse(fs.readFileSync(report, 'utf8'))
  const byFile = {}
  const collectFails = []
  let total = 0
  for (const t of j.testResults) {
    const name = (t.name || '').replace(/\\/g, '/').split('/frontend/').pop()
    const arr = t.assertionResults || []
    if (!arr.length && t.status !== 'passed') collectFails.push(name)
    for (const a of arr) if (a.status === 'failed') { byFile[name] = (byFile[name] || 0) + 1; total++ }
  }
  console.log('failing:', total, '| files:', Object.keys(byFile).length, '| never collected:', collectFails.length)
  for (const [f, n] of Object.entries(byFile).sort((a, b) => b[1] - a[1]).slice(0, 14)) console.log(String(n).padStart(4), f)
  for (const f of collectFails) console.log('  NEVER-COLLECT', f)
} else {
  console.log('pass a vitest JSON report to see this section')
}

console.log('\n== boundary pins ==')
const pins = fs.readFileSync(p.join(FE, 'src/tests/architecture/boundary-pins.js'), 'utf8')
const entries = [...pins.matchAll(/^\s*'([^']+ :: [^']+)'/gm)].map(m => m[1])
console.log('pinned exceptions:', entries.length)

console.log('\n== lint coverage ==')
const eslint = fs.readFileSync(p.join(FE, 'eslint.config.js'), 'utf8')
const globs = [...eslint.matchAll(/files: \[([^\]]+)\]/g)].map(m => m[1]).join(' ')
console.log('src/tests covered:', /src\/tests/.test(globs))

console.log('\n== frontend -> backend file references ==')
let refs = 0
for (const f of js) if (/@server\/|(['"`])(?:\.\.\/)+api\//.test(fs.readFileSync(f, 'utf8'))) refs++
console.log('files reading api sources:', refs)

console.log('\n== refactor toolchain ==')
console.log('in scripts/refactor:', fs.readdirSync(__dirname).length, 'tools')
