// Compare two vitest JSON reports by failing test NAME (the baseline drifts run to run, so counts
// alone are useless). Usage: node TEMP/diff-names.cjs <namesA.txt> <reportB.json>  or
//          node TEMP/diff-names.cjs --extract <report.json> <namesOut.txt>
const fs = require('fs')

function namesOf(json) {
  const j = JSON.parse(fs.readFileSync(json, 'utf8'))
  const out = []
  for (const t of j.testResults || []) {
    for (const a of t.assertionResults || []) {
      if (a.status === 'failed') out.push((a.fullName || a.title || '').trim())
    }
    if (!t.assertionResults || t.assertionResults.length === 0) {
      // a file that failed to collect has no assertion results at all
      out.push('COLLECT-FAIL :: ' + (t.name || '').replace(/\\/g, '/').split('/frontend/').pop())
    }
  }
  return [...new Set(out)].sort()
}

const argv = process.argv.slice(2)
const extract = argv[0] === '--extract'
const [a, b] = extract ? argv.slice(1) : argv
if (extract) {
  const n = namesOf(a)
  fs.writeFileSync(b, n.join('\n') + '\n')
  console.log('wrote', n.length, 'failing names to', b)
} else {
  const A = new Set(fs.readFileSync(a, 'utf8').split(/\r?\n/).filter(Boolean))
  const B = new Set(namesOf(b))
  const added = [...B].filter(n => !A.has(n))
  const gone = [...A].filter(n => !B.has(n))
  console.log(`baseline ${A.size} now ${B.size}`)
  console.log('NEW:', added.length)
  for (const n of added) console.log('   +', n)
  console.log('FIXED:', gone.length)
  for (const n of gone) console.log('   -', n)
}
