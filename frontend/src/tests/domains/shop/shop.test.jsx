// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import {
  fmtToman,
  calcDiscount,
  ProductCard,
  SupplementFactsTable,
  SupplementDirections
} from '@domains/shop/index.js'
import ProductCatalog from '@domains/shop/components/ProductCatalog.jsx'
import ShopListingView from '@views/shop/ShopListingView.jsx'

const sheetMocks = vi.hoisted(() => ({ sheets: [] }))
vi.mock('@store/ui/useUI.js', () => {
  const snap = () => ({
    openSheet: render => {
      const sheet = { render }
      sheetMocks.sheets.push(sheet)
      return sheet
    }
  })
  const useUI = selector => (selector ? selector(snap()) : snap())
  useUI.getState = snap
  return { useUI }
})

describe('Shop Domain Components & Lib', () => {
  let container
  let root
  const extras = []

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    sheetMocks.sheets.length = 0
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    for (const extra of extras.splice(0)) {
      act(() => extra.root.unmount())
      extra.host.remove()
    }
    container.remove()
  })

  it('fmtToman and calcDiscount format prices and percentages', () => {
    expect(fmtToman(3850000)).toContain('۳,۸۵۰,۰۰۰')
    expect(fmtToman(3850000)).toContain('تومان')
    expect(fmtToman(0)).toBe('رایگان')
    expect(calcDiscount(4000000, 3000000)).toBe(25)
    expect(calcDiscount(100, 100)).toBe(0)
  })

  it('ProductCard shows the seller, struck original price and low-stock badge', () => {
    const mockProduct = {
      id: 'prod_test_1',
      title: 'پروتئین وی تست',
      titleEn: 'Test Whey Protein',
      brand: 'TestBrand',
      categoryLabel: 'مکمل پروتئینی',
      minPrice: 3500000,
      seller: { price: 3500000, originalPrice: 4000000, stock: 3 },
      sellerType: 'platform',
      sellerName: 'بیوپاد'
    }

    act(() => {
      root.render(
        <MemoryRouter>
          <ProductCard product={mockProduct} />
        </MemoryRouter>
      )
    })

    expect(container.textContent).toContain('پروتئین وی تست')
    expect(container.textContent).not.toContain('فروش مستقیم بیوپاد')
    expect(container.textContent).toContain('۳,۵۰۰,۰۰۰ تومان')
    expect(container.querySelector('.line-through')?.textContent).toContain('۴,۰۰۰,۰۰۰ تومان')
    expect(container.textContent).toContain('٪ تخفیف')
    expect(container.textContent).toContain('تنها ۳ عدد')
    expect(container.textContent).toContain('مشاهده و خرید')
  })

  it('SupplementFactsTable renders nutrition facts and serving sizes', () => {
    const supplementDetails = {
      servingSize: '۳۰ گرم',
      servingsPerContainer: 60,
      nutritionFacts: [
        { label: 'پروتئین خالص', amount: '۲۴', unit: 'گرم' },
        { label: 'کالری', amount: '۱۲۰', unit: 'kcal' }
      ]
    }

    act(() => {
      root.render(<SupplementFactsTable supplementDetails={supplementDetails} />)
    })

    expect(container.textContent).toContain('جدول ارزش و آنالیز غذایی')
    expect(container.textContent).toContain('۳۰ گرم')
    expect(container.textContent).toContain('۶۰ پیمانه')
    expect(container.textContent).toContain('پروتئین خالص')
    expect(container.textContent).toContain('۲۴ گرم')
  })

  it('SupplementDirections displays dosage directions, timing and safety warnings', () => {
    const supplementDetails = {
      directions: 'یک اسکوپ با آب مخلوط شود',
      timing: 'بلافاصله پس از تمرین',
      warnings: 'افراد زیر ۱۸ سال مصرف نکنند',
      hasGenuineCode: true
    }

    act(() => {
      root.render(<SupplementDirections supplementDetails={supplementDetails} />)
    })

    expect(container.textContent).toContain('طریقه و زمان پیشنهادی مصرف')
    expect(container.textContent).toContain('یک اسکوپ با آب مخلوط شود')
    expect(container.textContent).toContain('بلافاصله پس از تمرین')
    expect(container.textContent).toContain('هشدارها و موارد منع مصرف')
    expect(container.textContent).toContain('افراد زیر ۱۸ سال مصرف نکنند')
    expect(container.textContent).toContain('ضمانت اصالت ۱۰۰٪ کالا')
  })

  it('ProductCard keeps the seller name off the card for coach-owned products', () => {
    const mockProduct = {
      id: 'prod_test_2',
      title: 'کراتین تست',
      categoryLabel: 'مکمل',
      minPrice: 2500000,
      seller: { price: 2500000, stock: 8 },
      sellerType: 'coach',
      sellerName: 'مربی رضا'
    }

    act(() => {
      root.render(
        <MemoryRouter>
          <ProductCard product={mockProduct} />
        </MemoryRouter>
      )
    })

    expect(container.textContent).not.toContain('فروشنده: مربی رضا')
    expect(container.textContent).toContain('۲,۵۰۰,۰۰۰ تومان')
    expect(container.textContent).not.toContain('مقایسه')
    expect(container.textContent).not.toContain('موجود از')
  })

  it('ShopListingView mounts without ReferenceError', () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <ShopListingView />
        </MemoryRouter>
      )
    })
    expect(container.textContent).toContain('فروشگاه')
    expect(container.textContent).toContain('مکمل و تجهیزات ورزشی')
    expect(container.textContent).toContain('فروشگاه رسمی مکمل')
  })

  const renderCatalog = (over = {}) => {
    const handlers = {
      setCategory: vi.fn(),
      setSearch: vi.fn(),
      setSort: vi.fn()
    }
    act(() => {
      root.render(
        <ProductCatalog
          products={[]}
          categories={[]}
          filters={{ category: 'all', search: '', sort: 'popular' }}
          {...handlers}
          {...over}
        />
      )
    })
    return handlers
  }

  const buttonByLabel = (host, label) =>
    Array.from(host.querySelectorAll('button')).find(b => b.getAttribute('aria-label') === label)

  const mountSheet = async render => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    const sheetRoot = createRoot(host)
    extras.push({ host, root: sheetRoot })
    await act(async () => sheetRoot.render(render(() => {})))
    return host
  }

  const buttonByText = (host, text) =>
    Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes(text))

  it('renders category cards above a search, filter and sort toolbar', () => {
    const handlers = renderCatalog()

    expect(buttonByLabel(container, 'جستجو')).toBeTruthy()
    expect(buttonByLabel(container, 'فیلتر محصولات')).toBeTruthy()
    expect(buttonByLabel(container, 'مرتب‌سازی')).toBeTruthy()
    expect(container.textContent).not.toContain('فروش مستقیم بیوپاد')
    expect(container.querySelector('select')).toBeNull()

    const card = container.querySelector('[data-category-card="supplements"]')
    expect(card).toBeTruthy()
    expect(card.textContent).toContain('مکمل‌های ورزشی')
    act(() => card.click())
    expect(handlers.setCategory).toHaveBeenCalledWith('supplements')

    act(() => buttonByLabel(container, 'جستجو').click())
    expect(container.querySelector('input')).toBeTruthy()
    expect(buttonByLabel(container, 'بستن جستجو')).toBeTruthy()
  })

  it('applies the category from the filter sheet', async () => {
    const handlers = renderCatalog()

    act(() => buttonByLabel(container, 'فیلتر محصولات').click())
    expect(sheetMocks.sheets).toHaveLength(1)

    const sheetHost = await mountSheet(sheetMocks.sheets[0].render)
    expect(sheetHost.textContent).toContain('فیلتر محصولات')
    expect(sheetHost.textContent).toContain('دسته‌بندی')
    expect(sheetHost.textContent).not.toContain('فروشنده')

    act(() => buttonByText(sheetHost, 'مکمل‌های ورزشی').click())
    act(() => buttonByText(sheetHost, 'اعمال فیلتر').click())

    expect(handlers.setCategory).toHaveBeenCalledWith('supplements')
  })

  it('picks a sort order from the sort sheet', async () => {
    const handlers = renderCatalog()

    act(() => buttonByLabel(container, 'مرتب‌سازی').click())
    const sheetHost = await mountSheet(sheetMocks.sheets[0].render)

    act(() => buttonByText(sheetHost, 'ارزان‌ترین').click())
    expect(handlers.setSort).toHaveBeenCalledWith('lowestPrice')
  })
})
