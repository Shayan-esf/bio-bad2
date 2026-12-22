/* Shop multi-vendor offer & buybox helpers (pure). */
import { PLATFORM_COACH_ID, PLATFORM_NAME, PLATFORM_SELLER_NAME, defaultCategoryLabel, money, normalizeImages, normalizeSpecs, normalizeSupplementDetails, normalizeTags, str } from './normalize.js'

export function isPlatformOffer(offer) {
  return !!offer && (offer.sellerType === 'platform' || offer.coachId === PLATFORM_COACH_ID)
}

export function sellerTypeOf(offer) {
  return isPlatformOffer(offer) ? 'platform' : 'coach'
}

export function sellerNameOf(offer) {
  if (isPlatformOffer(offer)) return PLATFORM_NAME
  return str(offer.coachName) || 'مربی'
}

export function decorateOffer(offer) {
  const sellerType = sellerTypeOf(offer)
  return {
    ...offer,
    sellerType,
    sellerName: sellerNameOf(offer),
    sellerId: sellerType === 'platform' ? PLATFORM_COACH_ID : (offer.coachId || '')
  }
}

export function activeOffersOf(product) {
  return (product?.offers || [])
    .filter(o => o && o.isAvailable !== false && money(o.price) > 0)
    .map(decorateOffer)
    .sort((a, b) => money(a.price) - money(b.price) || (Number(b.stock) || 0) - (Number(a.stock) || 0))
}

export function enrichProductSummary(product) {
  const offers = activeOffersOf(product)
  const platformOffers = offers.filter(o => o.sellerType === 'platform')
  const coachOffers = offers.filter(o => o.sellerType === 'coach')
  const coachCount = new Set(coachOffers.map(o => o.coachId).filter(Boolean)).size
  const bestOffer = offers[0] || null

  return {
    ...product,
    images: Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : (product.image ? [product.image] : []),
    variants: product.variants || null,
    offers,
    platformOffers,
    coachOffers,
    minPrice: bestOffer ? money(bestOffer.price) : 0,
    maxPrice: offers.length > 0 ? money(offers[offers.length - 1].price) : 0,
    offerCount: offers.length,
    coachCount,
    sellerCount: coachCount + (platformOffers.length > 0 ? 1 : 0),
    hasDirectSale: platformOffers.length > 0,
    bestOffer
  }
}

/* The platform's own offer is derived from the product's direct* fields, so an admin edit keeps a
   sensible direct price, and a coach price change still leaves the platform offer intact. */
export function platformOfferFor(product, existing) {
  const coachOffers = (product.offers || []).filter(o => o && !isPlatformOffer(o) && money(o.price) > 0)
  const cheapest = coachOffers.reduce(
    (best, offer) => (!best || Number(offer.price) < Number(best.price) ? offer : best),
    null
  )

  const explicitPrice = money(product.directPrice)
  const price = Math.ceil(
    money(explicitPrice || existing?.price || (cheapest ? Number(cheapest.price) * 1.04 : 0)) / 10000
  ) * 10000
  if (!price) return null

  const fallbackOriginal = cheapest ? (money(cheapest.originalPrice) || money(cheapest.price)) : price
  const originalPrice = Math.max(
    price,
    money(product.directOriginalPrice) || money(existing?.originalPrice) || fallbackOriginal
  )

  return {
    id: existing?.id || `off_platform_${product.id}`,
    sellerType: 'platform',
    sellerName: PLATFORM_NAME,
    coachId: PLATFORM_COACH_ID,
    coachName: PLATFORM_SELLER_NAME,
    coachAvatar: '',
    price,
    originalPrice,
    stock: product.directStock != null
      ? Math.max(0, parseInt(latinDigits(product.directStock), 10) || 0)
      : (existing?.stock != null ? Math.max(0, parseInt(existing.stock, 10) || 0) : 25),
    isAvailable: product.directAvailable !== false && product.active !== false,
    deliveryDays: str(product.directDeliveryDays) || existing?.deliveryDays || '۱ تا ۳ روز کاری',
    shippingCost: product.directShippingCost != null
      ? Math.max(0, money(product.directShippingCost))
      : Math.max(0, money(existing?.shippingCost)),
    shippingNote: str(product.directShippingNote) || existing?.shippingNote || 'ارسال با پست پیشتاز یا تیپاکس به سراسر کشور',
    warranty: 'ضمانت اصالت و سلامت کالا از بیوپاد',
    notes: existing?.notes || 'ارسال و پشتیبانی مستقیم توسط تیم بیوپاد',
    fulfilledBy: PLATFORM_COACH_ID,
    createdAt: existing?.createdAt || product.createdAt || new Date().toISOString()
  }
}

export function syncPlatformOffer(product) {
  if (!product) return false
  product.offers = Array.isArray(product.offers) ? product.offers : []

  const index = product.offers.findIndex(isPlatformOffer)
  const existing = index >= 0 ? product.offers[index] : null

  if (product.directSelling === false) {
    if (index >= 0) {
      product.offers.splice(index, 1)
      return true
    }
    return false
  }

  if (product.directSelling === undefined) product.directSelling = true

  const direct = platformOfferFor(product, existing)
  if (!direct) return false

  if (existing) {
    for (const key of Object.keys(direct)) {
      if (existing[key] !== direct[key] && (existing[key] == null || key === 'isAvailable' || key === 'stock' || key === 'price' || key === 'originalPrice')) {
        existing[key] = direct[key]
      }
    }
    return true
  }

  product.offers.unshift(direct)
  return true
}

