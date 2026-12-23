import { log } from '../../kernel/log.js'
import { ORDER_STATUS_LABELS, PAYMENT_STATUSES, calculateCouponDiscount, faNum, latinDigits, money, normalizeCoupon, normalizeShopSettings, str } from './lib/normalize.js'
import { applyOrderStatus, coerceQty, nextOrderNumber, normalizeShipping, orderStats, pushHistory, resolveOrderLines, resolveSellerBankInfo, shippingError } from './lib/orders.js'

export function shopOrderRoutes({ crypto, db, json, readBody, saveDb, currentUser, isAdminUser }) {
  return {
    // GET /api/shop/address
    'GET /api/shop/address': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای مشاهده آدرس ابتدا وارد شوید' })
      return json(res, 200, { ok: true, address: user.shopAddress || null })
    },

    // PUT /api/shop/address
    'PUT /api/shop/address': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ذخیره آدرس ابتدا وارد شوید' })

      try {
        const body = await readBody(req)
        const shipping = normalizeShipping(body)
        const error = shippingError(shipping)
        if (error) return json(res, 400, { ok: false, error })

        user.shopAddress = { ...shipping, updatedAt: new Date().toISOString() }
        saveDb?.()
        return json(res, 200, { ok: true, address: user.shopAddress })
      } catch (err) {
        log.error('[shopRoutes] PUT /api/shop/address error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ذخیره آدرس' })
      }
    },

    // GET /api/shop/orders
    'GET /api/shop/orders': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای مشاهده سفارش‌ها ابتدا وارد شوید' })

      try {
        const url = new URL(req.url, 'http://localhost')
        const status = str(url.searchParams.get('status'))

        const mine = (db.shopOrders || []).filter(o => o && o.userId === user.id)
        let orders = mine
        if (status && status !== 'all') orders = orders.filter(o => o.status === status)
        orders = orders.slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))

        return json(res, 200, {
          ok: true,
          orders,
          address: user.shopAddress || null,
          stats: orderStats(mine)
        })
      } catch (err) {
        log.error('[shopRoutes] GET /api/shop/orders error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت سفارش‌ها' })
      }
    },

    // POST /api/shop/orders (register an offline-payment order; stock is reserved here)
    'POST /api/shop/orders': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ثبت سفارش ابتدا وارد شوید' })

      try {
        const body = await readBody(req)
        const rawItems = Array.isArray(body.items) && body.items.length > 0
          ? body.items
          : [{ productId: body.productId, offerId: body.offerId, qty: body.qty, variant: body.variant }]

        if (!rawItems.every(item => item && str(item.productId) && str(item.offerId))) {
          return json(res, 400, { ok: false, error: 'اطلاعات سبد خرید کامل نیست' })
        }

        const { lines, error: lineError } = resolveOrderLines(db, rawItems)
        if (lineError) return json(res, 400, { ok: false, error: lineError })

        const sellerKeys = new Set(lines.map(line => `${line.sellerType}:${line.sellerId}`))
        if (sellerKeys.size > 1) {
          return json(res, 400, {
            ok: false,
            error: 'هر سفارش فقط از یک فروشنده ثبت می‌شود؛ لطفاً اقلام فروشندگان مختلف را در سفارش‌های جداگانه ثبت کنید'
          })
        }

        const deliveryMethod = body?.deliveryMethod === 'pickup' ? 'pickup' : 'shipping'
        const rawShipping = body.shipping || body.address || user.shopAddress || {}
        let shipping = normalizeShipping(rawShipping)
        if (deliveryMethod === 'pickup') {
          shipping.fullName = str(rawShipping.fullName || user.name || 'مشتری')
          shipping.phone = str(rawShipping.phone || user.phone || '')
          if (!shipping.fullName || !shipping.phone) {
            return json(res, 400, { ok: false, error: 'نام و شماره تماس تحویل‌گیرنده الزامی است' })
          }
        } else {
          const shipError = shippingError(shipping)
          if (shipError) return json(res, 400, { ok: false, error: shipError, needAddress: true })
        }

        const itemsTotal = lines.reduce((sum, line) => sum + line.lineTotal, 0)
        const shippingCost = deliveryMethod === 'pickup' ? 0 : lines.reduce((max, line) => Math.max(max, line.shippingCost), 0)

        const firstLine = lines[0]
        let discountAmount = 0
        let appliedCoupon = null
        const couponCodeInput = str(body.couponCode).trim().toUpperCase()
        if (couponCodeInput) {
          const coupon = (db.shopCoupons || []).find(c => c && c.code && c.code.toUpperCase() === couponCodeInput)
          if (!coupon) {
            return json(res, 400, { ok: false, error: 'کد تخفیف معتبر نیست' })
          }
          const val = calculateCouponDiscount(coupon, itemsTotal, { userId: user.id, coachId: firstLine.sellerId, db })
          if (!val.valid) {
            return json(res, 400, { ok: false, error: val.error })
          }
          discountAmount = val.discountAmount
          appliedCoupon = { code: coupon.code, discountAmount }
          coupon.usageCount = (coupon.usageCount || 0) + 1
        }

        const now = new Date().toISOString()
        const order = {
          id: 'ord_' + Date.now().toString(36) + '_' + (crypto?.randomUUID ? crypto.randomUUID().slice(0, 6) : Math.random().toString(36).slice(2, 8)),
          number: nextOrderNumber(db.shopOrders || []),
          userId: user.id,
          buyer: {
            id: user.id,
            name: str(user.name || user.fullName) || shipping.fullName,
            phone: str(user.phone) || shipping.phone
          },
          seller: {
            type: firstLine.sellerType,
            coachId: firstLine.sellerId,
            name: firstLine.sellerName
          },
          deliveryMethod,
          prescriptionId: str(body?.prescriptionId) || undefined,
          items: lines,
          shipping,
          shippingCost,
          itemsTotal,
          discountAmount,
          coupon: appliedCoupon,
          total: Math.max(0, itemsTotal + shippingCost - discountAmount),
          status: 'pending',
          payment: {
            method: 'offline',
            status: 'unpaid',
            note: 'پرداخت پس از تأیید فروشنده هماهنگ می‌شود'
          },
          trackingCode: '',
          adminNote: '',
          createdAt: now,
          updatedAt: now,
          statusHistory: [{
            status: 'pending',
            label: ORDER_STATUS_LABELS.pending,
            at: now,
            by: user.id,
            byName: str(user.name),
            note: 'سفارش ثبت شد و در انتظار تأیید فروشنده است'
          }]
        }

        for (const line of lines) {
          const product = (db.shopProducts || []).find(p => p && p.id === line.productId)
          const offer = product && (product.offers || []).find(o => o && o.id === line.offerId)
          if (offer) offer.stock = Math.max(0, (Number(offer.stock) || 0) - line.qty)
        }

        if (body.saveAddress !== false) {
          user.shopAddress = { ...shipping, updatedAt: now }
        }

        if (body?.prescriptionId) {
          const pres = (db.shopPrescriptions || []).find(p => p && p.id === str(body.prescriptionId))
          const ownedTraineeIds = new Set(
            (db.trainees || []).filter(t => t && (t.userId === user.id || t.id === user.id)).map(t => t.id)
          )
          if (pres && (!pres.traineeId || pres.traineeId === user.id || pres.userId === user.id || ownedTraineeIds.has(pres.traineeId))) {
            pres.status = 'ordered'
            pres.orderId = order.id
            pres.orderedAt = now
            pres.updatedAt = now
          }
        }

        db.shopOrders = db.shopOrders || []
        db.shopOrders.push(order)
        saveDb?.()

        return json(res, 201, { ok: true, order, address: user.shopAddress || null })
      } catch (err) {
        log.error('[shopRoutes] POST /api/shop/orders error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ثبت سفارش' })
      }
    },

    // POST /api/shop/orders/cancel
    'POST /api/shop/orders/cancel': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای لغو سفارش ابتدا وارد شوید' })

      try {
        const body = await readBody(req)
        const order = (db.shopOrders || []).find(o => o && o.id === str(body.orderId || body.id))
        if (!order) return json(res, 404, { ok: false, error: 'سفارش یافت نشد' })
        if (order.userId !== user.id) return json(res, 403, { ok: false, error: 'این سفارش متعلق به شما نیست' })
        if (order.status !== 'pending' && order.status !== 'awaiting_payment' && order.status !== 'confirmed') {
          return json(res, 400, { ok: false, error: 'تنها سفارش‌های در انتظار بررسی یا پرداخت قابل لغو هستند؛ برای بقیه با پشتیبانی تماس بگیرید' })
        }

        const error = applyOrderStatus(db, order, 'cancelled', {
          actor: user,
          note: str(body.note) || 'لغو توسط خریدار'
        })
        if (error) return json(res, 400, { ok: false, error })

        saveDb?.()
        return json(res, 200, { ok: true, order })
      } catch (err) {
        log.error('[shopRoutes] POST /api/shop/orders/cancel error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در لغو سفارش' })
      }
    },

    // POST /api/shop/orders/receipt (buyer submits card-to-card payment slip)
    'POST /api/shop/orders/receipt': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ارسال رسید ابتدا وارد شوید' })

      try {
        const body = await readBody(req)
        const orderId = str(body.orderId || body.id)
        const order = (db.shopOrders || []).find(o => o && o.id === orderId && o.userId === user.id)
        if (!order) return json(res, 404, { ok: false, error: 'سفارش یافت نشد' })

        if (order.status !== 'awaiting_payment' && order.status !== 'receipt_submitted') {
          return json(res, 400, { ok: false, error: 'این سفارش در مرحله دریافت رسید نیست' })
        }

        const image = str(body.image || body.receiptImage)
        if (!image) {
          return json(res, 400, { ok: false, error: 'تصویر رسید پرداخت الزامی است' })
        }

        const refNumber = str(body.refNumber || body.trackingNumber)
        const buyerNote = str(body.note)

        order.paymentReceipt = {
          image,
          refNumber,
          note: buyerNote,
          submittedAt: new Date().toISOString()
        }

        order.status = 'receipt_submitted'
        if (order.payment) {
          order.payment.status = 'pending_verification'
          order.payment.note = refNumber ? `شماره پیگیری: ${refNumber}` : 'رسید پرداخت بارگذاری شد'
        }
        order.updatedAt = new Date().toISOString()
        pushHistory(order, 'receipt_submitted', user, buyerNote || 'ارسال فیش واریزی توسط خریدار')

        saveDb?.()
        return json(res, 200, { ok: true, order })
      } catch (err) {
        log.error('[shopRoutes] POST /api/shop/orders/receipt error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ثبت رسید پرداخت' })
      }
    },

    // POST /api/shop/coupons/validate
    'POST /api/shop/coupons/validate': async (req, res) => {
      try {
        const body = await readBody(req)
        const user = currentUser(req)
        const code = str(body?.code).trim().toUpperCase()
        if (!code) return json(res, 400, { ok: false, valid: false, error: 'کد تخفیف را وارد کنید' })
        const total = Number(latinDigits(body?.total)) || 0
        const coachId = str(body?.coachId)
        const coupon = (db.shopCoupons || []).find(c => c && c.code && c.code.toUpperCase() === code)
        if (!coupon) return json(res, 404, { ok: false, valid: false, error: 'کد تخفیف یافت نشد' })
        const result = calculateCouponDiscount(coupon, total, { userId: user?.id, coachId, db })
        if (!result.valid) return json(res, 400, { ok: false, valid: false, error: result.error })
        return json(res, 200, {
          ok: true,
          valid: true,
          code: result.code,
          discountAmount: result.discountAmount,
          discountType: result.discountType,
          discountValue: result.discountValue
        })
      } catch (err) {
        log.error('[shopRoutes] POST /api/shop/coupons/validate error:', err)
        return json(res, 500, { ok: false, valid: false, error: err.message || 'خطا در اعتبارسنجی کد تخفیف' })
      }
    },
  }
}
