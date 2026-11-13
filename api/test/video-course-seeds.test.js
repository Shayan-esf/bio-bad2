/* The sample video courses exist so a fresh instance's catalog, coach studio and admin console are
   never an empty state: one free course and one paid course (to exercise the locked/purchase state).
   The rules that matter: they are handed to the seeded coach, seeding twice adds nothing, and once a
   sample id is marked introduced a sample the admin deleted is not put back on the next boot. */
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

test('a fresh store gets a free and a paid sample attributed to the seeded coach', () => {
  const h = store({
    coaches: [{ id: 'c_1', name: 'استاد علی امینی', photoUrl: 'https://cdn/coach.jpg' }],
  })
  assert.equal(h.ensureSampleVideoCourses(), 2)
  assert.equal(h.db.videoCourses.length, 2)
  const free = h.db.videoCourses.find(c => c.id === 'vc_sample_1')
  assert.equal(free.coachId, 'c_1')
  assert.equal(free.coachName, 'استاد علی امینی')
  assert.equal(free.coachPhoto, 'https://cdn/coach.jpg', 'the coach photo comes from the roster')
  assert.equal(free.price, 0, 'the first sample is free, so every session plays')
  assert.ok(free.sessions.length > 0)
  const paid = h.db.videoCourses.find(c => c.id === 'vc_sample_2')
  assert.ok(paid.price > 0, 'the second sample is paid, so its sessions lock for a non-payer')
  assert.ok(paid.sessions.some(s => s.isPreview), 'the paid sample keeps a free preview session')
  assert.equal(h.saves(), 1)
})

test('a course saved before the seed is left alone and the samples are added beside it', () => {
  const h = store({ videoCourses: [{ id: 'vc_mine', title: 'دوره من', sessions: [] }] })
  assert.equal(h.ensureSampleVideoCourses(), 2)
  assert.deepEqual(h.db.videoCourses.map(c => c.id), ['vc_mine', 'vc_sample_1', 'vc_sample_2'])
})

test('seeding twice adds nothing on the second boot', () => {
  const h = store()
  assert.equal(h.ensureSampleVideoCourses(), 2)
  assert.equal(h.ensureSampleVideoCourses(), 0)
  assert.equal(h.db.videoCourses.length, 2)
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

test('the untouched v1 demo is migrated to chapters and a text lesson once', () => {
  const h = store({
    videoCourses: [{
      id: 'vc_sample_1',
      title: 'دوره نمونه',
      sessions: [
        { id: 'vs_sample_1', title: 'معرفی', videoUrl: 'https://cdn/v.mp4' },
        { id: 'vs_sample_2', title: 'گرم‌کردن', videoUrl: 'https://cdn/v.mp4' },
        { id: 'vs_sample_3', title: 'اسکوات', videoUrl: 'https://cdn/v.mp4' },
      ],
    }],
  })
  h.db.videoCourseSeed = 1
  assert.equal(h.ensureSampleVideoCourses(), 1, 'the paid sample is added; the free demo is enriched in place')
  const course = h.db.videoCourses.find(c => c.id === 'vc_sample_1')
  assert.equal(course.title, 'دوره نمونه', 'the demo is enriched, not replaced')
  assert.equal(course.sessions.length, 4)
  assert.ok(course.sessions.every(s => s.chapter), 'every session lands in a chapter')
  assert.ok(course.sessions.some(s => s.textContent && !s.videoUrl), 'a text-only lesson exists')
  assert.equal(h.db.videoCourses.length, 2)
  assert.equal(h.saves(), 1)
  assert.equal(h.ensureSampleVideoCourses(), 0, 'the migration does not run twice')
  assert.equal(h.saves(), 1)
})

test('an admin-edited sample is never overwritten by the migration', () => {
  const h = store({
    videoCourses: [{
      id: 'vc_sample_1',
      title: 'ویرایش‌شده',
      sessions: [{ id: 'vs_custom', title: 'جلسه دلخواه', chapter: 'فصل من', videoUrl: 'https://cdn/v.mp4' }],
    }],
  })
  h.db.videoCourseSeed = 1
  h.ensureSampleVideoCourses()
  const course = h.db.videoCourses[0]
  assert.equal(course.sessions.length, 1)
  assert.equal(course.sessions[0].id, 'vs_custom')
})

test('upgrading from v2 adds the paid sample without resurrecting a deleted free sample', () => {
  const h = store({ videoCourses: [] })
  h.db.videoCourseSeed = 2 // the free sample was seeded once, then the admin deleted it
  assert.equal(h.ensureSampleVideoCourses(), 1, 'only the new paid sample is introduced')
  assert.deepEqual(h.db.videoCourses.map(c => c.id), ['vc_sample_2'], 'the deleted free sample stays deleted')
  assert.equal(h.ensureSampleVideoCourses(), 0)
  assert.equal(h.db.videoCourses.length, 1)
})

test('the paid sample locks its non-preview sessions for a non-payer', () => {
  const h = store()
  h.ensureSampleVideoCourses()
  const paid = h.db.videoCourses.find(c => c.id === 'vc_sample_2')
  const preview = paid.sessions.filter(s => s.isPreview)
  const locked = paid.sessions.filter(s => !s.isPreview)
  assert.equal(preview.length, 1, 'exactly one free preview')
  assert.ok(locked.length >= 2, 'the rest are paid sessions')
  assert.ok(locked.some(s => s.textContent), 'a locked text lesson exists to test redaction')
})
