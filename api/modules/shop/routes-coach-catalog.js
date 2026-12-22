import { log } from '../../kernel/log.js'
import { CATEGORY_LABELS, DEFAULT_CATEGORY_OPTIONS, defaultCategoryLabel, latinDigits, money, normalizeImages, normalizeSpecs, normalizeSupplementDetails, str } from './lib/normalize.js'
import { activeOffersOf, decorateOffer, enrichProductSummary, isPlatformOffer, syncPlatformOffer } from './lib/offers.js'
import { orderBelongsToCoach, orderStats, applyOrderStatus } from './lib/orders.js'

export function shopCoachCatalogRoutes({ crypto, db, json, readBody, saveDb, currentUser, isAdminUser, isCoach, getCoachProfile, shopTaxonomy, taxonomyTags, offersForCoach }) {
  return {
    // GET /api/coach/shop/offers
    'GET /api/coach/shop/offers': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای مشاهده پیشنهادها ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const url = new URL(req.url, 'http://localhost')
        const requested = str(url.searchParams.get('coachId'))
        const profile = getCoachProfile(user)
        const coachId = isAdminUser(user) && requested ? requested : profile.coachId

        const offers = offersForCoach(coachId).sort((a, b) => (a.productTitle || '').localeCompare(b.productTitle || ''))
        const orders = (db.shopOrders || []).filter(o => orderBelongsToCoach(o, coachId))

        return json(res, 200, {
          ok: true,
          coach: { id: coachId, name: profile.coachName },
          offers,
          stats: {
            offers: offers.length,
            activeOffers: offers.filter(o => o.isAvailable !== false && o.productActive).length,
            outOfStock: offers.filter(o => (Number(o.stock) || 0) <= 0).length,
            openOrders: orders.filter(o => ['pending', 'confirmed', 'shipped'].includes(o.status)).length,
            sales: orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + (Number(o.total) || 0), 0)
          }
        })
      } catch (err) {
        log.error('[shopRoutes] GET /api/coach/shop/offers error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت پیشنهادها' })
      }
    },

    // GET /api/coach/shop/products — the coach's own catalogue (incl. inactive) for management
    'GET /api/coach/shop/products': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای مشاهده محصولات ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const url = new URL(req.url, 'http://localhost')
        const requested = str(url.searchParams.get('coachId'))
        const profile = getCoachProfile(user)
        const coachId = isAdminUser(user) && requested ? requested : profile.coachId

        const orders = db.shopOrders || []
        const openStatuses = ['pending', 'confirmed', 'shipped']
        const products = (db.shopProducts || [])
          .filter(p => p && p.ownerCoachId === coachId)
          .map(product => {
            const offer = (product.offers || []).find(o => o && !isPlatformOffer(o) && o.coachId === coachId) || null
            const productOrders = orders.filter(o => (o.items || []).some(line => line.productId === product.id))
            const openOrders = productOrders.filter(o => openStatuses.includes(o.status)).length
            const soldQty = productOrders
              .filter(o => o.status === 'delivered')
              .reduce((sum, o) => sum + (o.items || [])
                .filter(line => line.productId === product.id)
                .reduce((s, line) => s + (Number(line.qty) || 0), 0), 0)
            return {
              ...enrichProductSummary(product),
              offer: offer ? decorateOffer(offer) : null,
              price: offer ? money(offer.price) : 0,
              originalPrice: offer ? money(offer.originalPrice) : 0,
              stock: offer ? Math.max(0, Number(offer.stock) || 0) : 0,
              isAvailable: offer ? offer.isAvailable !== false : false,
              deliveryDays: offer ? str(offer.deliveryDays) : '',
              shippingCost: offer ? Math.max(0, money(offer.shippingCost)) : 0,
              openOrders,
              soldQty,
              deleted: product.active === false
            }
          })
          .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))

        return json(res, 200, {
          ok: true,
          coach: { id: coachId, name: profile.coachName },
          products,
          taxonomy: shopTaxonomy(),
          stats: {
            products: products.length,
            active: products.filter(p => p.active !== false && p.isAvailable).length,
            inactive: products.filter(p => p.active === false).length,
            outOfStock: products.filter(p => p.active !== false && p.stock <= 0).length,
            openOrders: products.reduce((sum, p) => sum + p.openOrders, 0)
          }
        })
      } catch (err) {
        log.error('[shopRoutes] GET /api/coach/shop/products error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت محصولات مربی' })
      }
    },

    // GET /api/coach/shop/orders
    'GET /api/coach/shop/orders': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای مشاهده سفارش‌ها ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const url = new URL(req.url, 'http://localhost')
        const status = str(url.searchParams.get('status'))
        const requested = str(url.searchParams.get('coachId'))
        const profile = getCoachProfile(user)
        const coachId = isAdminUser(user) && requested ? requested : profile.coachId

        let orders = isAdminUser(user) && !requested
          ? (db.shopOrders || [])
          : (db.shopOrders || []).filter(o => orderBelongsToCoach(o, coachId))
        if (status && status !== 'all') orders = orders.filter(o => o.status === status)
        orders = orders.slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))

        return json(res, 200, {
          ok: true,
          coach: { id: coachId, name: profile.coachName },
          orders,
          stats: orderStats(orders)
        })
      } catch (err) {
        log.error('[shopRoutes] GET /api/coach/shop/orders error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت سفارش‌ها' })
      }
    },

    // POST /api/coach/shop/orders/status
    'POST /api/coach/shop/orders/status': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای تغییر وضعیت سفارش ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        const coachId = getCoachProfile(user).coachId
        const order = (db.shopOrders || []).find(o => o && o.id === str(body.orderId || body.id))
        if (!order) return json(res, 404, { ok: false, error: 'سفارش یافت نشد' })
        if (!isAdminUser(user) && !orderBelongsToCoach(order, coachId)) {
          return json(res, 403, { ok: false, error: 'این سفارش مربوط به فروش شما نیست' })
        }

        const error = applyOrderStatus(db, order, str(body.status), {
          actor: user,
          trackingCode: body.trackingCode,
          note: body.note,
          paymentStatus: body.paymentStatus
        })
        if (error) return json(res, 400, { ok: false, error })

        saveDb?.()
        return json(res, 200, { ok: true, order })
      } catch (err) {
        log.error('[shopRoutes] POST /api/coach/shop/orders/status error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در تغییر وضعیت سفارش' })
      }
    },

    // POST /api/coach/shop/products (Coach adds a product of their own)
    'POST /api/coach/shop/products': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ثبت محصول ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        if (!str(body.title) || !str(body.category)) {
          return json(res, 400, { ok: false, error: 'نام محصول و دسته‌بندی الزامی هستند' })
        }
        const price = money(body.price)
        if (!price) return json(res, 400, { ok: false, error: 'قیمت فروش محصول را وارد کنید' })

        const profile = getCoachProfile(user)
        const now = new Date().toISOString()
        const id = 'prod_coach_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6)
        const images = normalizeImages(body.images)
        const image = str(body.image)
        const product = {
          id,
          title: str(body.title),
          titleEn: str(body.titleEn),
          brand: str(body.brand) || profile.coachName,
          category: str(body.category),
          categoryLabel: str(body.categoryLabel) || defaultCategoryLabel(str(body.category)),
          image,
          images: images.length ? images : (image ? [image] : []),
          description: str(body.description),
          badge: str(body.badge),
          tags: taxonomyTags(body.tags),
          specs: normalizeSpecs(body.specs),
          variants: body.variants && typeof body.variants === 'object' ? body.variants : null,
          supplementDetails: normalizeSupplementDetails(body.supplementDetails),
          ownerCoachId: profile.coachId,
          directSelling: false,
          offers: [{
            id: 'off_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
            sellerType: 'coach',
            coachId: profile.coachId,
            coachName: profile.coachName,
            coachAvatar: profile.coachAvatar,
            price,
            originalPrice: money(body.originalPrice) > price ? money(body.originalPrice) : 0,
            stock: Math.max(0, parseInt(latinDigits(body.stock), 10) || 0),
            isAvailable: body.isAvailable !== false,
            deliveryDays: str(body.deliveryDays) || '۱ تا ۳ روز کاری',
            shippingCost: Math.max(0, money(body.shippingCost)),
            shippingNote: str(body.shippingNote),
            warranty: str(body.warranty) || 'ضمانت اصالت و سلامت کالا',
            notes: str(body.notes),
            createdAt: now,
            updatedAt: now
          }],
          active: true,
          createdAt: now,
          updatedAt: now
        }

        db.shopProducts = db.shopProducts || []
        db.shopProducts.push(product)
        saveDb?.()

        return json(res, 201, { ok: true, product: enrichProductSummary(product) })
      } catch (err) {
        log.error('[shopRoutes] POST /api/coach/shop/products error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ثبت محصول' })
      }
    },

    // PUT /api/coach/shop/products
    'PUT /api/coach/shop/products': async (req, res) => {
      const user = currentUser(req)
      if (!user || !user.id) return json(res, 401, { ok: false, error: 'برای ویرایش محصول ابتدا وارد شوید' })
      if (!isCoach(user)) return json(res, 403, { ok: false, error: 'این بخش فقط برای مربیان است' })

      try {
        const body = await readBody(req)
        const profile = getCoachProfile(user)
        const productId = str(body.id || body.productId)
        const product = (db.shopProducts || []).find(p => p && p.id === productId)
        if (!product) return json(res, 404, { ok: false, error: 'محصول یافت نشد' })
        if (!isAdminUser(user) && product.ownerCoachId !== profile.coachId) {
          return json(res, 403, { ok: false, error: 'شما فقط مجاز به ویرایش محصولات خودتان هستید' })
        }

        const textFields = ['title', 'titleEn', 'brand', 'category', 'categoryLabel', 'image', 'description', 'badge']
        for (const key of textFields) {
          if (body[key] !== undefined) product[key] = str(body[key])
        }
        if (body.images !== undefined) product.images = normalizeImages(body.images)
        if (body.specs !== undefined) product.specs = normalizeSpecs(body.specs)
        if (body.tags !== undefined) product.tags = taxonomyTags(body.tags)
        if (body.supplementDetails !== undefined) product.supplementDetails = normalizeSupplementDetails(body.supplementDetails)
        if (body.variants !== undefined) product.variants = body.variants && typeof body.variants === 'object' ? body.variants : null
        if (body.active !== undefined) product.active = Boolean(body.active)

        if (body.price !== undefined || body.stock !== undefined || body.originalPrice !== undefined ||
            body.deliveryDays !== undefined || body.shippingCost !== undefined || body.isAvailable !== undefined ||
            body.shippingNote !== undefined || body.warranty !== undefined || body.notes !== undefined) {
          const offer = (product.offers || []).find(o => o && !isPlatformOffer(o) && o.coachId === profile.coachId)
          if (offer) {
            if (body.price !== undefined) {
              const price = money(body.price)
              if (!price) return json(res, 400, { ok: false, error: 'قیمت معتبر وارد کنید' })
              offer.price = price
            }
            if (body.originalPrice !== undefined) offer.originalPrice = money(body.originalPrice)
            if (body.stock !== undefined) offer.stock = Math.max(0, parseInt(latinDigits(body.stock), 10) || 0)
            if (body.deliveryDays !== undefined) offer.deliveryDays = str(body.deliveryDays)
            if (body.shippingCost !== undefined) offer.shippingCost = Math.max(0, money(body.shippingCost))
            if (body.isAvailable !== undefined) offer.isAvailable = Boolean(body.isAvailable)
            if (body.shippingNote !== undefined) offer.shippingNote = str(body.shippingNote)
            if (body.warranty !== undefined) offer.warranty = str(body.warranty)
            if (body.notes !== undefined) offer.notes = str(body.notes)
            offer.updatedAt = new Date().toISOString()
          }
        }

        product.updatedAt = new Date().toISOString()
        saveDb?.()
        return json(res, 200, { ok: true, product: enrichProductSummary(product) })
      } catch (err) {
        log.error('[shopRoutes] PUT /api/coach/shop/products error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ویرایش محصول' })
      }
    },
  }
}
