import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeChallengeProgram } from '../challenge-program.js'
import { adminThirtyDayChallengesRoutes } from '../modules/admin/thirty-day-challenges.js'

test('challenge program: keeps training and rest days, clamps numbers', () => {
  const program = normalizeChallengeProgram({
    notes: '  آب کافی  ',
    days: [
      {
        title: ' سینه ',
        targetMuscles: 'سینه',
        rounds: '4',
        exercises: [
          { exId: '0025', name: 'پرس سینه', type: 'reps', reps: '8', timeSec: '60' },
          { exId: '0648', name: 'پلانک', type: 'time', reps: '10', timeSec: '45' },
          { exId: '', name: 'بدون شناسه' }
        ]
      },
      { rest: true, title: 'ریکاوری', note: 'کشش سبک' },
      { title: 'روز خالی' }
    ]
  })

  assert.equal(program.notes, 'آب کافی')
  assert.equal(program.days.length, 2)
  assert.equal(program.days[0].title, 'سینه')
  assert.equal(program.days[0].rounds, 4)
  assert.equal(program.days[0].exercises.length, 2)
  assert.equal(program.days[0].exercises[0].reps, 8)
  assert.equal(program.days[0].exercises[1].type, 'time')
  assert.equal(program.days[1].rest, true)
  assert.equal(program.days[1].exercises.length, 0)
})

test('challenge program: a blank programme is absent, not an empty one', () => {
  assert.equal(normalizeChallengeProgram(null), null)
  assert.equal(normalizeChallengeProgram({}), null)
  assert.equal(normalizeChallengeProgram({ days: [{ title: 'روز ۱' }] }), null)
  assert.equal(normalizeChallengeProgram({ days: [{ rest: true }] }), null)
})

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
