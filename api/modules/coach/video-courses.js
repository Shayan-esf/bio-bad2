/* Coach panel -> video course studio. A coach's course is a submission, not a catalog entry: it
   stays out of the member app until an admin approves it, exactly like the coach-authored 30-day
   packages. The coach's own name and photo are taken from the coach record, never from the body. */

import { normalizeCourseFields, normalizeSessions, normalizeAttachments } from '../video-courses/lib.js'

export function coachVideoCourseRoutes({ crypto, db, json, readBody, saveDb, text }) {
  const makeSessionId = () => 'vs_' + crypto.randomBytes(4).toString('hex')
  const makeAttachmentId = () => 'att_' + crypto.randomBytes(4).toString('hex')
  const nowIso = () => new Date().toISOString()

  return {
    'GET /api/coach/video-courses': async (req, res) => {
      const url = new URL(req.url, 'http://localhost')
      const coachId = text(url.searchParams.get('coachId') || '').trim()
      db.videoCourseSubmissions = db.videoCourseSubmissions || []
      const submissions = coachId
        ? db.videoCourseSubmissions.filter(s => s.coachId === coachId)
        : db.videoCourseSubmissions
      json(res, 200, { ok: true, submissions })
    },

    'POST /api/coach/video-courses/submit': async (req, res) => {
      const body = await readBody(req)
      const coachId = text(body.coachId || '').trim()
      const userId = text(body.userId || '').trim()
      if (!coachId && !userId) return json(res, 400, { error: 'شناسه مربی الزامی است' })

      const coach = (db.coaches || []).find(c => c.id === coachId || (userId && c.userId === userId))
      if (!coach) return json(res, 404, { error: 'مربی یافت نشد' })

      db.videoCourseSubmissions = db.videoCourseSubmissions || []
      const existing = body.id
        ? (db.videoCourseSubmissions.find(s => s.id === body.id) || null)
        : null
      if (body.id && !existing) return json(res, 404, { error: 'درخواست یافت نشد' })
      if (existing && existing.coachId !== coach.id) {
        return json(res, 403, { error: 'این درخواست متعلق به مربی دیگری است' })
      }
      if (existing && existing.status === 'approved') {
        return json(res, 409, { error: 'دوره تایید‌شده قابل ویرایش نیست؛ برای تغییر با ادمین هماهنگ کنید' })
      }

      const fields = normalizeCourseFields(body, existing)
      if (!fields.title) return json(res, 400, { error: 'عنوان دوره الزامی است' })

      const sessions = body.sessions !== undefined
        ? normalizeSessions(body.sessions, makeSessionId)
        : (Array.isArray(existing?.sessions) ? existing.sessions : [])

      const attachments = body.attachments !== undefined
        ? normalizeAttachments(body.attachments, makeAttachmentId)
        : (Array.isArray(existing?.attachments) ? existing.attachments : [])

      const now = nowIso()
      const values = {
        ...fields,
        coachId: coach.id,
        coachName: coach.name || fields.coachName || 'مربی بیوپاد',
        coachPhoto: coach.photoUrl || coach.avatarUrl || fields.coachPhoto || '',
        sessions,
        attachments,
        status: 'pending',
        adminNote: '',
        submittedAt: now,
        updatedAt: now,
      }

      let submission
      if (existing) {
        Object.assign(existing, values)
        submission = existing
      } else {
        submission = {
          id: 'vcsub_' + crypto.randomBytes(4).toString('hex'),
          ...values,
        }
        db.videoCourseSubmissions.unshift(submission)
      }

      saveDb()
      json(res, 200, { ok: true, submission })
    },

    'POST /api/coach/video-courses/withdraw': async (req, res) => {
      const body = await readBody(req)
      db.videoCourseSubmissions = db.videoCourseSubmissions || []
      const submission = db.videoCourseSubmissions.find(s => s.id === body.id)
      if (!submission) return json(res, 404, { error: 'درخواست یافت نشد' })
      if (submission.status === 'approved') return json(res, 409, { error: 'دوره تایید‌شده را نمی‌توان حذف کرد' })
      if (body.coachId && submission.coachId !== body.coachId) return json(res, 403, { error: 'دسترسی غیرمجاز' })
      db.videoCourseSubmissions = db.videoCourseSubmissions.filter(s => s.id !== submission.id)
      saveDb()
      json(res, 200, { ok: true })
    },
  }
}
