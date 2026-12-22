import { log } from '../../kernel/log.js'
import { DEFAULT_CATEGORY_OPTIONS, CATEGORY_LABELS, PLATFORM_COACH_ID, PLATFORM_NAME, defaultCategoryLabel, latinDigits, money, normalizeImages, normalizeOptionList, normalizeSpecs, normalizeSupplementDetails, str } from './lib/normalize.js'
import { activeOffersOf, decorateOffer, enrichProductSummary, isPlatformOffer, sellerNameOf, sellerTypeOf, syncPlatformOffer } from './lib/offers.js'

export function shopCatalogRoutes({ crypto, db, json, readBody, saveDb, isAdminUser, isCoach, getCoachProfile, currentUser, shopTaxonomy, taxonomyTags }) {
  return {
    // GET /api/shop/products
    'GET /api/shop/products': async (req, res) => {
      try {
        const url = new URL(req.url, 'http://localhost')
        const category = str(url.searchParams.get('category'))
        const coachId = str(url.searchParams.get('coachId'))
        const seller = str(url.searchParams.get('seller'))
        const search = str(url.searchParams.get('search')).toLowerCase()
        const sort = str(url.searchParams.get('sort')) || 'popular'
        const tag = str(url.searchParams.get('tag'))

        let list = (db.shopProducts || []).filter(p => p && p.active !== false)

        if (category && category !== 'all') {
          list = list.filter(p => p.category === category)
        }

        if (tag && tag !== 'all') {
          list = list.filter(p => (p.tags || []).some(t => t && t.id === tag))
        }

        if (coachId) {
          list = list.filter(p => (p.offers || []).some(o => o && !isPlatformOffer(o) && o.coachId === coachId && o.isAvailable !== false))
        }

        if (seller === 'platform' || seller === 'biopad') {
          list = list.filter(p => (p.offers || []).some(o => isPlatformOffer(o) && o.isAvailable !== false))
        } else if (seller === 'coach') {
          list = list.filter(p => (p.offers || []).some(o => o && !isPlatformOffer(o) && o.isAvailable !== false))
        }

        if (search) {
          list = list.filter(p => {
            const haystack = [
              p.title, p.titleEn, p.brand, p.description, p.categoryLabel,
              ...(p.specs || []).map(s => `${s.label} ${s.value}`),
              ...(p.tags || []).map(t => t?.label),
              ...(p.offers || []).map(o => o.coachName)
            ].filter(Boolean).join(' ').toLowerCase()
            return haystack.includes(search)
          })
        }

        const products = list.map(enrichProductSummary)

        if (sort === 'lowestPrice') {
          products.sort((a, b) => (a.minPrice || Infinity) - (b.minPrice || Infinity))
        } else if (sort === 'highestPrice') {
          products.sort((a, b) => (b.maxPrice || 0) - (a.maxPrice || 0))
        } else if (sort === 'newest') {
          products.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        } else if (sort === 'offersCount') {
          products.sort((a, b) => (b.offerCount || 0) - (a.offerCount || 0))
        }

        // Category chips stay stable while a category/seller/search filter is applied.
        const categoryMap = new Map()
        const configuredCategories = normalizeOptionList(db.shopSettings?.categories)
        const baseCategories = configuredCategories.length > 0 ? configuredCategories : DEFAULT_CATEGORY_OPTIONS
        for (const c of baseCategories) {
          categoryMap.set(c.id, { id: c.id, label: c.label, count: 0 })
        }
        for (const product of (db.shopProducts || []).filter(p => p && p.active !== false)) {
          const id = product.category || 'other'
          const entry = categoryMap.get(id) || {
            id,
            label: product.categoryLabel || defaultCategoryLabel(id),
            count: 0
          }
          entry.count += 1
          categoryMap.set(id, entry)
        }

        const tagMap = new Map()
        const configuredTags = normalizeOptionList(db.shopSettings?.tags)
        for (const t of configuredTags) {
          tagMap.set(t.id, { id: t.id, label: t.label, count: 0 })
        }
        for (const product of (db.shopProducts || []).filter(p => p && p.active !== false)) {
          for (const t of product.tags || []) {
            if (!t || !t.id) continue
            const entry = tagMap.get(t.id) || { id: t.id, label: t.label || t.id, count: 0 }
            entry.count += 1
            tagMap.set(t.id, entry)
          }
        }

        return json(res, 200, {
          ok: true,
          products,
          count: products.length,
          categories: [...categoryMap.values()].sort((a, b) => b.count - a.count),
          tags: [...tagMap.values()].sort((a, b) => b.count - a.count)
        })
      } catch (err) {
        log.error('[shopRoutes] GET /api/shop/products error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت لیست محصولات' })
      }
    },

    // GET /api/shop/products/{id}
    'GET /api/shop/products/{id}': async (req, res) => {
      try {
        const product = (db.shopProducts || []).find(p => p && p.id === req.productId && p.active !== false)
        if (!product) {
          return json(res, 404, { ok: false, error: 'محصول مورد نظر یافت نشد' })
        }

        const related = (db.shopProducts || [])
          .filter(p => p && p.id !== product.id && p.active !== false && p.category === product.category)
          .slice(0, 4)
          .map(enrichProductSummary)

        return json(res, 200, { ok: true, product: enrichProductSummary(product), related })
      } catch (err) {
        log.error('[shopRoutes] GET /api/shop/products/{id} error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در بارگذاری جزئیات محصول' })
      }
    },

    // POST /api/shop/products (Admin creates master product)
    'POST /api/shop/products': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'edit')
      if (!admin) return

      try {
        const body = await readBody(req)
        if (!str(body.title) || !str(body.category)) {
          return json(res, 400, { ok: false, error: 'نام محصول و دسته‌بندی الزامی هستند' })
        }

        const now = new Date().toISOString()
        const id = 'prod_' + Date.now().toString(36) + '_' + (crypto?.randomUUID ? crypto.randomUUID().slice(0, 6) : Math.random().toString(36).slice(2, 8))
        const newProduct = {
          id,
          title: str(body.title),
          titleEn: str(body.titleEn),
          brand: str(body.brand) || PLATFORM_NAME,
          category: str(body.category),
          categoryLabel: str(body.categoryLabel) || defaultCategoryLabel(str(body.category)),
          image: str(body.image),
          images: Array.isArray(body.images) ? body.images.map(img => str(img)).filter(Boolean) : (str(body.image) ? [str(body.image)] : []),
          description: str(body.description),
          badge: str(body.badge),
          tags: taxonomyTags(body.tags),
          specs: normalizeSpecs(body.specs),
          variants: body.variants && typeof body.variants === 'object' ? body.variants : null,
          supplementDetails: normalizeSupplementDetails(body.supplementDetails),
          offers: [],
          directSelling: body.directSelling !== false,
          directPrice: body.directPrice,
          directOriginalPrice: body.directOriginalPrice,
          directStock: body.directStock,
          directAvailable: body.directAvailable !== false,
          directDeliveryDays: str(body.directDeliveryDays),
          directShippingCost: body.directShippingCost,
          directShippingNote: str(body.directShippingNote),
          active: body.active !== false,
          createdAt: now,
          updatedAt: now
        }

        syncPlatformOffer(newProduct)

        db.shopProducts = db.shopProducts || []
        db.shopProducts.push(newProduct)
        saveDb?.()

        return json(res, 201, { ok: true, product: enrichProductSummary(newProduct) })
      } catch (err) {
        log.error('[shopRoutes] POST /api/shop/products error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ایجاد محصول' })
      }
    },

    // PUT /api/shop/products/{id} (Admin updates master product + direct selling)
    'PUT /api/shop/products/{id}': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'edit')
      if (!admin) return

      try {
        db.shopProducts = db.shopProducts || []
        const product = db.shopProducts.find(p => p && p.id === req.productId)
        if (!product) {
          return json(res, 404, { ok: false, error: 'محصول یافت نشد' })
        }

        const body = await readBody(req)
        const textFields = ['title', 'titleEn', 'brand', 'category', 'categoryLabel', 'image', 'description', 'badge', 'directDeliveryDays', 'directShippingNote']
        for (const key of textFields) {
          if (body[key] !== undefined) product[key] = str(body[key])
        }
        if (body.category !== undefined && body.categoryLabel === undefined) {
          product.categoryLabel = defaultCategoryLabel(product.category)
        }
        if (Array.isArray(body.images)) product.images = normalizeImages(body.images)
        if (body.specs !== undefined) product.specs = normalizeSpecs(body.specs)
        if (body.tags !== undefined) product.tags = taxonomyTags(body.tags)
        if (body.supplementDetails !== undefined) product.supplementDetails = normalizeSupplementDetails(body.supplementDetails)
        if (body.variants !== undefined) product.variants = body.variants && typeof body.variants === 'object' ? body.variants : null
        if (body.active !== undefined) product.active = Boolean(body.active)
        if (body.directSelling !== undefined) product.directSelling = Boolean(body.directSelling)
        if (body.directPrice !== undefined) product.directPrice = body.directPrice
        if (body.directOriginalPrice !== undefined) product.directOriginalPrice = body.directOriginalPrice
        if (body.directStock !== undefined) product.directStock = body.directStock
        if (body.directAvailable !== undefined) product.directAvailable = Boolean(body.directAvailable)
        if (body.directShippingCost !== undefined) product.directShippingCost = body.directShippingCost

        syncPlatformOffer(product)
        product.updatedAt = new Date().toISOString()
        saveDb?.()

        return json(res, 200, { ok: true, product: enrichProductSummary(product) })
      } catch (err) {
        log.error('[shopRoutes] PUT /api/shop/products/{id} error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در ویرایش محصول' })
      }
    },

    // DELETE /api/shop/products/{id} (Admin removes a master product)
    'DELETE /api/shop/products/{id}': async (req, res) => {
      const admin = requireAdmin(req, res, 'shop', 'delete')
      if (!admin) return

      try {
        db.shopProducts = db.shopProducts || []
        const product = db.shopProducts.find(p => p && p.id === req.productId)
        if (!product) {
          return json(res, 404, { ok: false, error: 'محصول یافت نشد' })
        }

        const openOrder = (db.shopOrders || []).find(order =>
          order && ['pending', 'confirmed', 'shipped'].includes(order.status) &&
          (order.items || []).some(line => line.productId === product.id)
        )
        if (openOrder) {
          return json(res, 400, {
            ok: false,
            error: 'این محصول سفارش باز دارد؛ ابتدا سفارش‌های در جریان را تعیین تکلیف کنید'
          })
        }

        db.shopProducts = db.shopProducts.filter(p => p && p.id !== product.id)
        saveDb?.()
        return json(res, 200, { ok: true, deleted: product.id })
      } catch (err) {
        log.error('[shopRoutes] DELETE /api/shop/products/{id} error:', err)
        return json(res, 500, { ok: false, error: err.message || 'خطا در حذف محصول' })
      }
    },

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
