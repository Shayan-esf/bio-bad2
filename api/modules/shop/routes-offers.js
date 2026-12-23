import { log } from '../../kernel/log.js'
import { PLATFORM_COACH_ID, latinDigits, money, str } from './lib/normalize.js'
import { activeOffersOf, decorateOffer, enrichProductSummary, isPlatformOffer, syncPlatformOffer } from './lib/offers.js'

/**
 * Offer listing/update/delete routes for shop products.
 * Merged by shopCatalogRoutes so external wiring remains unchanged.
 */
export function shopOfferRoutes({ db, json, readBody, saveDb, isAdminUser, isCoach, getCoachProfile, currentUser }) {
  return {
    // POST /api/shop/products/{id}/offers (Coach or Admin lists/updates a selling offer)
    'POST /api/shop/products/{id}/offers': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) {
        return json(res, 401, { ok: false, error: 'برای ثبت پیشنهاد فروش ابتدا وارد شوید' })
      }

      const admin = isAdminUser(user)
      if (!admin && !isCoach(user)) {
        return json(res, 403, { ok: false, error: 'تنها مربیان و ادمین‌ها مجاز به فروش در این بخش هستند' })
      }

      try {
        const product = (db.shopProducts || []).find(p => p && p.id === req.productId)
        if (!product) {
          return json(res, 404, { ok: false, error: 'محصول یافت نشد' })
        }

        const body = await readBody(req)

        if (admin && (body.sellerType === 'platform' || body.coachId === PLATFORM_COACH_ID)) {
          if (body.price !== undefined) product.directPrice = body.price
          if (body.originalPrice !== undefined) product.directOriginalPrice = body.originalPrice
          if (body.stock !== undefined) product.directStock = body.stock
          if (body.shippingCost !== undefined) product.directShippingCost = body.shippingCost
          if (body.deliveryDays !== undefined) product.directDeliveryDays = body.deliveryDays
          if (body.shippingNote !== undefined) product.directShippingNote = body.shippingNote
          if (body.isAvailable !== undefined) product.directAvailable = body.isAvailable !== false
          product.directSelling = body.isAvailable !== false
          syncPlatformOffer(product)
          product.updatedAt = new Date().toISOString()
          saveDb?.()
          return json(res, 200, {
            ok: true,
            offer: activeOffersOf(product).find(o => o.sellerType === 'platform') || null,
            product: enrichProductSummary(product)
          })
        }

        const price = money(body.price)
        if (!price) {
          return json(res, 400, { ok: false, error: 'مبلغ معتبر وارد نمایید' })
        }

        const coachProfile = getCoachProfile(user)
        const targetCoachId = admin && body.coachId ? str(body.coachId) : coachProfile.coachId
        const targetCoachName = admin && body.coachName ? str(body.coachName) : coachProfile.coachName
        const targetCoachAvatar = admin && body.coachAvatar ? str(body.coachAvatar) : coachProfile.coachAvatar

        product.offers = Array.isArray(product.offers) ? product.offers : []
        const existingIndex = product.offers.findIndex(o => o && !isPlatformOffer(o) && o.coachId === targetCoachId)
        const existing = existingIndex >= 0 ? product.offers[existingIndex] : null

        const offer = {
          ...(existing || {}),
          id: existing?.id || 'off_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          sellerType: 'coach',
          coachId: targetCoachId,
          coachName: targetCoachName,
          coachAvatar: targetCoachAvatar,
          price,
          originalPrice: money(body.originalPrice) > price ? money(body.originalPrice) : 0,
          stock: Math.max(0, parseInt(latinDigits(body.stock), 10) || 0),
          isAvailable: body.isAvailable !== false,
          deliveryDays: str(body.deliveryDays) || '۱ تا ۳ روز کاری',
          shippingCost: Math.max(0, money(body.shippingCost)),
          shippingNote: str(body.shippingNote),
          warranty: str(body.warranty) || 'ضمانت اصالت و سلامت فیزیکی کالا',
          notes: str(body.notes),
          updatedAt: new Date().toISOString()
        }
        if (!existing) offer.createdAt = new Date().toISOString()

        if (existingIndex >= 0) product.offers[existingIndex] = offer
        else product.offers.push(offer)

        product.updatedAt = new Date().toISOString()
        saveDb?.()

        return json(res, 200, { ok: true, offer: decorateOffer(offer), product: enrichProductSummary(product) })
      } catch (err) {
        log.error('[shopRoutes] POST /api/shop/products/{id}/offers error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ثبت پیشنهاد مربی' })
      }
    },

    // DELETE /api/shop/products/{id}/offers/{offerId}
    'DELETE /api/shop/products/{id}/offers/{offerId}': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) {
        return json(res, 401, { ok: false, error: 'برای حذف پیشنهاد ابتدا وارد شوید' })
      }

      const admin = isAdminUser(user)
      const myCoachId = getCoachProfile(user)?.coachId

      try {
        const product = (db.shopProducts || []).find(p => p && p.id === req.productId)
        if (!product) {
          return json(res, 404, { ok: false, error: 'محصول یافت نشد' })
        }

        const offer = (product.offers || []).find(o => o && o.id === req.offerId)
        if (!offer) {
          return json(res, 404, { ok: false, error: 'پیشنهاد مورد نظر یافت نشد' })
        }

        if (isPlatformOffer(offer)) {
          if (!admin) return json(res, 403, { ok: false, error: 'فقط ادمین مجاز به حذف فروش مستقیم بیوپاد است' })
          product.directSelling = false
        } else if (!admin && offer.coachId !== myCoachId) {
          return json(res, 403, { ok: false, error: 'شما فقط مجاز به حذف پیشنهاد خود هستید' })
        }

        const openOrder = (db.shopOrders || []).find(order =>
          order && ['pending', 'confirmed', 'shipped'].includes(order.status) &&
          (order.items || []).some(line => line.offerId === offer.id && line.productId === product.id)
        )
        if (openOrder) {
          return json(res, 400, {
            ok: false,
            error: 'برای این پیشنهاد سفارش در جریان وجود دارد؛ پس از تعیین تکلیف سفارش‌ها حذف کنید'
          })
        }

        product.offers = (product.offers || []).filter(o => o && o.id !== offer.id)
        product.updatedAt = new Date().toISOString()
        saveDb?.()

        return json(res, 200, { ok: true, deleted: offer.id, product: enrichProductSummary(product) })
      } catch (err) {
        log.error('[shopRoutes] DELETE /api/shop/products/{id}/offers/{offerId} error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در حذف پیشنهاد' })
      }
    },
  }
}
