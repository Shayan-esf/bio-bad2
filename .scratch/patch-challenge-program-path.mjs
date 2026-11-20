import { readFileSync, writeFileSync } from 'node:fs'

function patch(file, pairs) {
  let text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  for (const [oldText, newText] of pairs) {
    const hits = text.split(oldText).length - 1
    if (hits !== 1) throw new Error(`${file}: expected 1 hit, got ${hits}: ${oldText.slice(0, 70)}`)
    text = text.replace(oldText, newText)
  }
  writeFileSync(file, text.replace(/\n/g, '\r\n'), 'utf8')
  console.log('patched', file)
}

patch('api/modules/coach/management.js', [
  ["import { normalizeChallengeProgram } from '../challenges/program.js';", "import { normalizeChallengeProgram } from '../../challenge-program.js';"]
])
patch('api/modules/admin/thirty-day-challenges.js', [
  ["import { normalizeChallengeProgram } from '../challenges/program.js';", "import { normalizeChallengeProgram } from '../../challenge-program.js';"]
])
patch('api/test/challenge-program.test.js', [
  ["import { normalizeChallengeProgram } from '../modules/challenges/program.js'", "import { normalizeChallengeProgram } from '../challenge-program.js'"]
])
