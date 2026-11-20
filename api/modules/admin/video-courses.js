/* Admin -> video courses: the catalog the member app renders, the coach submissions waiting for a
   decision, and the single-course purchase requests an admin confirms.

   Approval is the publish step for a coach submission (it is copied into db.videoCourses with the
   coach attribution), and it is the entitlement step for a purchase. Admin-authored courses skip
   the queue entirely and are live on save. */

import { normalizeCourseFields, normalizeSessions, normalizeAttachments } from '../video-courses/lib.js'

export function adminVideoCoursesRoutes({
  audit, crypto, db, json, readBody, requireAdmin, saveDb, text
}) {
  const makeSessionId = () => 'vs_' + crypto.randomBytes(4).toString('hex')
  const makeAttachmentId = () => 'att_' + crypto.randomBytes(4).toString('hex')
  const nowIso = () => new Date().toISOString()
  const reviewerOf = admin => admin.name || admin.phone || admin.id || 'admin'

  return {
    'GET /api/admin/video-courses': async (req, res) => {
      if (!requireAdmin(req, res, 'video_courses', 'view')) return
      json(res, 200, { ok: true, courses: db.videoCourses || [] })
    },

    'POST /api/admin/video-courses/save': async (req, res) => {
      const admin = requireAdmin(req, res, 'video_courses', 'edit'); if (!admin) return
      const body = await readBody(req)

      db.videoCourses = db.videoCourses || []
      const existing = body.id ? db.videoCourses.find(c => c.id === body.id) : null
      if (body.id && !existing) return json(res, 404, { error: 'دوره یافت نشد' })

      const fields = normalizeCourseFields(body, existing)
      if (!fields.title) return json(res, 400, { error: 'عنوان دوره الزامی است' })

      const sessions = body.sessions !== undefined
        ? normalizeSessions(body.sessions, makeSessionId)
        : (Array.isArray(existing?.sessions) ? existing.sessions : [])

      const attachments = body.attachments !== undefined
        ? normalizeAttachments(body.attachments, makeAttachmentId)
        : (Array.isArray(existing?.attachments) ? existing.attachments : [])

      const now = nowIso()
      let course
      if (existing) {
        Object.assign(existing, fields, { sessions, attachments, updatedAt: now })
        if (typeof body.active === 'boolean') existing.active = body.active
        course = existing
      } else {
        course = {
          id: 'vc_' + crypto.randomBytes(4).toString('hex'),
          ...fields,
          sessions,
          attachments,
          buyersCount: Math.max(0, Math.round(Number(body.buyersCount) || 0)),
          active: body.active !== false,
          createdAt: now,
          updatedAt: now,
        }
        db.videoCourses.unshift(course)
      }

      saveDb()
      audit(req, 'admin.videoCourse.save', { user: admin, msg: `${course.title} (${course.id})` })
      json(res, 200, { ok: true, course })
    },

    'POST /api/admin/video-courses/status': async (req, res) => {
      const admin = requireAdmin(req, res, 'video_courses', 'edit'); if (!admin) return
      const body = await readBody(req)
      const course = (db.videoCourses || []).find(c => c.id === body.id)
      if (!course) return json(res, 404, { error: 'دوره یافت نشد' })
      course.active = !!body.active
      course.updatedAt = nowIso()
      saveDb()
      audit(req, 'admin.videoCourse.status', { user: admin, msg: `${course.id}: active=${course.active}` })
      json(res, 200, { ok: true, course })
    },

    'POST /api/admin/video-courses/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'video_courses', 'delete'); if (!admin) return
      const body = await readBody(req)
      db.videoCourses = (db.videoCourses || []).filter(c => c.id !== body.id)
      saveDb()
      audit(req, 'admin.videoCourse.delete', { user: admin, msg: String(body.id || '') })
      json(res, 200, { ok: true })
    },

    'GET /api/admin/video-courses/submissions': async (req, res) => {
      if (!requireAdmin(req, res, 'video_courses', 'view')) return
      const url = new URL(req.url, 'http://localhost')
      const status = url.searchParams.get('status') || 'pending'
      const all = db.videoCourseSubmissions || []
      json(res, 200, { ok: true, submissions: status === 'all' ? all : all.filter(s => s.status === status) })
    },

    'POST /api/admin/video-courses/submissions/review': async (req, res) => {
      const admin = requireAdmin(req, res, 'video_courses', 'edit'); if (!admin) return
      const body = await readBody(req)
      const action = body.action === 'approve' ? 'approve' : body.action === 'reject' ? 'reject' : ''
      if (!action) return json(res, 400, { error: 'عملیات بررسی نامعتبر است' })

      db.videoCourseSubmissions = db.videoCourseSubmissions || []
      const submission = db.videoCourseSubmissions.find(s => s.id === body.id)
      if (!submission) return json(res, 404, { error: 'درخواست یافت نشد' })
      if (submission.status !== 'pending') return json(res, 409, { error: 'این درخواست قبلاً بررسی شده است' })

      const now = nowIso()
      const note = text(body.note || '').trim().slice(0, 300)
      const reviewer = reviewerOf(admin)

      if (action === 'reject') {
        submission.status = 'rejected'
        submission.adminNote = note
        submission.reviewedAt = now
        submission.reviewedBy = reviewer
        saveDb()
        audit(req, 'admin.videoCourse.reject', { user: admin, msg: `${submission.title} (${submission.id})` })
        return json(res, 200, { ok: true, submission })
      }

      db.videoCourses = db.videoCourses || []
      const course = {
        id: 'vc_' + crypto.randomBytes(4).toString('hex'),
        ...normalizeCourseFields(submission),
        sessions: normalizeSessions(submission.sessions, makeSessionId),
        attachments: normalizeAttachments(submission.attachments, makeAttachmentId),
        buyersCount: 0,
        active: true,
        sourceSubmissionId: submission.id,
        createdAt: now,
        updatedAt: now,
      }
      db.videoCourses.unshift(course)

      submission.status = 'approved'
      submission.courseId = course.id
      submission.adminNote = note
      submission.reviewedAt = now
      submission.reviewedBy = reviewer

      saveDb()
      audit(req, 'admin.videoCourse.approve', { user: admin, msg: `${submission.title} (${course.id})` })
      json(res, 200, { ok: true, submission, course })
    },

    'GET /api/admin/video-courses/purchases': async (req, res) => {
      if (!requireAdmin(req, res, 'video_courses', 'view')) return
      const url = new URL(req.url, 'http://localhost')
      const status = url.searchParams.get('status') || 'pending'
      const all = db.videoCoursePurchases || []
      json(res, 200, { ok: true, purchases: status === 'all' ? all : all.filter(p => p.status === status) })
    },

    'POST /api/admin/video-courses/purchases/review': async (req, res) => {
      const admin = requireAdmin(req, res, 'video_courses', 'edit'); if (!admin) return
      const body = await readBody(req)
      const action = body.action === 'approve' ? 'approve' : body.action === 'reject' ? 'reject' : ''
      if (!action) return json(res, 400, { error: 'عملیات بررسی نامعتبر است' })

      db.videoCoursePurchases = db.videoCoursePurchases || []
      const purchase = db.videoCoursePurchases.find(p => p.id === body.id)
      if (!purchase) return json(res, 404, { error: 'درخواست یافت نشد' })
      if (purchase.status !== 'pending') return json(res, 409, { error: 'این درخواست قبلاً بررسی شده است' })

      const now = nowIso()
      purchase.status = action === 'approve' ? 'approved' : 'rejected'
      purchase.adminNote = text(body.note || '').trim().slice(0, 300)
      purchase.reviewedAt = now
      purchase.reviewedBy = reviewerOf(admin)

      if (action === 'approve') {
        const course = (db.videoCourses || []).find(c => c.id === purchase.courseId)
        if (course) course.buyersCount = (Number(course.buyersCount) || 0) + 1
      }

      saveDb()
      audit(req, action === 'approve' ? 'admin.videoCourse.purchaseApprove' : 'admin.videoCourse.purchaseReject', {
        user: admin,
        msg: `${purchase.courseTitle} -> ${purchase.userId}`,
      })
      json(res, 200, { ok: true, purchase })
    },
  }
}
