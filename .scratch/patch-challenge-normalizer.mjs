import { readFileSync, writeFileSync } from 'node:fs'

const file = 'api/challenge-program.js'
let text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')

const oldText = `const int = (value, min, max, fallback) => {
  const n = Math.round(Number(value))
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}`
const newText = `const toLatin = value => String(value ?? '')
  .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
  .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))

const int = (value, min, max, fallback) => {
  const n = Math.round(Number(toLatin(value)))
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}`

const hits = text.split(oldText).length - 1
if (hits !== 1) throw new Error(`expected 1 hit, got ${hits}`)
text = text.replace(oldText, newText)
writeFileSync(file, text.replace(/\n/g, '\r\n'), 'utf8')
console.log('patched normalizer digits')
