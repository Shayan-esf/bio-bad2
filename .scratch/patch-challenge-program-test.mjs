import { readFileSync, writeFileSync } from 'node:fs'

const file = 'api/test/challenge-program.test.js'
let text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')

const oldImport = "import { normalizeChallengeProgram } from '../challenge-program.js'"
const newImport = `import { normalizeChallengeProgram } from '../challenge-program.js'
import { adminThirtyDayChallengesRoutes } from '../modules/admin/thirty-day-challenges.js'`

if (text.split(oldImport).length - 1 !== 1) throw new Error('import anchor not unique')
text = text.replace(oldImport, newImport)

text += `
test('challenge program: admin approval publishes the coach programme', async () => {
  const db = {
    thirtyDayChallenges: [],
    thirtyDayChallengeSubmissions: [
      {
        id: 'sub_1',
        status: 'pending',
        title: 'چالش برنامه‌دار',
        coachId: 'c1',
        coachName: 'مربی',
        program: {
          notes: 'آب کافی',
          days: [
            {
              title: 'سینه',
              rounds: 3,
              exercises: [{ exId: '0025', name: 'پرس سینه', type: 'reps', reps: 10, timeSec: 30 }]
            }
          ]
        }
      }
    ]
  }
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  const routes = adminThirtyDayChallengesRoutes({
    audit: () => {},
    crypto: { randomBytes: () => ({ toString: () => 'deadbeef' }) },
    db,
    json,
    readBody: async () => ({ id: 'sub_1', action: 'approve' }),
    requireAdmin: () => ({ id: 'a1', name: 'ادمین' }),
    saveDb: () => {},
    seedDefaultThirtyDayChallenges: () => 0,
    text: value => String(value ?? '').trim()
  })

  const res = {}
  await routes['POST /api/admin/thirty-day-challenges/submissions/review']({}, res)

  assert.equal(res.status, 200)
  assert.equal(db.thirtyDayChallenges.length, 1)
  assert.equal(db.thirtyDayChallenges[0].program.notes, 'آب کافی')
  assert.equal(db.thirtyDayChallenges[0].program.days[0].exercises[0].exId, '0025')
  assert.equal(db.thirtyDayChallengeSubmissions[0].status, 'approved')
})
`

writeFileSync(file, text.replace(/\n/g, '\r\n'), 'utf8')
console.log('appended approval test')
