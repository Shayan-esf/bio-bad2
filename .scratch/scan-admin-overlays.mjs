import fs from 'node:fs'
import path from 'node:path'

const root = 'frontend/src/views/admin'
const out = []

const walk = dir => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(p)
    else if (/\.(jsx|js)$/.test(entry.name)) {
      const text = fs.readFileSync(p, 'utf8')
      if (/position:\s*['"]fixed['"][^}]*inset:\s*0/s.test(text) || /className="[^"]*\bfixed\b[^"]*\binset-0\b/.test(text)) {
        out.push('layer ' + p)
      }
      const zs = [...text.matchAll(/zIndex:\s*(\d+)/g)].map(m => Number(m[1])).filter(z => z > 100)
      if (zs.length) out.push('z ' + p + ' ' + zs.join(','))
    }
  }
}

walk(root)
console.log(out.join('\n') || 'none')
