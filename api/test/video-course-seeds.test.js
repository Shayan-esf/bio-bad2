/* The sample video course exists so a fresh instance's catalog, coach studio and admin console are
   never an empty state. The rules that matter: it is handed to the seeded coach, seeding twice adds
   nothing, and once the version marker is written a sample the admin deleted is not put back. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSampleVideoCourseSeeds } from '../store/video-course-seeds.js'

function store({ coaches = [], videoCourses = [] } = {}) {
  const db = { coaches, videoCourses }
  let saves = 0
  const { ensureSampleVideoCourses } = createSampleVideoCourseSeeds({
    db,
    saveDb: () => { saves++ },
  })
  return { db, ensureSampleVideoCourses, saves: () => saves }
}

test('a fresh store gets one sample course attributed to the seeded coach', () => {
  const h = store({
    coaches: [{ id: 'c_1', name: 'استاد علی امینی', photoUrl: 'https://cdn/coach.jpg' }],
  })
  assert.equal(h.ensureSampleVideoCourses(), 1)
  assert.equal(h.db.videoCourses.length, 1)
  const course = h.db.videoCourses[0]
  assert.equal(course.id, 'vc_sample_1')
  assert.equal(course.coachId, 'c_1')
  assert.equal(course.coachName, 'استاد علی امینی')
  assert.equal(course.coachPhoto, 'https://cdn/coach.jpg', 'the coach photo comes from the roster')
  assert.equal(course.price, 0, 'the sample is free, so every session plays')
  assert.ok(course.sessions.length > 0)
  assert.equal(h.saves(), 1)
})

test('a course saved before the seed is left alone and the sample is added beside it', () => {
  const h = store({ videoCourses: [{ id: 'vc_mine', title: 'دوره من', sessions: [] }] })
  assert.equal(h.ensureSampleVideoCourses(), 1)
  assert.deepEqual(h.db.videoCourses.map(c => c.id), ['vc_mine', 'vc_sample_1'])
})

test('seeding twice adds nothing on the second boot', () => {
  const h = store()
  assert.equal(h.ensureSampleVideoCourses(), 1)
  assert.equal(h.ensureSampleVideoCourses(), 0)
  assert.equal(h.db.videoCourses.length, 1)
})

test('a sample the admin deleted stays deleted', () => {
  const h = store()
  h.ensureSampleVideoCourses()
  h.db.videoCourses = []
  assert.equal(h.ensureSampleVideoCourses(), 0)
  assert.equal(h.db.videoCourses.length, 0)
})

test('without the seeded coach the course still carries a name and photo', () => {
  const h = store({ coaches: [{ id: 'other', name: 'مربی دیگر' }] })
  h.ensureSampleVideoCourses()
  const course = h.db.videoCourses[0]
  assert.equal(course.coachId, 'c_1')
  assert.ok(course.coachName)
  assert.ok(course.coachPhoto)
})
