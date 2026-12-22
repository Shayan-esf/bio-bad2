import { log } from '../../kernel/log.js'
import { ORDER_STATUS_LABELS, PAYMENT_STATUSES, money, normalizeCoupon, normalizeShopSettings, str } from './lib/normalize.js'
import { enrichProductSummary } from './lib/offers.js'
import { applyOrderStatus, orderStats } from './lib/orders.js'

export function shopAdminRoutes({ db, json, readBody, requireAdmin, saveDb }) {
  return {
    // GET /api/admin/shop/products
    'GET /api/admin/shop/products': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'view')
      if (!admin) return

      try {
        const products = (db.shopProducts || []).map(enrichProductSummary)
        const orders = db.shopOrders || []

        return json(res, 200, {
          ok: true,
          products,
          stats: {
            products: products.length,
            active: products.filter(p => p.active !== false).length,
            inactive: products.filter(p => p.active === false).length,
            direct: products.filter(p => p.hasDirectSale).length,
            coachOffers: products.reduce((sum, p) => sum + (p.coachCount || 0), 0),
            offers: products.reduce((sum, p) => sum + (p.offerCount || 0), 0),
            orders: orders.length,
            openOrders: orders.filter(o => ['pending', 'confirmed', 'shipped'].includes(o.status)).length
          }
        })
      } catch (err) {
        log.error('[shopRoutes] GET /api/admin/shop/products error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت محصولات' })
      }
    },

    // GET /api/admin/shop/orders
    'GET /api/admin/shop/orders': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'view')
      if (!admin) return

      try {
        const url = new URL(req.url, 'http://localhost')
        const status = str(url.searchParams.get('status'))
        const sellerType = str(url.searchParams.get('sellerType'))
        const search = str(url.searchParams.get('search')).toLowerCase()

        let orders = db.shopOrders || []
        if (status && status !== 'all') orders = orders.filter(o => o.status === status)
        if (sellerType && sellerType !== 'all') orders = orders.filter(o => o.seller?.type === sellerType)
        if (search) {
          orders = orders.filter(o => {
            const haystack = [
              o.number, o.buyer?.name, o.buyer?.phone, o.shipping?.fullName, o.shipping?.phone,
              o.seller?.name, o.trackingCode,
              ...(o.items || []).map(line => line.title)
            ].filter(Boolean).join(' ').toLowerCase()
            return haystack.includes(search)
          })
        }

        orders = orders.slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))

        return json(res, 200, {
          ok: true,
          orders,
          stats: orderStats(db.shopOrders || [])
        })
      } catch (err) {
        log.error('[shopRoutes] GET /api/admin/shop/orders error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت سفارش‌ها' })
      }
    },

    // POST /api/admin/shop/orders/status
    'POST /api/admin/shop/orders/status': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'edit')
      if (!admin) return

      try {
        const body = await readBody(req)
        const order = (db.shopOrders || []).find(o => o && o.id === str(body.orderId || body.id))
        if (!order) return json(res, 404, { ok: false, error: 'سفارش یافت نشد' })

        const error = applyOrderStatus(db, order, str(body.status), {
          actor: admin,
          trackingCode: body.trackingCode,
          note: body.note,
          paymentStatus: body.paymentStatus,
          refundDetails: body.refundDetails
        })
        if (error) return json(res, 400, { ok: false, error })

        saveDb?.()
        return json(res, 200, { ok: true, order, stats: orderStats(db.shopOrders || []) })
      } catch (err) {
        log.error('[shopRoutes] POST /api/admin/shop/orders/status error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در تغییر وضعیت سفارش' })
      }
    },

    // GET /api/admin/shop/settings
    'GET /api/admin/shop/settings': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'view')
      if (!admin) return

      try {
        return json(res, 200, { ok: true, settings: normalizeShopSettings(db.shopSettings) })
      } catch (err) {
        log.error('[shopRoutes] GET /api/admin/shop/settings error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت تنظیمات فروشگاه' })
      }
    },

    // PUT /api/admin/shop/settings
    'PUT /api/admin/shop/settings': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'edit')
      if (!admin) return

      try {
        const body = await readBody(req)
        const patch = body && typeof body.settings === 'object' ? body.settings : body
        const next = normalizeShopSettings({ ...(db.shopSettings || {}), ...(patch || {}) })
        db.shopSettings = next
        saveDb?.()
        return json(res, 200, { ok: true, settings: next })
      } catch (err) {
        log.error('[shopRoutes] PUT /api/admin/shop/settings error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ذخیره تنظیمات فروشگاه' })
      }
    },

    // GET /api/admin/shop/coupons
    'GET /api/admin/shop/coupons': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'view')
      if (!admin) return

      try {
        const coupons = (db.shopCoupons || []).map(normalizeCoupon).filter(Boolean)
        return json(res, 200, { ok: true, coupons })
      } catch (err) {
        log.error('[shopRoutes] GET /api/admin/shop/coupons error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت کدهای تخفیف' })
      }
    },

    // POST /api/admin/shop/coupons
    'POST /api/admin/shop/coupons': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'edit')
      if (!admin) return

      try {
        const body = await readBody(req)
        const coupon = normalizeCoupon(body)
        if (!coupon || !coupon.code) {
          return json(res, 400, { ok: false, error: 'کد تخفیف معتبر نیست' })
        }

        db.shopCoupons = db.shopCoupons || []
        const existingIdx = db.shopCoupons.findIndex(c => c && c.code && c.code.toUpperCase() === coupon.code)
        if (existingIdx >= 0) {
          db.shopCoupons[existingIdx] = { ...db.shopCoupons[existingIdx], ...coupon }
        } else {
          db.shopCoupons.push(coupon)
        }
        saveDb?.()

        return json(res, 201, { ok: true, coupon })
      } catch (err) {
        log.error('[shopRoutes] POST /api/admin/shop/coupons error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ثبت کد تخفیف' })
      }
    },

    // DELETE /api/admin/shop/coupons/{code}
    'DELETE /api/admin/shop/coupons/{code}': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'edit')
      if (!admin) return

      try {
        const code = str(req.code).toUpperCase()
        if (!code) return json(res, 400, { ok: false, error: 'کد تخفیف مشخص نشده است' })

        db.shopCoupons = (db.shopCoupons || []).filter(c => c && c.code && c.code.toUpperCase() !== code)
        saveDb?.()

        return json(res, 200, { ok: true, code })
      } catch (err) {
        log.error('[shopRoutes] DELETE /api/admin/shop/coupons/{code} error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در حذف کد تخفیف' })
      }
    },
  }
}
