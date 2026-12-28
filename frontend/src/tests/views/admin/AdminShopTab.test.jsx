// @vitest-environment happy-dom
// The single-seller shop flow: a coach's product + order console and the admin
// oversight page. Both must drive the real data-model (owner coach / platform
// seller) without any marketplace co-selling UI.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import CoachShopConsole from '@domains/shop/components/CoachShopConsole.jsx'
import AdminShopTab from '@views/admin/tabs/AdminShopTab.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({
  toasts: [],
  confirm: null,
  sheets: [],
  savedSettings: null,
  shop: {
    fetchCoachShopProducts: async () => ({
      products: COACH_PRODUCTS,
      taxonomy: {
        categories: [
          { id: 'supplements', label: 'مکمل‌های ورزشی' },
          { id: 'apparel', label: 'پوشاک ورزشی' }
        ],
        tags: [{ id: 'high-protein', label: 'پروتئین بالا' }]
      }
    }),
    fetchCoachShopOrders: async () => ({ orders: COACH_ORDERS }),
    updateCoachOrderStatus: async () => UPDATED_ORDER_1,
    updateCoachProduct: async () => ({}),
    deleteCoachProduct: async () => true,
    fetchAdminShopProducts: async () => ({ products: ADMIN_PRODUCTS, stats: {} }),
    fetchAdminShopOrders: async () => ({ orders: ADMIN_ORDERS, stats: {} }),
    updateAdminOrderStatus: async payload => {
      const order = ADMIN_ORDERS.find(o => o.id === payload.orderId)
      return order ? { ...order, ...payload, statusHistory: order.statusHistory || [] } : null
    },
    updateShopProduct: async () => ({}),
    fetchAdminShopSettings: async () => ({
      commissionPct: 12,
      defaultShippingCost: 0,
      freeShippingThreshold: 0,
      lowStockThreshold: 5,
      defaultDeliveryDays: '۱ تا ۳ روز کاری',
      supportNote: '',
      categories: []
    }),
    saveAdminShopSettings: async payload => {
      mocks.savedSettings = payload
      return { ...payload }
    },
    // deleteProduct calls raw api() in the admin tab
    apiDelete: async () => ({ ok: true })
  }
}))

const COACH_PRODUCTS = [
  {
    id: 'p1',
    title: 'پروتئین وی تست',
    brand: 'ON',
    categoryLabel: 'مکمل پروتئینی',
    price: 2500000,
    originalPrice: 2800000,
    stock: 10,
    shippingCost: 0,
    deliveryDays: '۱ تا ۳ روز کاری',
    isAvailable: true,
    deleted: false,
    openOrders: 2,
    soldQty: 5
  },
  {
    id: 'p2',
    title: 'کراتین مونوهیدرات',
    brand: 'GN',
    categoryLabel: 'مکمل',
    price: 850000,
    originalPrice: 0,
    stock: 250,
    shippingCost: 50000,
    deliveryDays: '۱ تا ۳ روز کاری',
    isAvailable: true,
    deleted: false,
    openOrders: 0,
    soldQty: 0
  },
  {
    id: 'p3',
    title: 'گینر قدیمی',
    brand: 'XX',
    categoryLabel: 'مکمل',
    price: 900000,
    originalPrice: 0,
    stock: 0,
    shippingCost: 0,
    deliveryDays: '۱ تا ۳ روز کاری',
    isAvailable: true,
    deleted: true,
    openOrders: 0,
    soldQty: 0
  }
]

const UPDATED_ORDER_1 = { id: 'o1', status: 'confirmed', payment: { status: 'unpaid' } }

const COACH_ORDERS = [
  {
    id: 'o1',
    number: 1001,
    status: 'pending',
    createdAt: '2026-11-18T10:00:00Z',
    payment: { status: 'unpaid' },
    buyer: { name: 'علی محمدی', phone: '09121234567' },
    shipping: { province: 'تهران', city: 'تهران', address: 'خیابان آزادی', postalCode: '12345', note: '' },
    items: [{ id: 'i1', title: 'پروتئین وی تست', qty: 1, price: 2500000, unitPrice: 2500000, productId: 'p1' }],
    total: 2500000,
    statusHistory: [{ status: 'pending', at: '2026-11-18T10:00:00Z', byName: 'علی محمدی' }]
  },
  {
    id: 'o2',
    number: 1002,
    status: 'delivered',
    createdAt: '2026-11-10T10:00:00Z',
    payment: { status: 'paid' },
    buyer: { name: 'سارا احمدی', phone: '09199887766' },
    shipping: { province: 'اصفهان', city: 'اصفهان', address: 'خیابان چهارباغ', postalCode: '81878' },
    items: [{ id: 'i2', title: 'کراتین مونوهیدرات', qty: 2, price: 1700000, unitPrice: 850000, productId: 'p2' }],
    total: 1700000,
    statusHistory: [{ status: 'pending', at: '2026-11-10T10:00:00Z', byName: 'سارا احمدی' }]
  }
]

const ADMIN_PRODUCTS = [
  {
    id: 'ap1',
    title: 'پروتئین وی طلایی',
    brand: 'ON',
    categoryLabel: 'مکمل پروتئینی',
    category: 'supplements',
    minPrice: 3000000,
    seller: { type: 'platform', name: 'بیوپاد', price: 3000000, stock: 20 },
    sellerType: 'platform',
    sellerName: 'بیوپاد',
    offerCount: 1,
    active: true,
    deleted: false
  },
  {
    id: 'ap2',
    title: 'BCAA مربی',
    brand: 'MZ',
    categoryLabel: 'مکمل',
    category: 'supplements',
    minPrice: 1200000,
    seller: { type: 'coach', name: 'مربی رضا', coachId: 'c1', price: 1200000, stock: 5 },
    sellerType: 'coach',
    sellerName: 'مربی رضا',
    offerCount: 1,
    active: true,
    deleted: false
  },
  {
    id: 'ap3',
    title: 'کالای بدون فروشنده',
    brand: 'N/A',
    categoryLabel: 'سایر',
    category: 'other',
    minPrice: 0,
    seller: null,
    offerCount: 0,
    active: true,
    deleted: false
  }
]

const ADMIN_ORDERS = [
  {
    id: 'ao1',
    number: 2001,
    status: 'pending',
    createdAt: '2026-11-15T10:00:00Z',
    payment: { status: 'unpaid' },
    seller: { type: 'platform', name: 'بیوپاد' },
    buyer: { name: 'علی محمدی', phone: '09121234567' },
    shipping: { province: 'تهران', city: 'تهران', address: 'آزادی' },
    items: [{ id: 'ai1', title: 'پروتئین وی طلایی', qty: 1, price: 3000000, unitPrice: 3000000, productId: 'ap1' }],
    total: 3000000,
    statusHistory: [{ status: 'pending', at: '2026-11-15T10:00:00Z', byName: 'علی محمدی' }]
  },
  {
    id: 'ao2',
    number: 2002,
    status: 'delivered',
    createdAt: '2026-11-10T10:00:00Z',
    payment: { status: 'paid' },
    seller: { type: 'coach', name: 'مربی رضا', coachId: 'c1' },
    buyer: { name: 'سارا', phone: '0919' },
    shipping: { province: 'اصفهان', city: 'اصفهان', address: 'چهارباغ' },
    items: [{ id: 'ai2', title: 'BCAA مربی', qty: 2, price: 2400000, unitPrice: 1200000, productId: 'ap2' }],
    total: 2400000,
    statusHistory: [{ status: 'pending', at: '2026-11-10T10:00:00Z', byName: 'سارا' }]
  },
  {
    id: 'ao3',
    number: 2003,
    status: 'cancelled',
    createdAt: '2026-11-01T10:00:00Z',
    payment: { status: 'unpaid' },
    seller: { type: 'coach', name: 'مربی رضا', coachId: 'c1' },
    buyer: { name: 'حسین', phone: '0919' },
    shipping: { province: 'شیراز', city: 'شیراز', address: 'معالی‌آباد' },
    items: [{ id: 'ai3', title: 'BCAA مربی', qty: 1, price: 1200000, unitPrice: 1200000, productId: 'ap2' }],
    total: 1200000,
    statusHistory: [{ status: 'pending', at: '2026-11-01T10:00:00Z', byName: 'حسین' }]
  },
  {
    id: 'ao4',
    number: 2004,
    status: 'shipped',
    createdAt: '2026-11-14T10:00:00Z',
    payment: { status: 'unpaid' },
    seller: { type: 'platform', name: 'بیوپاد' },
    buyer: { name: 'مریم', phone: '0919' },
    shipping: { province: 'تبریز', city: 'تبریز', address: 'ولیعصر' },
    items: [{ id: 'ai4', title: 'پروتئین وی طلایی', qty: 1, price: 3000000, unitPrice: 3000000, productId: 'ap1' }],
    total: 3000000,
    trackingCode: 'TRK441',
    statusHistory: [{ status: 'pending', at: '2026-11-14T09:00:00Z', byName: 'مریم' }]
  }
]

vi.mock('@store/ui/useUI.js', () => {
  const snap = () => ({
    toast: msg => mocks.toasts.push(msg),
    openSheet: render => {
      const sheet = { render }
      mocks.sheets.push(sheet)
      return sheet
    }
  })
  const useUI = selector => (selector ? selector(snap()) : snap())
  useUI.getState = snap
  return { useUI }
})

vi.mock('@app/sheets.jsx', () => ({
  confirmSheet: config => { mocks.confirm = config }
}))

vi.mock('@domains/shop/lib/shop-api.js', () => ({
  fetchCoachShopProducts: (...args) => mocks.shop.fetchCoachShopProducts(...args),
  fetchCoachShopOrders: (...args) => mocks.shop.fetchCoachShopOrders(...args),
  updateCoachOrderStatus: (...args) => mocks.shop.updateCoachOrderStatus(...args),
  updateCoachProduct: (...args) => mocks.shop.updateCoachProduct(...args),
  deleteCoachProduct: (...args) => mocks.shop.deleteCoachProduct(...args),
  fetchAdminShopProducts: (...args) => mocks.shop.fetchAdminShopProducts(...args),
  fetchAdminShopOrders: (...args) => mocks.shop.fetchAdminShopOrders(...args),
  updateAdminOrderStatus: (...args) => mocks.shop.updateAdminOrderStatus(...args),
  updateShopProduct: (...args) => mocks.shop.updateShopProduct(...args),
  fetchAdminShopSettings: (...args) => mocks.shop.fetchAdminShopSettings(...args),
  saveAdminShopSettings: (...args) => mocks.shop.saveAdminShopSettings(...args)
}))

vi.mock('@shared/api/api.js', () => ({
  api: async path => {
    if (path.startsWith('/api/shop/products/') && !path.endsWith('/status')) return mocks.shop.apiDelete()
    return Promise.reject(new Error('unexpected admin delete call'))
  }
}))

let host
let root

function render(el) {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  act(() => root.render(el))
  return host
}
const settle = () => act(() => new Promise(resolve => setTimeout(resolve, 0)))
const norm = s => String(s || '').replace(/\u200c/g, '')

describe('Admin and Coach Shop Console', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    mocks.toasts.length = 0
    mocks.confirm = null
    mocks.sheets.length = 0
  })

  afterEach(() => {
    act(() => {
      root && root.unmount()
    })
    host && host.remove()
  })

async function renderCoach() {
  render(
    <MemoryRouter>
      <CoachShopConsole coachId="c1" />
    </MemoryRouter>
  )
  await settle()
}

describe('CoachShopConsole (coach product + order flow)', () => {
  it('shows stats, switches to products tab and lists the coach products', async () => {
    await renderCoach()
    expect(host.textContent).toContain('سفارش‌های باز')
    expect(host.textContent).toContain('۲')
    expect(host.textContent).toContain('فروش تحویل‌شده')
    expect(host.textContent).toContain('۱,۷۰۰,۰۰۰ تومان')
    expect(host.textContent).toContain('۱')
    expect(host.textContent).toContain('کالاهای من')
    expect(host.textContent).toContain('پروتئین وی تست')
  })

  it('opens the create-product modal', async () => {
    await renderCoach()
    const buttons = [...host.querySelectorAll('button')]
    const first = buttons.find(b => b.textContent.includes('کالاهای من'))
    act(() => first.click())
    await settle()
    const newBtn = [...host.querySelectorAll('button')].find(b => b.textContent.includes('کالای جدید'))
    act(() => newBtn.click())
    await settle()
    const text = norm(host.textContent)
    expect(text).toContain('افزودن محصول جدید')
    expect(text).toContain(norm('اطلاعات پایه'))
    expect(text).toContain(norm('مشخصات فنی'))
    expect(text).toContain(norm('برچسب‌ها'))
    expect(text).toContain(norm('پروتئین بالا'))
  })

  it('confirms a pending order via confirmSheet and updates via API', async () => {
    await renderCoach()
    const t = host.textContent
    expect(t).toContain('علی محمدی')
    // Order is pending -> a confirm-and-request-payment button exists
    const confirm = [...host.querySelectorAll('button')].find(b => b.textContent.includes('تأیید و درخواست پرداخت'))
    expect(confirm).toBeTruthy()
    act(() => confirm.click())
    expect(mocks.confirm).toBeTruthy()
    expect(mocks.confirm.confirmText).toBe('تأیید و ابلاغ پرداخت')
    // Run the onConfirm callback to drive the awaiting_payment flow
    const pending = mocks.confirm
    await act(async () => { await pending.onConfirm() })
    expect(mocks.toasts).toContain('سفارش تأیید شد و به خریدار جهت واریز ابلاغ گردید')
  })

  it('marks the shipped order as delivered', async () => {
    // Add a shipped order to drive the deliver button
    mocks.shop.fetchCoachShopOrders = async () => ({
      orders: [{
        id: 'o3', number: 1003, status: 'shipped', createdAt: '2026-11-12T10:00:00Z',
        payment: { status: 'unpaid' },
        buyer: { name: 'نازنین', phone: '0912' },
        shipping: { province: 'تهران', city: 'تهران', address: 'جردن' },
        items: [{ id: 'i3', title: 'پروتئین وی تست', qty: 1, price: 2500000, unitPrice: 2500000, productId: 'p1' }],
        total: 2500000
      }]
    })
    await renderCoach()
    const deliver = [...host.querySelectorAll('button')].find(b => b.textContent.includes('تحویل داده شد'))
    expect(deliver).toBeTruthy()
    act(() => deliver.click())
    await settle()
    expect(mocks.toasts).toContain('سفارش تحویل‌شده ثبت شد؛ پرداخت نیز تسویه شد')
  })

  it('shows the sales statistics tab with delivered revenue', async () => {
    mocks.shop.fetchCoachShopOrders = async () => ({ orders: COACH_ORDERS })
    await renderCoach()
    const statsTab = [...host.querySelectorAll('button')].find(b => b.textContent.includes('آمار فروش'))
    expect(statsTab).toBeTruthy()
    act(() => statsTab.click())
    await settle()
    const text = norm(host.textContent)
    expect(text).toContain(norm('درآمد تحویلشده'))
    expect(text).toContain(norm('میانگین سبد خرید'))
    expect(text).toContain(norm('روند سفارشها در ۱۴ روز اخیر'))
    expect(text).toContain(norm('پرفروشترین کالاها'))
    expect(text).toContain('۱,۷۰۰,۰۰۰ تومان')
  })
})

describe('AdminShopTab (admin orders/products/oversight)', () => {
  it('shows the oversight KPIs, status distribution and seller revenue split', async () => {
    render(
      <MemoryRouter>
        <AdminShopTab />
      </MemoryRouter>
    )
    await settle()
    const text = host.textContent
    expect(text).toContain('درآمد تحویل‌شده')
    expect(text).toContain('۲,۴۰۰,۰۰۰ تومان')
    expect(text).toContain('ارزش سفارش‌های باز')
    expect(text).toContain('۶,۰۰۰,۰۰۰ تومان')
    expect(text).toContain('در انتظار پرداخت')
    expect(text).toContain('بیوپاد (فروش مستقیم)')
    expect(text).toContain('مربیان')
  })

  it('filters products by status and shows the seller', async () => {
    render(
      <MemoryRouter>
        <AdminShopTab />
      </MemoryRouter>
    )
    await settle()
    const productsTab = [...host.querySelectorAll('button')].find(b => b.textContent.includes('محصولات'))
    act(() => productsTab.click())
    await settle()
    expect(host.textContent).toContain('پروتئین وی طلایی')
    expect(host.textContent).toContain('فروشنده: بیوپاد')
    expect(host.textContent).toContain('فروشنده: مربی رضا')
    expect(host.textContent).toContain('بدون فروشنده')
  })

  it('lists all orders and opens the detail drawer through the sheet host', async () => {
    render(
      <MemoryRouter>
        <AdminShopTab />
      </MemoryRouter>
    )
    await settle()
    const ordersTab = [...host.querySelectorAll('button')].find(b => b.textContent.includes('سفارش‌ها'))
    act(() => ordersTab.click())
    await settle()
    expect(host.textContent).toContain('#2001')
    expect(host.textContent).toContain('#2004')
    expect(mocks.sheets.length).toBe(0)
    // Open the drawer for order 2001 — it renders through openSheet, not inline
    const orderCard = [...host.querySelectorAll('div')].find(d => d.textContent.includes('#2001'))
    const detailsBtn = [...orderCard.querySelectorAll('button')].find(b => b.textContent.includes('جزئیات'))
    expect(detailsBtn).toBeTruthy()
    act(() => detailsBtn.click())
    await settle()
    expect(mocks.sheets.length).toBe(1)
    // Render the sheet content into its own host like the app's modal host would
    const drawerHost = document.createElement('div')
    document.body.appendChild(drawerHost)
    const drawerRoot = createRoot(drawerHost)
    act(() => drawerRoot.render(mocks.sheets[0].render(() => {})))
    await settle()
    expect(drawerHost.textContent).toContain('اقلام سفارش')
    expect(drawerHost.textContent).toContain('علی محمدی')
    expect(drawerHost.textContent).toContain('یادداشت مدیریت')
    act(() => drawerRoot.unmount())
    drawerHost.remove()
  })

  it('shows the sales trend, commission split and top products', async () => {
    render(
      <MemoryRouter>
        <AdminShopTab />
      </MemoryRouter>
    )
    await settle()
    const text = norm(host.textContent)
    expect(text).toContain(norm('روند سفارشها در ۱۴ روز اخیر'))
    expect(text).toContain(norm('کمیسیون بیوپاد از فروش مربیان'))
    expect(text).toContain(norm('خالص پرداختی به مربیان'))
    expect(text).toContain(norm('پرفروشترین کالاها'))
    expect(text).toContain('BCAA مربی')
  })

  it('renders the settings panel and saves them', async () => {
    render(
      <MemoryRouter>
        <AdminShopTab />
      </MemoryRouter>
    )
    await settle()
    const settingsTab = [...host.querySelectorAll('button')].find(b => b.textContent.includes('تنظیمات'))
    expect(settingsTab).toBeTruthy()
    act(() => settingsTab.click())
    await settle()
    const text = norm(host.textContent)
    expect(text).toContain(norm('کمیسیون و تسویه'))
    expect(text).toContain(norm('ارسال و موجودی'))
    expect(text).toContain(norm('دستهبندی کالاها'))
    expect(text).toContain('supplements')
    expect(text).toContain('care')
    expect(text).toContain(norm('برچسب‌های کالا'))

    const saveBtn = [...host.querySelectorAll('button')].find(b => b.textContent.includes('ذخیره تنظیمات فروشگاه'))
    expect(saveBtn).toBeTruthy()
    act(() => saveBtn.click())
    await settle()
    expect(mocks.savedSettings).toBeTruthy()
    expect(mocks.savedSettings.commissionPct).toBe(12)
    expect(Array.isArray(mocks.savedSettings.tags)).toBe(true)
    expect(mocks.toasts).toContain('تنظیمات فروشگاه ذخیره شد')
  })
})
})
