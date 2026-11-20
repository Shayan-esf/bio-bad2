/* Video courses: the catalog contract. The point of these tests is the redaction — a paid
   session's video URL must not exist in the JSON an unentitled caller receives — and the two
   approval queues (coach submissions, single-course purchases) that unlock it. */

import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { videoCourseRoutes } from '../modules/video-courses/routes.js'
import { adminVideoCoursesRoutes } from '../modules/admin/video-courses.js'
import { coachVideoCourseRoutes } from '../modules/coach/video-courses.js'

const ADMIN = { id: 'usr_admin', name: 'مدیر تست', admin: true }

const PREVIEW_VIDEO = 'https://cdn.example.com/preview.mp4'
const SECRET_VIDEO = 'https://cdn.example.com/secret.mp4'

function baseDb() {
  return {
    videoCourses: [
      {
        id: 'vc_free',
        title: 'دوره رایگان',
        price: 0,
        active: true,
        accentColor: '#8b5cf6',
        sessions: [
          { id: 'vs_f1', title: 'جلسه اول', description: '', videoUrl: PREVIEW_VIDEO, durationSec: 600, isPreview: false },
          { id: 'vs_f2', title: 'جلسه دوم', description: '', videoUrl: 'https://cdn.example.com/free-2.mp4', durationSec: 900, isPreview: false },
        ],
      },
      {
        id: 'vc_paid',
        title: 'دوره پولی',
        price: 250000,
        active: true,
        accentColor: '#8b5cf6',
        buyersCount: 3,
        sessions: [
          { id: 'vs_p1', title: 'پیش‌نمایش', description: '', videoUrl: PREVIEW_VIDEO, durationSec: 300, isPreview: true },
          { id: 'vs_p2', title: 'جلسه قفل', description: '', videoUrl: SECRET_VIDEO, durationSec: 1200, isPreview: false },
        ],
      },
      { id: 'vc_off', title: 'غیرفعال', price: 0, active: false, sessions: [] },
    ],
    videoCoursePurchases: [],
    videoCourseSubmissions: [],
    coaches: [
      { id: 'coach_1', userId: 'usr_coach', name: 'مربی یک', photoUrl: 'https://cdn.example.com/coach.jpg' },
      { id: 'coach_2', name: 'مربی دو' },
    ],
  }
}

function harness({ user = null, tier = 'basic', admin = ADMIN, db = baseDb() } = {}) {
  const audits = []
  const adminCalls = []
  const deps = {
    crypto,
    db,
    saves: 0,
    json: (res, status, body) => { res.status = status; res.body = body },
    readBody: async req => req.body || {},
    saveDb: () => { deps.saves += 1 },
    text: v => (v === null || v === undefined ? '' : String(v)),
    sessionOf: () => (user ? { user } : null),
    readStateCached: () => ({ subscription: { tier } }),
    requireAdmin: (req, res, section = null, action = 'view') => {
      adminCalls.push({ section, action })
      if (!admin) { deps.json(res, 403, { ok: false, error: 'forbidden' }); return null }
      return admin
    },
    audit: (req, event, detail) => audits.push({ event, detail }),
  }
  const routes = {
    ...videoCourseRoutes(deps),
    ...adminVideoCoursesRoutes(deps),
    ...coachVideoCourseRoutes(deps),
  }
  const call = async (key, body = {}, opts = {}) => {
    const fn = routes[key]
    if (!fn) throw new Error(`no route for ${key}`)
    const res = {}
    const path = opts.path || key.split(' ')[1]
    await fn({ body, url: `http://localhost${path}${opts.query || ''}`, ...opts.req }, res)
    return res
  }
  const detail = (id) => call(`GET /api/video-courses/{id}`, {}, {
    path: `/api/video-courses/${id}`,
    req: { courseId: id },
  })
  return { call, detail, db, audits, adminCalls, deps }
}

test('the catalog lists active courses only and carries per-caller access', async () => {
  const { call } = harness()
  const r = await call('GET /api/video-courses')
  assert.equal(r.status, 200)
  assert.deepEqual(r.body.courses.map(c => c.id).sort(), ['vc_free', 'vc_paid'])
  const free = r.body.courses.find(c => c.id === 'vc_free')
  const paid = r.body.courses.find(c => c.id === 'vc_paid')
  assert.equal(free.access, 'free')
  assert.equal(paid.access, 'locked')
  assert.equal(paid.sessionCount, 2)
  assert.equal(paid.totalDurationSec, 1500)
  assert.equal(paid.buyersCount, 3)
  assert.ok(!('sessions' in paid), 'a summary does not carry the session list')
})

test('the catalog filters by coachId', async () => {
  const h = harness()
  h.db.videoCourses[1].coachId = 'coach_1'
  const r = await h.call('GET /api/video-courses', {}, { query: '?coachId=coach_1' })
  assert.deepEqual(r.body.courses.map(c => c.id), ['vc_paid'])
})

test('an inactive or unknown course is a 404 on the detail route', async () => {
  const { detail } = harness()
  assert.equal((await detail('vc_off')).status, 404)
  assert.equal((await detail('vc_missing')).status, 404)
})

test('a free course sends every video to an anonymous caller', async () => {
  const { detail } = harness()
  const r = await detail('vc_free')
  assert.equal(r.status, 200)
  assert.equal(r.body.course.access, 'free')
  assert.ok(r.body.course.sessions.every(s => s.locked === false && s.videoUrl))
})

test('a paid course is redacted for an anonymous caller, preview aside', async () => {
  const { detail } = harness()
  const r = await detail('vc_paid')
  const [preview, locked] = r.body.course.sessions
  assert.equal(r.body.course.access, 'locked')
  assert.equal(preview.locked, false)
  assert.equal(preview.videoUrl, PREVIEW_VIDEO)
  assert.equal(locked.locked, true)
  assert.equal(locked.videoUrl, undefined)
  assert.ok(!JSON.stringify(r.body).includes(SECRET_VIDEO), 'a locked URL must not appear anywhere in the payload')
})

test('chapter labels pass through but a locked text lesson is redacted like a video', async () => {
  const SECRET_TEXT = 'محتوای متنی محرمانه دوره پولی'
  const h = harness()
  const saved = await h.call('POST /api/admin/video-courses/save', {
    title: 'دوره متنی پولی',
    price: 50000,
    sessions: [
      { title: 'پیش‌نمایش متنی', chapter: 'فصل یک', videoUrl: PREVIEW_VIDEO, textContent: 'متن آزاد پیش‌نمایش', isPreview: true },
      { title: 'درس متنی قفل', chapter: 'فصل یک', textContent: SECRET_TEXT, isPreview: false },
    ],
  })
  const id = saved.body.course.id
  const r = await h.detail(id)
  const [preview, locked] = r.body.course.sessions
  assert.equal(r.body.course.access, 'locked')
  assert.equal(preview.chapter, 'فصل یک')
  assert.equal(locked.chapter, 'فصل یک', 'the chapter label is not sensitive')
  assert.equal(preview.textContent, 'متن آزاد پیش‌نمایش')
  assert.equal(preview.hasText, true)
  assert.equal(locked.locked, true)
  assert.equal(locked.textContent, undefined, 'a locked text body must not leak')
  assert.equal(locked.hasText, true, 'the row can still show it is a text lesson')
  assert.ok(!JSON.stringify(r.body).includes(SECRET_TEXT), 'locked text must not appear anywhere in the payload')
})

test('course attachments are redacted for locked callers and unlocked when purchased', async () => {
  const SECRET_FILE = 'https://cdn.example.com/secret-guide.pdf'
  const h = harness()
  const saved = await h.call('POST /api/admin/video-courses/save', {
    title: 'دوره با فایل پیوست',
    price: 60000,
    sessions: [{ title: 'جلسه ۱', videoUrl: PREVIEW_VIDEO }],
    attachments: [
      { title: 'برگه پیش‌نمایش آزاد', url: 'https://cdn.example.com/sample.pdf', isPreview: true },
      { title: 'کتابچه کامل دوره', url: SECRET_FILE, isPreview: false },
    ],
  })
  const id = saved.body.course.id
  const lockedRes = await h.detail(id)
  const [sample, lockedAtt] = lockedRes.body.course.attachments
  assert.equal(sample.locked, false)
  assert.equal(sample.url, 'https://cdn.example.com/sample.pdf')
  assert.equal(lockedAtt.locked, true)
  assert.equal(lockedAtt.url, undefined, 'locked attachment url must not leak')
  assert.ok(!JSON.stringify(lockedRes.body).includes(SECRET_FILE))

  // Once unlocked via purchase
  h.db.videoCoursePurchases.push({ userId: 'usr_buyer', courseId: id, status: 'approved' })
  const buyerRes = await harness({ user: { id: 'usr_buyer' }, db: h.db }).detail(id)
  const buyerAtt = buyerRes.body.course.attachments.find(a => a.id === lockedAtt.id)
  assert.equal(buyerAtt.locked, false)
  assert.equal(buyerAtt.url, SECRET_FILE)
})

test('per-session attachments are redacted for locked sessions and unlocked when open', async () => {
  const SESSION_FILE = 'https://cdn.example.com/session-worksheet.pdf'
  const h = harness()
  const saved = await h.call('POST /api/admin/video-courses/save', {
    title: 'دوره با فایل جلسه',
    price: 45000,
    sessions: [
      { title: 'جلسه باز', videoUrl: PREVIEW_VIDEO, isPreview: true, attachmentUrl: 'https://cdn.example.com/free.pdf', attachmentTitle: 'جزوه باز' },
      { title: 'جلسه قفل', videoUrl: PREVIEW_VIDEO, isPreview: false, attachmentUrl: SESSION_FILE, attachmentTitle: 'جزوه محرمانه' },
    ],
  })
  const id = saved.body.course.id
  const r = await h.detail(id)
  const [openSession, lockedSession] = r.body.course.sessions
  assert.equal(openSession.attachmentUrl, 'https://cdn.example.com/free.pdf')
  assert.equal(openSession.attachmentTitle, 'جزوه باز')
  assert.equal(lockedSession.hasAttachment, true)
  assert.equal(lockedSession.attachmentUrl, undefined)
  assert.ok(!JSON.stringify(r.body).includes(SESSION_FILE))
})

test('a basic member stays locked; premium unlocks every session', async () => {
  const basic = await harness({ user: { id: 'usr_basic', name: 'کاربر' } }).detail('vc_paid')
  assert.equal(basic.body.course.access, 'locked')
  assert.ok(!JSON.stringify(basic.body).includes(SECRET_VIDEO))

  const premium = await harness({ user: { id: 'usr_premium', name: 'پریمیوم' }, tier: 'premium' }).detail('vc_paid')
  assert.equal(premium.body.course.access, 'premium')
  assert.ok(premium.body.course.sessions.every(s => s.locked === false && s.videoUrl))

  const plus = await harness({ user: { id: 'usr_plus', name: 'پلاس' }, tier: 'plus' }).detail('vc_paid')
  assert.equal(plus.body.course.access, 'locked', 'the plus welcome trial does not unlock, same as challenges')
})

test('an approved purchase unlocks the course for its buyer only', async () => {
  const db = baseDb()
  db.videoCoursePurchases.push({ id: 'vcp_1', courseId: 'vc_paid', userId: 'usr_buyer', status: 'approved' })
  const buyer = await harness({ db, user: { id: 'usr_buyer', name: 'خریدار' } }).detail('vc_paid')
  assert.equal(buyer.body.course.access, 'purchased')
  assert.equal(buyer.body.course.purchaseStatus, 'approved')
  assert.ok(buyer.body.course.sessions.every(s => s.videoUrl))

  const other = await harness({ db, user: { id: 'usr_other', name: 'دیگری' } }).detail('vc_paid')
  assert.equal(other.body.course.access, 'locked')
})

test('a purchase request needs a session and is refused for free, premium and owned courses', async () => {
  const anon = harness()
  assert.equal((await anon.call('POST /api/video-courses/purchase', { courseId: 'vc_paid' })).status, 401)

  const free = await harness({ user: { id: 'usr_1' } }).call('POST /api/video-courses/purchase', { courseId: 'vc_free' })
  assert.equal(free.status, 409)
  assert.equal(free.body.access, 'free')

  const premium = await harness({ user: { id: 'usr_1' }, tier: 'premium' })
    .call('POST /api/video-courses/purchase', { courseId: 'vc_paid' })
  assert.equal(premium.status, 409)
  assert.equal(premium.body.access, 'premium')
})

test('a purchase request is a pending ledger row, and asking twice does not duplicate it', async () => {
  const h = harness({ user: { id: 'usr_basic', name: 'کاربر', phone: '09120000000' } })
  const first = await h.call('POST /api/video-courses/purchase', { courseId: 'vc_paid', note: 'کارت به کارت' })
  assert.equal(first.status, 200)
  assert.equal(first.body.purchase.status, 'pending')
  assert.equal(first.body.purchase.courseTitle, 'دوره پولی')
  assert.equal(first.body.purchase.price, 250000)
  assert.equal(first.body.purchase.userId, 'usr_basic')
  assert.equal(h.deps.saves, 1)

  const second = await h.call('POST /api/video-courses/purchase', { courseId: 'vc_paid' })
  assert.equal(second.body.alreadyPending, true)
  assert.equal(h.db.videoCoursePurchases.length, 1)

  const detail = await h.detail('vc_paid')
  assert.equal(detail.body.course.purchaseStatus, 'pending')
  assert.equal(detail.body.course.access, 'locked', 'a pending request grants nothing')
})

test('an admin save publishes immediately, normalizes the record and audits it', async () => {
  const h = harness({ user: { id: 'usr_admin' } })
  const r = await h.call('POST /api/admin/video-courses/save', {
    title: '  دوره تازه  ',
    price: -500,
    accentColor: 'not-a-color',
    tags: ['  چربی  ', '', 'قدرت', 4],
    sessions: [
      { title: '  جلسه ۱  ', videoUrl: 'https://cdn.example.com/a.mp4', durationSec: 5000, isPreview: true },
      { title: '   ', videoUrl: 'https://cdn.example.com/skip.mp4' },
    ],
  })
  assert.equal(r.status, 200)
  const course = r.body.course
  assert.match(course.id, /^vc_[0-9a-f]+$/)
  assert.equal(course.title, 'دوره تازه')
  assert.equal(course.price, 0)
  assert.equal(course.accentColor, '#8b5cf6')
  assert.deepEqual(course.tags, ['چربی', 'قدرت', '4'])
  assert.equal(course.active, true)
  assert.equal(course.sessions.length, 1, 'a session without a title is dropped')
  assert.match(course.sessions[0].id, /^vs_[0-9a-f]+$/)
  assert.deepEqual(h.adminCalls[0], { section: 'video_courses', action: 'edit' })
  assert.equal(h.audits[0].event, 'admin.videoCourse.save')

  const publicList = await h.call('GET /api/video-courses')
  assert.ok(publicList.body.courses.some(c => c.id === course.id), 'admin content skips the queue')
})

test('an admin save refuses an empty title and an unknown id', async () => {
  const h = harness()
  assert.equal((await h.call('POST /api/admin/video-courses/save', { title: '   ' })).status, 400)
  assert.equal((await h.call('POST /api/admin/video-courses/save', { id: 'vc_nope', title: 'x' })).status, 404)
})

test('status hides a course from the catalog; delete removes it', async () => {
  const h = harness()
  const hidden = await h.call('POST /api/admin/video-courses/status', { id: 'vc_free', active: false })
  assert.equal(hidden.status, 200)
  assert.equal(hidden.body.course.active, false)
  assert.equal((await h.detail('vc_free')).status, 404)
  const list = await h.call('GET /api/video-courses')
  assert.ok(!list.body.courses.some(c => c.id === 'vc_free'))

  const deleted = await h.call('POST /api/admin/video-courses/delete', { id: 'vc_paid' })
  assert.equal(deleted.status, 200)
  assert.deepEqual(h.adminCalls.at(-1), { section: 'video_courses', action: 'delete' })
  assert.equal(h.audits.at(-1).event, 'admin.videoCourse.delete')
  assert.equal((await h.detail('vc_paid')).status, 404)
})

test('admin reads are refused without the video_courses permission', async () => {
  const h = harness({ admin: null })
  for (const key of [
    'GET /api/admin/video-courses',
    'GET /api/admin/video-courses/submissions',
    'GET /api/admin/video-courses/purchases',
  ]) {
    assert.equal((await h.call(key)).status, 403, key)
  }
})

test('a coach submission takes its identity from the coach record and stays out of the catalog', async () => {
  const h = harness({ user: { id: 'usr_coach' } })
  const r = await h.call('POST /api/coach/video-courses/submit', {
    coachId: 'coach_1',
    title: 'دوره مربی',
    price: 100000,
    coachName: 'نام جعلی',
    coachPhoto: 'https://evil.example.com/x.jpg',
    sessions: [{ title: 'جلسه', videoUrl: 'https://cdn.example.com/c1.mp4', durationSec: 400 }],
  })
  assert.equal(r.status, 200)
  const submission = r.body.submission
  assert.match(submission.id, /^vcsub_[0-9a-f]+$/)
  assert.equal(submission.status, 'pending')
  assert.equal(submission.coachId, 'coach_1')
  assert.equal(submission.coachName, 'مربی یک')
  assert.equal(submission.coachPhoto, 'https://cdn.example.com/coach.jpg')

  const list = await h.call('GET /api/video-courses')
  assert.ok(!list.body.courses.some(c => c.title === 'دوره مربی'), 'pending content is not public')

  const mine = await h.call('GET /api/coach/video-courses', {}, { query: '?coachId=coach_1' })
  assert.equal(mine.body.submissions.length, 1)
})

test('a coach submission needs a resolvable coach and a title', async () => {
  const h = harness()
  assert.equal((await h.call('POST /api/coach/video-courses/submit', {})).status, 400)
  assert.equal((await h.call('POST /api/coach/video-courses/submit', { coachId: 'coach_x' })).status, 404)
  assert.equal((await h.call('POST /api/coach/video-courses/submit', { coachId: 'coach_1' })).status, 400)
})

test('a coach cannot touch another coach submission, and an approved one is frozen', async () => {
  const h = harness()
  const created = await h.call('POST /api/coach/video-courses/submit', {
    coachId: 'coach_1',
    title: 'دوره اول',
    sessions: [{ title: 'جلسه', videoUrl: 'https://cdn.example.com/c1.mp4' }],
  })
  const id = created.body.submission.id

  const foreign = await h.call('POST /api/coach/video-courses/submit', { id, coachId: 'coach_2', title: 'سرقت' })
  assert.equal(foreign.status, 403)
  const foreignWithdraw = await h.call('POST /api/coach/video-courses/withdraw', { id, coachId: 'coach_2' })
  assert.equal(foreignWithdraw.status, 403)

  await h.call('POST /api/admin/video-courses/submissions/review', { id, action: 'approve' })
  const edit = await h.call('POST /api/coach/video-courses/submit', { id, coachId: 'coach_1', title: 'نسخه دوم' })
  assert.equal(edit.status, 409)
  const withdraw = await h.call('POST /api/coach/video-courses/withdraw', { id, coachId: 'coach_1' })
  assert.equal(withdraw.status, 409)
})

test('approving a submission publishes it with its sessions; rejecting keeps it out', async () => {
  const h = harness()
  const first = await h.call('POST /api/coach/video-courses/submit', {
    coachId: 'coach_1',
    title: 'دوره تاییدشدنی',
    price: 90000,
    faqs: [{ q: 'چند جلسه؟', a: 'دو جلسه' }, { q: '', a: 'بی‌سوال' }],
    sessions: [
      { title: 'جلسه ۱', videoUrl: 'https://cdn.example.com/a.mp4', durationSec: 300, isPreview: true },
      { title: 'جلسه ۲', videoUrl: 'https://cdn.example.com/b.mp4', durationSec: 600 },
    ],
  })
  const second = await h.call('POST /api/coach/video-courses/submit', {
    coachId: 'coach_2',
    title: 'دوره ردشدنی',
  })

  const pending = await h.call('GET /api/admin/video-courses/submissions')
  assert.deepEqual(pending.body.submissions.map(s => s.id).sort(),
    [first.body.submission.id, second.body.submission.id].sort())

  const approved = await h.call('POST /api/admin/video-courses/submissions/review', {
    id: first.body.submission.id,
    action: 'approve',
  })
  assert.equal(approved.status, 200)
  assert.equal(approved.body.submission.status, 'approved')
  const course = approved.body.course
  assert.match(course.id, /^vc_[0-9a-f]+$/)
  assert.equal(course.sourceSubmissionId, first.body.submission.id)
  assert.equal(course.coachId, 'coach_1')
  assert.equal(course.coachName, 'مربی یک')
  assert.equal(course.sessions.length, 2)
  assert.equal(course.faqs.length, 1, 'an FAQ without a question is dropped')

  const list = await h.call('GET /api/video-courses')
  assert.ok(list.body.courses.some(c => c.id === course.id))

  const rejected = await h.call('POST /api/admin/video-courses/submissions/review', {
    id: second.body.submission.id,
    action: 'reject',
    note: 'کیفیت پایین',
  })
  assert.equal(rejected.body.submission.status, 'rejected')
  assert.equal(rejected.body.submission.adminNote, 'کیفیت پایین')

  const again = await h.call('POST /api/admin/video-courses/submissions/review', {
    id: second.body.submission.id,
    action: 'approve',
  })
  assert.equal(again.status, 409, 'a reviewed submission cannot be reviewed twice')
  const all = await h.call('GET /api/admin/video-courses/submissions', {}, { query: '?status=all' })
  assert.equal(all.body.submissions.length, 2)
})

test('a rejected submission can be resubmitted by its coach', async () => {
  const h = harness()
  const created = await h.call('POST /api/coach/video-courses/submit', { coachId: 'coach_1', title: 'دوره' })
  const id = created.body.submission.id
  await h.call('POST /api/admin/video-courses/submissions/review', { id, action: 'reject', note: 'کمبود' })
  const retry = await h.call('POST /api/coach/video-courses/submit', { id, coachId: 'coach_1', title: 'دوره اصلاح‌شده' })
  assert.equal(retry.status, 200)
  assert.equal(retry.body.submission.status, 'pending')
  assert.equal(retry.body.submission.adminNote, '')
  assert.equal(h.db.videoCourseSubmissions.length, 1)
})

test('a coach can withdraw a pending submission', async () => {
  const h = harness()
  const created = await h.call('POST /api/coach/video-courses/submit', { coachId: 'coach_1', title: 'دوره' })
  const id = created.body.submission.id
  const r = await h.call('POST /api/coach/video-courses/withdraw', { id, coachId: 'coach_1' })
  assert.equal(r.status, 200)
  assert.equal(h.db.videoCourseSubmissions.length, 0)
})

test('approving a purchase unlocks the course and increments the buyers count', async () => {
  const h = harness({ user: { id: 'usr_basic', name: 'کاربر' } })
  await h.call('POST /api/video-courses/purchase', { courseId: 'vc_paid' })
  const pending = await h.call('GET /api/admin/video-courses/purchases')
  assert.equal(pending.body.purchases.length, 1)
  const purchaseId = pending.body.purchases[0].id

  const approved = await h.call('POST /api/admin/video-courses/purchases/review', {
    id: purchaseId,
    action: 'approve',
  })
  assert.equal(approved.status, 200)
  assert.equal(approved.body.purchase.status, 'approved')
  assert.equal(h.db.videoCourses.find(c => c.id === 'vc_paid').buyersCount, 4)
  assert.equal(h.audits.at(-1).event, 'admin.videoCourse.purchaseApprove')

  const detail = await h.detail('vc_paid')
  assert.equal(detail.body.course.access, 'purchased')
  assert.ok(JSON.stringify(detail.body).includes(SECRET_VIDEO))

  const twice = await h.call('POST /api/admin/video-courses/purchases/review', {
    id: purchaseId,
    action: 'reject',
  })
  assert.equal(twice.status, 409)
  const rejectedPending = await h.call('GET /api/admin/video-courses/purchases')
  assert.equal(rejectedPending.body.purchases.length, 0)
})

test('a rejected purchase leaves the course locked and records the admin note', async () => {
  const h = harness({ user: { id: 'usr_basic' } })
  await h.call('POST /api/video-courses/purchase', { courseId: 'vc_paid' })
  const [purchase] = (await h.call('GET /api/admin/video-courses/purchases')).body.purchases
  const rejected = await h.call('POST /api/admin/video-courses/purchases/review', {
    id: purchase.id,
    action: 'reject',
    note: 'پرداخت تایید نشد',
  })
  assert.equal(rejected.body.purchase.status, 'rejected')
  assert.equal(rejected.body.purchase.adminNote, 'پرداخت تایید نشد')
  assert.equal(h.db.videoCourses.find(c => c.id === 'vc_paid').buyersCount, 3)

  const detail = await h.detail('vc_paid')
  assert.equal(detail.body.course.access, 'locked')
  assert.equal(detail.body.course.purchaseStatus, 'rejected')

  const retry = await h.call('POST /api/video-courses/purchase', { courseId: 'vc_paid' })
  assert.equal(retry.status, 200, 'a rejected request may be asked again')
  assert.equal(retry.body.purchase.status, 'pending')
})

test('a purchase review needs a known id and a valid action', async () => {
  const h = harness()
  assert.equal((await h.call('POST /api/admin/video-courses/purchases/review', { id: 'vcp_x' })).status, 400)
  assert.equal((await h.call('POST /api/admin/video-courses/purchases/review', { id: 'vcp_x', action: 'approve' })).status, 404)
})
