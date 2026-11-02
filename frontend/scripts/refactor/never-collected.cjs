// Print the raw report entry for test files that produced no assertions, with their error message.
// Usage: node scripts/refactor/never-collected.cjs <vitest-report.json>
const fs = require('fs')
const j = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
for (const t of j.testResults) {
  const arr = t.assertionResults || []
  if (arr.length) continue
  const name = (t.name || '').replace(/\\/g, '/').split('/frontend/').pop()
  console.log('###', name, '| status:', t.status, '| msg:', (t.message || t.failureMessages?.[0] || '(none)').split('\n').slice(0, 4).join(' ⏎ ').slice(0, 400))
}
