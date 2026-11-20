// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { CatalogFilterSheet } from '@domains/shop/components/CatalogSheets.jsx'

describe('CatalogFilterSheet', () => {
  let container
  let root

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  it('renders in-stock toggle, price inputs, and tag chips', () => {
    const onApply = vi.fn()
    const close = vi.fn()
    const tags = [
      { id: 'protein', label: 'پروتئین بالا' },
      { id: 'creatine', label: 'افزایش حجم' }
    ]

    act(() => {
      root.render(
        <CatalogFilterSheet
          categoryOptions={[{ id: 'all', label: 'همه' }]}
          tags={tags}
          initialFilters={{ inStockOnly: false, minPrice: '', maxPrice: '', selectedTags: [] }}
          onApply={onApply}
          close={close}
        />
      )
    })

    expect(container.textContent).toContain('فقط کالاهای موجود')
    expect(container.textContent).toContain('محدوده قیمت')
    expect(container.textContent).toContain('پروتئین بالا')
  })
})
