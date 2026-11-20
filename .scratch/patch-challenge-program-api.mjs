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
  [
`} from './solar-suite.js';`,
`} from './solar-suite.js';
import { normalizeChallengeProgram } from '../challenges/program.js';`
  ],
  [
`        tags: cleanList(body.tags),
        highlights: cleanList(body.highlights),
      };`,
`        tags: cleanList(body.tags),
        highlights: cleanList(body.highlights),
        program: body.program !== undefined
          ? normalizeChallengeProgram(body.program)
          : normalizeChallengeProgram(existing?.program),
      };`
  ]
])

patch('api/modules/admin/thirty-day-challenges.js', [
  [
`export function adminThirtyDayChallengesRoutes({`,
`import { normalizeChallengeProgram } from '../challenges/program.js';

export function adminThirtyDayChallengesRoutes({`
  ],
  [
`        tags: cleanList(body.tags),
        highlights: cleanList(body.highlights),
      };`,
`        tags: cleanList(body.tags),
        highlights: cleanList(body.highlights),
        program: body.program !== undefined
          ? normalizeChallengeProgram(body.program)
          : normalizeChallengeProgram(existing?.program),
      };`
  ],
  [
`        participantsCount: Math.max(0, Math.round(Number(submission.participantsCount) || 0)),
        active: true,`,
`        participantsCount: Math.max(0, Math.round(Number(submission.participantsCount) || 0)),
        program: normalizeChallengeProgram(submission.program),
        active: true,`
  ]
])
