// Finds every frontend reference that names a backend *file* (not an HTTP route) and checks it
// still resolves after the api/* -> api/modules/* move.
// Usage: node TEMP/check-server-paths.cjs
const fs = require('fs')
const p = require('path')

const ROOT = p.resolve(__dirname, '..', '..', '..')
const FE = p.join(ROOT, 'frontend')
const API = p.join(ROOT, 'api')

const files = []
;(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'dist' || e.name === '.git') continue
    const f = p.join(d, e.name)
    if (e.isDirectory()) walk(f)
    else if (/\.(js|jsx|mjs|cjs)$/.test(e.name)) files.push(f)
  }
})(p.join(FE, 'src'))
;(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = p.join(d, e.name)
    if (e.isDirectory()) walk(f)
    else if (/\.(js|jsx|mjs|cjs)$/.test(e.name)) files.push(f)
  }
})(p.join(FE, 'scripts'))
files.push(p.join(FE, 'vite.config.js'))

// `@server/x` and `'../api/x'`, each anchored to the quote that opens the literal so an HTTP route
// like '/api/../api/me' cannot read as a file path.
const SPEC = /['"`]((?:@server|(?:\.\.)+)\/(?:api)\/[^'"`\s)]+)/g
let bad = 0
let total = 0
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8')
  const lines = src.split(/\r?\n/)
  lines.forEach((line, i) => {
    for (const raw of line.match(SPEC) || []) {
      total++
      const m = raw.slice(1) // drop the opening quote the regex anchored on
      let abs, abs2
      if (m.startsWith('@server')) abs = p.join(API, m.slice('@server'.length))
      else {
        // a reference may be written against its own file or against frontend/, where the suite runs
        abs = p.resolve(p.dirname(f), m)
        abs2 = p.resolve(FE, m)
      }
      // comment lines are documented separately from code
      const isComment = /^\s*(\/\/|\*|\/\*)/.test(line)
      const skip = f.includes(p.sep + 'scripts' + p.sep) // synthetic path fixtures for the codemod
      if (!skip && !fs.existsSync(abs) && !(abs2 && fs.existsSync(abs2))) {
        bad++
        console.log((isComment ? 'stale-comment ' : 'BROKEN-CODE  ') + p.relative(FE, f).replace(/\\/g, '/') + ':' + (i + 1) + '  ' + m)
      }
    }
  })
}
console.log('\nreferences checked:', total, '| unresolvable:', bad)
