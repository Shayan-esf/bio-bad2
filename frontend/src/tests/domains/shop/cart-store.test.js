// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { useCartStore } from '@domains/shop/hooks/useCartStore.js'

describe('useCartStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useCartStore.getState().clearCart()
  })

  it('initializes with empty items', () => {
    const { items, count } = useCartStore.getState()
    expect(items).toEqual([])
    expect(count()).toBe(0)
  })

  it('adds item to cart and calculates count', () => {
    const item = {
      productId: 'p1',
      offerId: 'o1',
      title: 'پروتئین وی',
      sellerId: 'coach_1',
      sellerName: 'علی مربی',
      sellerType: 'coach',
      price: 2500000,
      originalPrice: 2800000,
      maxStock: 5,
      shippingCost: 50000,
      variant: 'طعم: شکلات'
    }

    useCartStore.getState().addItem(item, 2)
    const state = useCartStore.getState()
    expect(state.items.length).toBe(1)
    expect(state.items[0].qty).toBe(2)
    expect(state.items[0].title).toBe('پروتئین وی')
    expect(state.count()).toBe(2)

    // Adding same item with same variant increments qty capped at maxStock
    useCartStore.getState().addItem(item, 2)
    expect(useCartStore.getState().items[0].qty).toBe(4)

    // Capping at maxStock
    useCartStore.getState().addItem(item, 5)
    expect(useCartStore.getState().items[0].qty).toBe(5)
  })

  it('updates quantity and removes item', () => {
    const item = {
      productId: 'p1',
      offerId: 'o1',
      title: 'کراتین',
      sellerId: 'biopad',
      sellerName: 'بیوپاد',
      sellerType: 'platform',
      price: 1200000,
      maxStock: 10,
      variant: ''
    }

    useCartStore.getState().addItem(item, 3)
    const cartItemId = useCartStore.getState().items[0].id

    useCartStore.getState().updateQty(cartItemId, 5)
    expect(useCartStore.getState().items[0].qty).toBe(5)

    useCartStore.getState().updateQty(cartItemId, 0)
    expect(useCartStore.getState().items.length).toBe(0)
  })

  it('groups items by seller correctly for checkout', () => {
    const itemA = {
      productId: 'p1',
      offerId: 'o1',
      title: 'وی',
      sellerId: 'biopad',
      sellerName: 'بیوپاد',
      sellerType: 'platform',
      price: 2000000,
      shippingCost: 40000
    }
    const itemB = {
      productId: 'p2',
      offerId: 'o2',
      title: 'گلوتامین',
      sellerId: 'biopad',
      sellerName: 'بیوپاد',
      sellerType: 'platform',
      price: 800000,
      shippingCost: 40000
    }
    const itemC = {
      productId: 'p3',
      offerId: 'o3',
      title: 'شیکر',
      sellerId: 'coach_2',
      sellerName: 'مربی رضا',
      sellerType: 'coach',
      price: 350000,
      shippingCost: 30000
    }

    useCartStore.getState().addItem(itemA, 1)
    useCartStore.getState().addItem(itemB, 2)
    useCartStore.getState().addItem(itemC, 1)

    const groups = useCartStore.getState().getSellerGroups()
    expect(groups.length).toBe(2)

    const biopadGroup = groups.find(g => g.sellerId === 'biopad')
    expect(biopadGroup).toBeDefined()
    expect(biopadGroup.items.length).toBe(2)
    expect(biopadGroup.subtotal).toBe(2000000 + 2 * 800000)
    expect(biopadGroup.shippingCost).toBe(40000)
    expect(biopadGroup.total).toBe(3600000 + 40000)

    const coachGroup = groups.find(g => g.sellerId === 'coach_2')
    expect(coachGroup.items.length).toBe(1)
    expect(coachGroup.subtotal).toBe(350000)
  })

  it('clears specific seller items or all items', () => {
    useCartStore.getState().addItem({ productId: '1', offerId: '1', sellerId: 's1', price: 100 }, 1)
    useCartStore.getState().addItem({ productId: '2', offerId: '2', sellerId: 's2', price: 200 }, 1)

    useCartStore.getState().clearCart('s1')
    expect(useCartStore.getState().items.length).toBe(1)
    expect(useCartStore.getState().items[0].sellerId).toBe('s2')

    useCartStore.getState().clearCart()
    expect(useCartStore.getState().items.length).toBe(0)
  })
})
