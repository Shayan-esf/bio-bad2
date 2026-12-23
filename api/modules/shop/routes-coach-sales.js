import { log } from '../../kernel/log.js'
import { PLATFORM_COACH_ID, money, normalizeBankInfo, normalizeCoachShopSettings, normalizeCoupon, str } from './lib/normalize.js'
import { enrichProductSummary, sellerTypeOf } from './lib/offers.js'

export function shopCoachSalesRoutes({ crypto, db, json, readBody, saveDb, currentUser, isAdminUser, isCoach, getCoachProfile }) {
  return {
    // POST /api/coach/shop/prescriptions
    'POST /api/coach/shop/prescriptions': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای تجویز کالا ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        const profile = getCoachProfile(user)
        const traineeId = str(body?.traineeId)
        if (!traineeId) return json(res, 400, { ok: false, error: 'شناسه شاگرد مشخص نشده است' })

        const rawItems = Array.isArray(body?.items) ? body.items : []
        if (rawItems.length === 0) {
          return json(res, 400, { ok: false, error: 'حداقل یک محصول برای تجویز انتخاب کنید' })
        }

        const items = rawItems.map(item => {
          const product = (db.shopProducts || []).find(p => p && p.id === str(item.productId))
          const offer = product && (product.offers || []).find(o => o && o.id === str(item.offerId))
          return {
            productId: str(item.productId),
            offerId: str(item.offerId),
            qty: Math.max(1, Number(item.qty) || 1),
            dosage: str(item.dosage).slice(0, 200),
            instructions: str(item.instructions).slice(0, 300),
            productTitle: product?.title || '',
            productImage: product?.image || (product?.images || [])[0] || '',
            brand: product?.brand || '',
            price: offer ? money(offer.price) : 0,
            sellerType: offer ? sellerTypeOf(offer) : 'coach',
            sellerId: offer?.coachId || PLATFORM_COACH_ID
          }
        })

        const now = new Date().toISOString()
        const prescription = {
          id: 'pres_' + Math.random().toString(36).slice(2, 9),
          coachId: profile.coachId,
          coachName: profile.coachName,
          coachAvatar: profile.coachAvatar,
          traineeId,
          items,
          note: str(body?.note).slice(0, 500),
          status: 'active',
          createdAt: now,
          updatedAt: now
        }

        db.shopPrescriptions = db.shopPrescriptions || []
        db.shopPrescriptions.unshift(prescription)
        saveDb?.()
        return json(res, 201, { ok: true, prescription })
      } catch (err) {
        log.error('[shopRoutes] POST /api/coach/shop/prescriptions error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ثبت تجویز محصول' })
      }
    },

    // GET /api/shop/prescriptions/trainee
    'GET /api/shop/prescriptions/trainee': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'ابتدا وارد شوید' })

      try {
        const traineeRecords = (db.trainees || []).filter(t => t && (t.userId === user.id || t.id === user.id))
        const traineeIds = new Set([user.id, ...traineeRecords.map(t => t.id)])
        const prescriptions = (db.shopPrescriptions || []).filter(p => p && traineeIds.has(p.traineeId) && p.status === 'active')
        return json(res, 200, { ok: true, prescriptions })
      } catch (err) {
        log.error('[shopRoutes] GET /api/shop/prescriptions/trainee error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت تجویزها' })
      }
    },

    // POST /api/shop/prescriptions/dismiss
    'POST /api/shop/prescriptions/dismiss': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'ابتدا وارد شوید' })

      try {
        const body = await readBody(req)
        const id = str(body?.id)
        const pres = (db.shopPrescriptions || []).find(p => p && p.id === id)
        if (!pres) return json(res, 404, { ok: false, error: 'تجویز یافت نشد' })

        const traineeRecords = (db.trainees || []).filter(t => t && (t.userId === user.id || t.id === user.id))
        const traineeIds = new Set([user.id, ...traineeRecords.map(t => t.id)])
        const isCoachOwner = isCoach(user) && pres.coachId === getCoachProfile(user)?.coachId
        if (!isAdminUser(user) && !isCoachOwner && !traineeIds.has(pres.traineeId)) {
          return json(res, 403, { ok: false, error: 'شما مجاز به رد این تجویز نیستید' })
        }

        pres.status = 'dismissed'
        pres.updatedAt = new Date().toISOString()
        saveDb?.()
        return json(res, 200, { ok: true, dismissed: true })
      } catch (err) {
        log.error('[shopRoutes] POST /api/shop/prescriptions/dismiss error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در رد تجویز' })
      }
    },
    // GET /api/coach/shop/coupons
    'GET /api/coach/shop/coupons': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای مشاهده کوپن‌ها ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const profile = getCoachProfile(user)
        const coupons = (db.shopCoupons || [])
          .filter(c => c && c.coachId === profile.coachId)
          .map(normalizeCoupon)
          .filter(Boolean)
        return json(res, 200, { ok: true, coupons })
      } catch (err) {
        log.error('[shopRoutes] GET /api/coach/shop/coupons error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت کدهای تخفیف' })
      }
    },

    // POST /api/coach/shop/coupons
    'POST /api/coach/shop/coupons': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ثبت کد تخفیف ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        const profile = getCoachProfile(user)
        const normalized = normalizeCoupon({ ...body, coachId: profile.coachId })
        if (!normalized || !normalized.code) {
          return json(res, 400, { ok: false, error: 'کد تخفیف معتبر نیست' })
        }
        if (!normalized.discountValue) {
          return json(res, 400, { ok: false, error: 'مقدار تخفیف باید بزرگتر از صفر باشد' })
        }
        db.shopCoupons = db.shopCoupons || []
        const existingIdx = db.shopCoupons.findIndex(c => c && c.code && c.code.toUpperCase() === normalized.code)
        if (existingIdx !== -1 && db.shopCoupons[existingIdx].coachId !== profile.coachId) {
          return json(res, 400, { ok: false, error: 'این کد تخفیف قبلاً توسط فروشنده دیگری ثبت شده است' })
        }
        if (existingIdx !== -1) {
          db.shopCoupons[existingIdx] = { ...db.shopCoupons[existingIdx], ...normalized }
        } else {
          db.shopCoupons.push(normalized)
        }
        saveDb?.()
        return json(res, 201, { ok: true, coupon: normalized })
      } catch (err) {
        log.error('[shopRoutes] POST /api/coach/shop/coupons error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ذخیره کد تخفیف' })
      }
    },

    // DELETE /api/coach/shop/coupons/{code}
    'DELETE /api/coach/shop/coupons/{code}': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای حذف کد تخفیف ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const profile = getCoachProfile(user)
        const code = str(req.code).trim().toUpperCase()
        db.shopCoupons = db.shopCoupons || []
        const initialCount = db.shopCoupons.length
        db.shopCoupons = db.shopCoupons.filter(c => !(c && c.code && c.code.toUpperCase() === code && (isAdminUser(user) || c.coachId === profile.coachId)))
        if (db.shopCoupons.length === initialCount) {
          return json(res, 404, { ok: false, error: 'کد تخفیف یافت نشد یا متعلق به شما نیست' })
        }
        saveDb?.()
        return json(res, 200, { ok: true, deleted: code })
      } catch (err) {
        log.error('[shopRoutes] DELETE /api/coach/shop/coupons/{code} error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در حذف کد تخفیف' })
      }
    },
    // DELETE /api/coach/shop/products (soft-delete own product)
    'DELETE /api/coach/shop/products': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای حذف محصول ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        const profile = getCoachProfile(user)
        const productId = str(body.id || body.productId)
        const product = (db.shopProducts || []).find(p => p && p.id === productId)
        if (!product) return json(res, 404, { ok: false, error: 'محصول یافت نشد' })
        if (!isAdminUser(user) && product.ownerCoachId !== profile.coachId) {
          return json(res, 403, { ok: false, error: 'شما فقط مجاز به حذف محصولات خودتان هستید' })
        }

        const openOrder = (db.shopOrders || []).find(order =>
          order && ['pending', 'confirmed', 'shipped'].includes(order.status) &&
          (order.items || []).some(line => line.productId === product.id)
        )
        if (openOrder) {
          return json(res, 400, { ok: false, error: 'این محصول سفارش در جریان دارد؛ پس از تحویل سفارش‌ها حذف کنید' })
        }

        product.active = false
        product.deletedAt = new Date().toISOString()
        product.updatedAt = product.deletedAt
        saveDb?.()
        return json(res, 200, { ok: true, deleted: product.id })
      } catch (err) {
        log.error('[shopRoutes] DELETE /api/coach/shop/products error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در حذف محصول' })
      }
    },

    // GET /api/coach/shop/settings
    'GET /api/coach/shop/settings': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای مشاهده تنظیمات ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const profile = getCoachProfile(user)
        const coachId = profile.coachId
        db.coachShopSettings = db.coachShopSettings || {}
        const settings = normalizeCoachShopSettings(db.coachShopSettings[coachId])
        return json(res, 200, { ok: true, settings, bankInfo: settings.bankInfo })
      } catch (err) {
        log.error('[shopRoutes] GET /api/coach/shop/settings error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت تنظیمات فروشگاه' })
      }
    },

    // PUT /api/coach/shop/settings
    'PUT /api/coach/shop/settings': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ویرایش تنظیمات ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        const profile = getCoachProfile(user)
        const coachId = profile.coachId
        db.coachShopSettings = db.coachShopSettings || {}
        const current = normalizeCoachShopSettings(db.coachShopSettings[coachId])
        const updated = normalizeCoachShopSettings({
          ...current,
          ...(body || {}),
          bankInfo: body?.bankInfo ? normalizeBankInfo(body.bankInfo) : (body?.cardNumber ? normalizeBankInfo(body) : current.bankInfo)
        })
        db.coachShopSettings[coachId] = updated
        const coach = (db.coaches || []).find(c => c && (c.id === coachId || c.userId === user.id))
        if (coach) {
          coach.bankInfo = updated.bankInfo
        }
        saveDb?.()
        return json(res, 200, { ok: true, settings: updated, bankInfo: updated.bankInfo })
      } catch (err) {
        log.error('[shopRoutes] PUT /api/coach/shop/settings error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ذخیره تنظیمات فروشگاه' })
      }
    },

    // POST /api/coach/shop/settings
    'POST /api/coach/shop/settings': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ویرایش تنظیمات ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        const profile = getCoachProfile(user)
        const coachId = profile.coachId
        db.coachShopSettings = db.coachShopSettings || {}
        const current = normalizeCoachShopSettings(db.coachShopSettings[coachId])
        const updated = normalizeCoachShopSettings({
          ...current,
          ...(body || {}),
          bankInfo: body?.bankInfo ? normalizeBankInfo(body.bankInfo) : (body?.cardNumber ? normalizeBankInfo(body) : current.bankInfo)
        })
        db.coachShopSettings[coachId] = updated
        const coach = (db.coaches || []).find(c => c && (c.id === coachId || c.userId === user.id))
        if (coach) {
          coach.bankInfo = updated.bankInfo
        }
        saveDb?.()
        return json(res, 200, { ok: true, settings: updated, bankInfo: updated.bankInfo })
      } catch (err) {
        log.error('[shopRoutes] POST /api/coach/shop/settings error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ذخیره تنظیمات فروشگاه' })
      }
    }
  }
}
