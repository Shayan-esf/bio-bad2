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

patch('frontend/src/domains/today/features/thirty-day-challenges/ChallengeDaySchedule.jsx', [
  [
`export default function ChallengeDaySchedule({ plan, selectedDay, handleDaySelect, durationDays = 30 }) {`,
`export default function ChallengeDaySchedule({ plan, selectedDay, handleDaySelect, durationDays = 30, restDays = null }) {`
  ],
  [
`          const isRest = d % 7 === 0`,
`          const isRest = restDays ? restDays.has(d) : d % 7 === 0`
  ]
])

patch('frontend/src/domains/today/features/thirty-day-challenges/ThirtyDayChallengeDetailView.jsx', [
  [
`  const profile = useMemo(() => profileOf(S, user), [S, user])`,
`  const profile = useMemo(() => profileOf(S, user), [S, user])

  // A coach programme can put rest days anywhere in the week, so the calendar must read the same
  // cycle the day generator uses instead of assuming every seventh day is recovery.
  const programRestDays = useMemo(() => {
    const days = Array.isArray(challenge?.program?.days) ? challenge.program.days : []
    if (days.length === 0) return null
    const total = Math.max(1, Number(challenge?.durationDays) || 30)
    const rest = new Set()
    for (let day = 1; day <= total; day += 1) {
      const template = days.length === total ? days[day - 1] : days[(day - 1) % days.length]
      if (template?.rest) rest.add(day)
    }
    return rest
  }, [challenge])`
  ],
  [
`          handleDaySelect={handleDaySelect}
          durationDays={challenge?.durationDays || 30}
        />`,
`          handleDaySelect={handleDaySelect}
          durationDays={challenge?.durationDays || 30}
          restDays={programRestDays}
        />`
  ]
])
