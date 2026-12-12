import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeChallengeProgram } from '../challenge-program.js'
import { adminThirtyDayChallengesRoutes } from '../modules/admin/thirty-day-challenges.js'
import { createThirtyDayChallengeSeeds } from '../store/thirty-day-challenge-seeds.js'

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

test('challenge program: preserves an explicit 30-day calendar', () => {
  const days = Array.from({ length: 30 }, (_, index) => ({
    title: `Day ${index + 1}`,
    ...(index % 7 === 3
      ? { rest: true }
      : { exercises: [{ exId: '0274', name: 'Crunch', type: 'reps', reps: 10 }] }),
  }))
  const program = normalizeChallengeProgram({ days })
  assert.equal(program.days.length, 30)
  assert.equal(program.days[3].rest, true)
  assert.equal(program.days[29].title, 'Day 30')
})

test('challenge program: retains gym set layout and per-exercise set counts', () => {
  const program = normalizeChallengeProgram({ days: [{ title: 'gym', layout: 'sets', exercises: [{ exId: '0289', name: 'Press', type: 'reps', reps: 12, setCount: 4 }] }] })
  assert.equal(program.days[0].layout, 'sets')
  assert.equal(program.days[0].exercises[0].setCount, 4)
})

test('official catalogue replaces old entries once and preserves later edits', () => {
  const db = { thirtyDayChallenges: [{ id: 'legacy' }] }
  let saves = 0
  createThirtyDayChallengeSeeds({ db, saveDb: () => { saves++ } })
  assert.equal(db.thirtyDayChallenges.length, 15)
  assert.deepEqual(db.thirtyDayChallenges.slice(0, 2).map(ch => ch.id), ['home_beginner_zero_30', 'home_core_beginner_30'])
  db.thirtyDayChallenges[0].title = 'Edited'
  createThirtyDayChallengeSeeds({ db, saveDb: () => { saves++ } })
  assert.equal(db.thirtyDayChallenges[0].title, 'Edited')
  assert.equal(saves, 1)
})

test('catalogue migration replaces old textual exercise identifiers without dropping edits', () => {
  const db = { biopadChallengeCatalogVersion: 1, thirtyDayChallenges: [{
    id: 'home_beginner_zero_30', title: 'Edited title',
    program: { days: [{ exercises: [{ exId: 'bp_ch_005', name: 'wall pushup' }] }] },
  }] }
  createThirtyDayChallengeSeeds({ db, saveDb: () => {} })
  assert.equal(db.thirtyDayChallenges[0].title, 'Edited title')
  assert.equal(db.thirtyDayChallenges[0].program.days[0].exercises[0].exId, '0659')
  assert.equal(db.biopadChallengeCatalogVersion, 6)
})

test('new official challenges are added once without replacing existing edits', () => {
  const db = { biopadChallengeCatalogVersion: 2, thirtyDayChallenges: [{ id: 'home_beginner_zero_30', title: 'Edited' }] }
  createThirtyDayChallengeSeeds({ db, saveDb: () => {} })
  assert.equal(db.thirtyDayChallenges[0].title, 'Edited')
  assert.equal(db.thirtyDayChallenges.length, 14)
  db.thirtyDayChallenges.pop()
  createThirtyDayChallengeSeeds({ db, saveDb: () => {} })
  assert.equal(db.thirtyDayChallenges.length, 13)
})

test('gym challenges are added to existing catalog without modifying existing challenges', () => {
  const db = { biopadChallengeCatalogVersion: 3, thirtyDayChallenges: [{ id: 'existing', title: 'Edited' }] }
  createThirtyDayChallengeSeeds({ db, saveDb: () => {} })
  assert.equal(db.thirtyDayChallenges[0].title, 'Edited')
  assert.deepEqual(db.thirtyDayChallenges.slice(1, 3).map(ch => ch.id), ['gym_fullbody_beginner_30', 'gym_dumbbell_only_30'])
  assert.equal(db.biopadChallengeCatalogVersion, 6)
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


test('four remaining gym challenges migrate with complete 30-day programmes and preserve edits', () => {
  const db = { biopadChallengeCatalogVersion: 5, thirtyDayChallenges: [{ id: 'existing', title: 'Edited' }] }
  createThirtyDayChallengeSeeds({ db, saveDb: () => {} })
  assert.equal(db.thirtyDayChallenges[0].title, 'Edited')
  const added = db.thirtyDayChallenges.slice(1)
  assert.deepEqual(added.map(c => c.id), ['gym_ppl_intermediate_30', 'gym_strength_foundations_30', 'gym_shred_fatburn_intermediate_30', 'gym_vtaper_shoulders_back_30'])
  for (const challenge of added) {
    assert.equal(challenge.program.days.length, 30)
    assert.equal(challenge.program.days.filter(day => !day.rest).length, challenge.totalSessions)
    assert.ok(challenge.program.days.filter(day => !day.rest).every(day => day.exercises.length && day.warmupExercises.length && day.cooldownExercises.length))
  }
  createThirtyDayChallengeSeeds({ db, saveDb: () => {} })
  assert.equal(db.thirtyDayChallenges.length, 5)
})
