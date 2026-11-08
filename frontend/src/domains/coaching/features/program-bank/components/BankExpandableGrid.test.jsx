// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BankExpandableGrid from './BankExpandableGrid.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})

const sampleItems = Array.from({ length: 10 }, (_, i) => ({
  id: `item_${i + 1}`,
  title: `برنامه شماره ${i + 1}`,
}))

describe('BankExpandableGrid', () => {
  it('renders emptyState when items list is empty', () => {
    act(() => {
      root.render(
        <BankExpandableGrid
          items={[]}
          renderItem={item => <div key={item.id}>{item.title}</div>}
          emptyState={<div>هیچ برنامه‌ای یافت نشد</div>}
        />
      )
    })

    expect(host.textContent).toContain('هیچ برنامه‌ای یافت نشد')
  })

  it('renders up to the visible limit and shows "مشاهده بیشتر" button when items exceed limit', () => {
    act(() => {
      root.render(
        <BankExpandableGrid
          items={sampleItems}
          desktopColumns={3}
          typeLabel="برنامه"
          renderItem={item => <div key={item.id}>{item.title}</div>}
        />
      )
    })

    // In happy-dom window width is typically 1024px (tablet/desktop -> 4 items for desktopColumns=3 without xl, or 6 on xl)
    // Here 10 items > limit, so "مشاهده بیشتر" must be visible
    expect(host.textContent).toContain('مشاهده بیشتر')

    // Find and click the toggle button
    const expandBtn = [...host.querySelectorAll('button')].find(b =>
      b.textContent.includes('مشاهده بیشتر')
    )
    expect(expandBtn).toBeDefined()

    act(() => {
      expandBtn.click()
    })

    // Now all 10 items should be rendered
    sampleItems.forEach(item => {
      expect(host.textContent).toContain(item.title)
    })
    expect(host.textContent).toContain('نمایش کمتر')

    // Click again to collapse
    const collapseBtn = [...host.querySelectorAll('button')].find(b =>
      b.textContent.includes('نمایش کمتر')
    )
    act(() => {
      collapseBtn.click()
    })
    expect(host.textContent).toContain('مشاهده بیشتر')
  })

  it('does not show "مشاهده بیشتر" button when items count is below or equal to limit', () => {
    const fewItems = sampleItems.slice(0, 2)
    act(() => {
      root.render(
        <BankExpandableGrid
          items={fewItems}
          desktopColumns={3}
          typeLabel="برنامه"
          renderItem={item => <div key={item.id}>{item.title}</div>}
        />
      )
    })

    expect(host.textContent).toContain('برنامه شماره 1')
    expect(host.textContent).toContain('برنامه شماره 2')
    expect(host.textContent).not.toContain('مشاهده بیشتر')
  })
})
