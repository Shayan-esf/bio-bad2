// Storefront-wide settings: the numbers and taxonomy the owner tunes from the admin console.
// The API owns the canonical defaults (api/modules/shop/routes.js); this mirror keeps the
// settings form and every consumer render a complete object even before the first fetch.

export const DEFAULT_SHOP_SETTINGS = {
  commissionPct: 10,
  defaultShippingCost: 0,
  freeShippingThreshold: 0,
  lowStockThreshold: 5,
  defaultDeliveryDays: '۱ تا ۳ روز کاری',
  supportNote: '',
  categories: [],
  tags: [],
  bankInfo: {
    cardNumber: '',
    cardHolder: '',
    iban: '',
    bankName: ''
  }
}

// Used when settings.categories is empty (the owner has not overridden the default taxonomy).
export const DEFAULT_PRODUCT_CATEGORIES = [
  { id: 'supplements', label: 'مکمل‌های ورزشی' },
  { id: 'care', label: 'مراقبت پوست و ریکاوری' },
  { id: 'equipment', label: 'تجهیزات و لوازم تمرین' },
  { id: 'apparel', label: 'پوشاک ورزشی' },
  { id: 'other', label: 'سایر محصولات' }
]

const normalizeOptions = list => (Array.isArray(list) ? list : [])
  .map(entry => ({ id: String(entry?.id || '').trim(), label: String(entry?.label || '').trim() }))
  .filter(entry => entry.id && entry.label)

export function mergeShopSettings(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  return {
    ...DEFAULT_SHOP_SETTINGS,
    ...src,
    categories: normalizeOptions(src.categories),
    tags: normalizeOptions(src.tags),
    bankInfo: {
      cardNumber: String(src.bankInfo?.cardNumber || ''),
      cardHolder: String(src.bankInfo?.cardHolder || ''),
      iban: String(src.bankInfo?.iban || ''),
      bankName: String(src.bankInfo?.bankName || '')
    }
  }
}

export function categoryOptionsFor(settings) {
  const custom = normalizeOptions(settings?.categories)
  return custom.length ? custom : DEFAULT_PRODUCT_CATEGORIES
}

export function tagOptionsFor(settings) {
  return normalizeOptions(settings?.tags)
}

// A product can carry a category that the owner later removed; keep it selectable on edit so the
// coach does not silently lose the value they saved before.
export function categoryOptionsForProduct(settings, product) {
  const options = categoryOptionsFor(settings)
  const id = String(product?.category || '').trim()
  if (!id || options.some(option => option.id === id)) return options
  return [...options, { id, label: product.categoryLabel || id }]
}
