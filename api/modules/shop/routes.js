/* Multi-Vendor Fitness & Supplement Shop Routes — thin assembler. */
import { DEFAULT_CATEGORY_OPTIONS, defaultCategoryLabel, money, normalizeShopSettings, normalizeTags } from './lib/normalize.js'
import { activeOffersOf, decorateOffer, isPlatformOffer } from './lib/offers.js'
import { shopCatalogRoutes } from './routes-catalog.js'
import { shopOrderRoutes } from './routes-orders.js'
import { shopAdminRoutes } from './routes-admin.js'
import { shopCoachCatalogRoutes } from './routes-coach-catalog.js'
import { shopCoachSalesRoutes } from './routes-coach-sales.js'

export function shopRoutes({ crypto, db, json, readBody, requireAdmin, saveDb, sessionOf }) {
  function isAdminUser(user) {
    return !!user && (user.role === 'admin' || user.isAdmin === true)
  }

  function isCoach(user) {
    if (!user || !user.id) return false
    if (isAdminUser(user)) return true
    return (db.coaches || []).some(c => c && (c.id === user.id || c.userId === user.id || c.id === user.coachId))
  }

  function getCoachProfile(user) {
    if (!user) return null
    const found = (db.coaches || []).find(c => c && (c.id === user.id || c.userId === user.id || c.id === user.coachId))
    if (found) {
      return {
        coachId: found.id,
        coachName: found.name || user.displayName || user.name || 'مربی',
        coachAvatar: found.photo || found.avatar || ''
      }
    }
    return {
      coachId: user.coachId || user.id,
      coachName: user.displayName || user.name || 'مربی',
      coachAvatar: user.photo || user.avatar || ''
    }
  }

  function currentUser(req) {
    return (typeof sessionOf === 'function' ? sessionOf(req) : null)?.user || null
  }

  // The category + tag taxonomy the admin curates lives in shop settings; the coach's product form
  // reads the same list so owner edits and coach choices never drift apart.
  function shopTaxonomy() {
    const settings = normalizeShopSettings(db.shopSettings)
    return {
      categories: settings.categories.length ? settings.categories : DEFAULT_CATEGORY_OPTIONS,
      tags: settings.tags
    }
  }

  // A coach may only attach tags the owner actually defined; the label is re-read from settings so a
  // renamed tag renders with its current title.
  function taxonomyTags(list) {
    const allowed = new Map(shopTaxonomy().tags.map(tag => [tag.id, tag.label]))
    return normalizeTags(list)
      .filter(tag => allowed.has(tag.id))
      .map(tag => ({ id: tag.id, label: allowed.get(tag.id) }))
  }

  function offersForCoach(coachId) {
    const offers = []
    for (const product of db.shopProducts || []) {
      if (!product || product.active === false) continue
      for (const offer of product.offers || []) {
        if (!offer || isPlatformOffer(offer) || offer.coachId !== coachId) continue
        const siblings = activeOffersOf(product).filter(o => o.id !== offer.id)
        offers.push({
          ...decorateOffer(offer),
          productId: product.id,
          productTitle: product.title,
          productImage: product.image || (product.images || [])[0] || '',
          categoryLabel: product.categoryLabel || defaultCategoryLabel(product.category),
          ownerCoachId: product.ownerCoachId || '',
          productActive: product.active !== false,
          competitorCount: siblings.length,
          lowestOtherPrice: siblings.length > 0 ? money(siblings[0].price) : 0
        })
      }
    }
    return offers
  }
  const ctx = { crypto, db, json, readBody, requireAdmin, saveDb, isAdminUser, isCoach, getCoachProfile, currentUser, shopTaxonomy, taxonomyTags, offersForCoach }
  return {
    ...shopCatalogRoutes(ctx),
    ...shopOrderRoutes(ctx),
    ...shopAdminRoutes(ctx),
    ...shopCoachCatalogRoutes(ctx),
    ...shopCoachSalesRoutes(ctx),
  }
}
