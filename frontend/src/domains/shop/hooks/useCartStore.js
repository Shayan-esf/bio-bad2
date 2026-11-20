import { create } from 'zustand'

const STORAGE_KEY = 'biopad_shop_cart'

const readStorage = () => {
  try {
    if (typeof localStorage === 'undefined') return []
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const writeStorage = items => {
  try {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    /* ignore storage quota errors */
  }
}

function makeCartItemId(item) {
  return `${item.productId}__${item.offerId}__${item.variant || 'default'}`
}

export const useCartStore = create((set, get) => ({
  items: readStorage(),

  addItem: (item, qtyToAdd = 1) => {
    const qty = Math.max(1, Number(qtyToAdd) || 1)
    const id = makeCartItemId(item)
    const current = get().items
    const existingIndex = current.findIndex(i => i.id === id)

    let nextItems
    if (existingIndex >= 0) {
      const existing = current[existingIndex]
      const maxStock = existing.maxStock != null ? Number(existing.maxStock) : (item.maxStock != null ? Number(item.maxStock) : 99)
      const newQty = Math.min(maxStock, existing.qty + qty)

      nextItems = [...current]
      nextItems[existingIndex] = { ...existing, qty: newQty }
    } else {
      const maxStock = item.maxStock != null ? Number(item.maxStock) : 99
      const initialQty = Math.min(maxStock, qty)
      const newItem = {
        id,
        productId: item.productId,
        offerId: item.offerId,
        title: item.title || item.productTitle || '',
        image: item.image || item.productImage || '',
        sellerId: item.sellerId || (item.sellerType === 'platform' ? 'biopad' : (item.coachId || '')),
        sellerName: item.sellerName || (item.sellerType === 'platform' ? 'بیوپاد' : (item.coachName || 'فروشنده')),
        sellerType: item.sellerType || (item.sellerId === 'biopad' ? 'platform' : 'coach'),
        price: Math.max(0, Number(item.price) || 0),
        originalPrice: Math.max(0, Number(item.originalPrice) || 0),
        qty: initialQty,
        variant: item.variant || '',
        maxStock,
        shippingCost: Math.max(0, Number(item.shippingCost) || 0)
      }
      nextItems = [...current, newItem]
    }

    writeStorage(nextItems)
    set({ items: nextItems })
  },

  updateQty: (cartItemId, newQty) => {
    const current = get().items
    const target = current.find(i => i.id === cartItemId)
    if (!target) return

    const qty = Number(newQty)
    if (qty <= 0) {
      get().removeItem(cartItemId)
      return
    }

    const maxStock = target.maxStock != null ? Number(target.maxStock) : 99
    const clampedQty = Math.min(maxStock, qty)

    const nextItems = current.map(i => (i.id === cartItemId ? { ...i, qty: clampedQty } : i))
    writeStorage(nextItems)
    set({ items: nextItems })
  },

  removeItem: cartItemId => {
    const nextItems = get().items.filter(i => i.id !== cartItemId)
    writeStorage(nextItems)
    set({ items: nextItems })
  },

  clearCart: sellerId => {
    let nextItems
    if (sellerId) {
      nextItems = get().items.filter(i => i.sellerId !== sellerId)
    } else {
      nextItems = []
    }
    writeStorage(nextItems)
    set({ items: nextItems })
  },

  count: () => {
    return get().items.reduce((sum, item) => sum + (Number(item.qty) || 0), 0)
  },

  getSellerGroups: () => {
    const items = get().items
    const groupMap = new Map()

    for (const item of items) {
      const key = item.sellerId || 'unknown'
      if (!groupMap.has(key)) {
        groupMap.set(key, {
          sellerId: item.sellerId,
          sellerName: item.sellerName,
          sellerType: item.sellerType,
          items: [],
          subtotal: 0,
          shippingCost: 0,
          total: 0
        })
      }
      const group = groupMap.get(key)
      group.items.push(item)
      group.subtotal += item.price * item.qty
      group.shippingCost = Math.max(group.shippingCost, item.shippingCost || 0)
      group.total = group.subtotal + group.shippingCost
    }

    return Array.from(groupMap.values())
  }
}))
