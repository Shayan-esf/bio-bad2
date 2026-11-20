import { readFileSync, writeFileSync } from 'node:fs'

const file = 'api/modules/shop/routes.js'
let text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')

function rep(oldText, newText) {
  const hits = text.split(oldText).length - 1
  if (hits !== 1) throw new Error(`expected 1 hit, got ${hits}: ${oldText.slice(0, 90)}`)
  text = text.replace(oldText, newText)
}

rep(
`function defaultCategoryLabel(category) {
  return CATEGORY_LABELS[category] || category || 'سایر محصولات'
}
`,
`function defaultCategoryLabel(category) {
  return CATEGORY_LABELS[category] || category || 'سایر محصولات'
}

function normalizeSpecs(list, limit = 30) {
  return (Array.isArray(list) ? list : [])
    .map(entry => ({
      label: str(entry?.label || entry?.key).slice(0, 60),
      value: str(entry?.value).slice(0, 160)
    }))
    .filter(entry => entry.label && entry.value)
    .slice(0, limit)
}

// Coaches pick from the tags the admin curates; the product keeps a label snapshot so an order
// created before a rename still renders its tag.
function normalizeTags(list, limit = 8) {
  const seen = new Set()
  const out = []
  for (const entry of Array.isArray(list) ? list : []) {
    const id = str(entry?.id || entry?.label).slice(0, 40)
    const label = str(entry?.label || entry?.id).slice(0, 60)
    if (!id || !label || seen.has(id)) continue
    seen.add(id)
    out.push({ id, label })
    if (out.length >= limit) break
  }
  return out
}

function normalizeImages(list, limit = 8) {
  return (Array.isArray(list) ? list : []).map(img => str(img)).filter(Boolean).slice(0, limit)
}

function normalizeSupplementDetails(raw) {
  if (!raw || typeof raw !== 'object') return null
  const nutritionFacts = (Array.isArray(raw.nutritionFacts) ? raw.nutritionFacts : [])
    .map(fact => ({
      label: str(fact?.label).slice(0, 40),
      amount: str(fact?.amount).slice(0, 20),
      unit: str(fact?.unit).slice(0, 16)
    }))
    .filter(fact => fact.label && fact.amount)
    .slice(0, 20)
  return {
    servingSize: str(raw.servingSize).slice(0, 40),
    servingsPerContainer: Math.max(0, parseInt(latinDigits(raw.servingsPerContainer), 10) || 0),
    directions: str(raw.directions).slice(0, 400),
    timing: str(raw.timing).slice(0, 120),
    warnings: str(raw.warnings).slice(0, 400),
    hasGenuineCode: raw.hasGenuineCode !== false,
    flavors: Array.isArray(raw.flavors) ? raw.flavors.map(item => str(item)).filter(Boolean).slice(0, 12) : [],
    weights: Array.isArray(raw.weights) ? raw.weights.map(item => str(item)).filter(Boolean).slice(0, 12) : [],
    nutritionFacts
  }
}
`)

rep(
`          coach: { id: coachId, name: profile.coachName },
          products,
          stats: {
            products: products.length,`,
`          coach: { id: coachId, name: profile.coachName },
          products,
          taxonomy: shopTaxonomy(),
          stats: {
            products: products.length,`)

rep(
`        const id = 'prod_coach_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6)
        const product = {
          id,
          title: str(body.title),
          titleEn: str(body.titleEn),
          brand: str(body.brand) || profile.coachName,
          category: str(body.category),
          categoryLabel: str(body.categoryLabel) || defaultCategoryLabel(str(body.category)),
          image: str(body.image),
          images: Array.isArray(body.images) ? body.images.map(img => str(img)).filter(Boolean) : (str(body.image) ? [str(body.image)] : []),
          description: str(body.description),
          badge: str(body.badge),
          specs: Array.isArray(body.specs) ? body.specs : [],
          variants: body.variants && typeof body.variants === 'object' ? body.variants : null,
          supplementDetails: null,`,
`        const id = 'prod_coach_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6)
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
          tags: normalizeTags(body.tags),
          specs: normalizeSpecs(body.specs),
          variants: body.variants && typeof body.variants === 'object' ? body.variants : null,
          supplementDetails: normalizeSupplementDetails(body.supplementDetails),`)

rep(
`        if (Array.isArray(body.images)) product.images = body.images.map(img => str(img)).filter(Boolean)
        if (Array.isArray(body.specs)) product.specs = body.specs
        if (body.variants !== undefined) product.variants = body.variants && typeof body.variants === 'object' ? body.variants : null
        if (body.active !== undefined) product.active = Boolean(body.active)

        if (body.price !== undefined || body.stock !== undefined || body.originalPrice !== undefined ||
            body.deliveryDays !== undefined || body.shippingCost !== undefined || body.isAvailable !== undefined) {`,
`        if (body.images !== undefined) product.images = normalizeImages(body.images)
        if (body.specs !== undefined) product.specs = normalizeSpecs(body.specs)
        if (body.tags !== undefined) product.tags = normalizeTags(body.tags)
        if (body.supplementDetails !== undefined) product.supplementDetails = normalizeSupplementDetails(body.supplementDetails)
        if (body.variants !== undefined) product.variants = body.variants && typeof body.variants === 'object' ? body.variants : null
        if (body.active !== undefined) product.active = Boolean(body.active)

        if (body.price !== undefined || body.stock !== undefined || body.originalPrice !== undefined ||
            body.deliveryDays !== undefined || body.shippingCost !== undefined || body.isAvailable !== undefined ||
            body.shippingNote !== undefined || body.warranty !== undefined || body.notes !== undefined) {`)

rep(
`            if (body.isAvailable !== undefined) offer.isAvailable = Boolean(body.isAvailable)
            offer.updatedAt = new Date().toISOString()`,
`            if (body.isAvailable !== undefined) offer.isAvailable = Boolean(body.isAvailable)
            if (body.shippingNote !== undefined) offer.shippingNote = str(body.shippingNote)
            if (body.warranty !== undefined) offer.warranty = str(body.warranty)
            if (body.notes !== undefined) offer.notes = str(body.notes)
            offer.updatedAt = new Date().toISOString()`)

rep(
`          specs: Array.isArray(body.specs) ? body.specs : [],
          variants: body.variants && typeof body.variants === 'object' ? body.variants : null,
          supplementDetails: body.supplementDetails || null,`,
`          tags: normalizeTags(body.tags),
          specs: normalizeSpecs(body.specs),
          variants: body.variants && typeof body.variants === 'object' ? body.variants : null,
          supplementDetails: normalizeSupplementDetails(body.supplementDetails),`)

rep(
`        if (Array.isArray(body.images)) product.images = body.images.map(img => str(img)).filter(Boolean)
        if (Array.isArray(body.specs)) product.specs = body.specs
        if (body.supplementDetails !== undefined) product.supplementDetails = body.supplementDetails`,
`        if (Array.isArray(body.images)) product.images = normalizeImages(body.images)
        if (body.specs !== undefined) product.specs = normalizeSpecs(body.specs)
        if (body.tags !== undefined) product.tags = normalizeTags(body.tags)
        if (body.supplementDetails !== undefined) product.supplementDetails = normalizeSupplementDetails(body.supplementDetails)`)

writeFileSync(file, text.replace(/\n/g, '\r\n'), 'utf8')
console.log('patched', file)
