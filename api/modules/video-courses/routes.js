/* Video courses for members: the catalog, one course's detail, and the request to buy a single
   course. The video URLs of paid sessions are stripped here, before the JSON is written — the
   client is never trusted to hide what it can already read. */

import { courseAccess, purchaseOf, toDetail, toSummary } from './lib.js'

export function videoCourseRoutes({
  crypto, db, json, readBody, saveDb, sessionOf, readStateCached, text
}) {
  const stateFor = (course, user) => {
    const access = courseAccess({ course, user, db, readStateCached })
    const purchase = purchaseOf(course, user, db)
    return { access, purchaseStatus: purchase?.status || '' }
  }

  return {
    'GET /api/video-courses': async (req, res) => {
      const user = sessionOf(req)?.user || null
      const url = new URL(req.url, 'http://localhost')
      const coachId = text(url.searchParams.get('coachId') || '').trim()
      const courses = (db.videoCourses || [])
        .filter(course => course && course.active !== false && (!coachId || course.coachId === coachId))
        .map(course => toSummary(course, stateFor(course, user)))
      json(res, 200, { ok: true, courses })
    },

    'GET /api/video-courses/{id}': async (req, res) => {
      const user = sessionOf(req)?.user || null
      const course = (db.videoCourses || []).find(c => c && c.id === req.courseId && c.active !== false)
      if (!course) return json(res, 404, { error: 'دوره یافت نشد' })
      json(res, 200, { ok: true, course: toDetail(course, stateFor(course, user)) })
    },

    /* A paid course bought on its own is a request an admin confirms, the same manual model the
       coach packages use. Nothing is granted here; approval is what grants it. */
    'POST /api/video-courses/purchase': async (req, res) => {
      const user = sessionOf(req)?.user
      if (!user || !user.id) return json(res, 401, { error: 'برای خرید دوره ابتدا وارد حساب شوید' })

      const body = await readBody(req)
      const courseId = text(body.courseId || '').trim()
      const course = (db.videoCourses || []).find(c => c && c.id === courseId && c.active !== false)
      if (!course) return json(res, 404, { error: 'دوره یافت نشد' })

      const access = courseAccess({ course, user, db, readStateCached })
      if (access === 'free') return json(res, 409, { error: 'این دوره رایگان است', access })
      if (access === 'premium' || access === 'purchased') {
        return json(res, 409, { error: 'شما از قبل به این دوره دسترسی دارید', access })
      }

      db.videoCoursePurchases = db.videoCoursePurchases || []
      const pending = db.videoCoursePurchases.find(
        p => p.userId === user.id && p.courseId === course.id && p.status === 'pending'
      )
      if (pending) return json(res, 200, { ok: true, purchase: pending, alreadyPending: true })

      const now = new Date().toISOString()
      const purchase = {
        id: 'vcp_' + crypto.randomBytes(4).toString('hex'),
        courseId: course.id,
        courseTitle: course.title,
        price: Number(course.price) || 0,
        userId: user.id,
        userName: text(user.name || '').trim().slice(0, 80),
        userPhone: text(user.phone || '').trim().slice(0, 30),
        status: 'pending',
        note: text(body.note || '').trim().slice(0, 300),
        adminNote: '',
        createdAt: now,
        reviewedAt: '',
        reviewedBy: '',
      }
      db.videoCoursePurchases.unshift(purchase)
      saveDb()
      json(res, 200, { ok: true, purchase })
    },
  }
}
