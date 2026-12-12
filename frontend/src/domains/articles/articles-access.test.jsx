// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let mockState = { S: { subscription: { tier: 'basic' } }, user: null }
const mockApi = vi.fn()

vi.mock('@store/core/useStore.js', () => ({
  useStore: selector => selector(mockState),
}))

vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ toast: vi.fn() }),
}))

vi.mock('@shared/api/api.js', () => ({
  api: (...args) => mockApi(...args),
}))

import TodayArticlesCard from '@domains/today/features/articles/TodayArticlesCard.jsx'
import ReadinessBlogCard from '@domains/health/components/ReadinessBlogCard.jsx'
import CaloriesVideoCard from '@domains/nutrition/features/calories/components/CaloriesVideoCard.jsx'
import { ArticlesView, ArticleDetailView } from '@domains/articles/index.js'

let host, root

beforeEach(() => {
  mockApi.mockReset()
  mockApi.mockResolvedValue({
    articles: [
      {
        id: 'art-1',
        category: 'article',
        title: 'سیستم خودمختار و HRV',
        summary: 'خلاصه علمی',
        readTime: 4,
      },
    ],
    article: {
      id: 'art-1',
      category: 'article',
      title: 'سیستم خودمختار و HRV',
      summary: 'خلاصه علمی',
      content: 'متن کامل مقاله',
      readTime: 4,
    },
  })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

const renderWithRouter = async ui => {
  await act(async () => {
    root.render(<MemoryRouter>{ui}</MemoryRouter>)
  })
}

describe('Articles & blogs Plus/Pro gating', () => {
  it('shows the generated covers for seeded articles and podcasts in Today and the article list', async () => {
    mockState = { S: { subscription: { tier: 'plus' } }, user: null }
    mockApi.mockResolvedValue({ articles: [
      { id: 'bio-basics-strength-training', category: 'article', title: 'Strength', readTime: 4, coverImage: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=85' },
      { id: 'art_2', category: 'podcast', title: 'Sleep podcast', duration: '10:00', coverImage: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=800&q=80' },
    ] })

    for (const view of [<TodayArticlesCard />, <ArticlesView />]) {
      await renderWithRouter(view)
      const sources = [...host.querySelectorAll('img')].map(img => img.getAttribute('src'))
      expect(sources).toContain('/img/blog-covers/bio-basics-strength-training.webp')
      expect(sources).toContain('/img/blog-covers/podcast-sleep.webp')
    }
  })

  it('hides TodayArticlesCard and skips /api/articles for basic users', async () => {
    mockState = { S: { subscription: { tier: 'basic' } }, user: null }
    await renderWithRouter(<TodayArticlesCard />)
    expect(host.innerHTML).toBe('')
    expect(mockApi).not.toHaveBeenCalled()
  })

  it('shows TodayArticlesCard for plus and premium users', async () => {
    mockState = { S: { subscription: { tier: 'plus' } }, user: null }
    await renderWithRouter(<TodayArticlesCard />)
    expect(mockApi).toHaveBeenCalledWith('/api/articles')
    expect(host.textContent).toContain('Daily Knowledge & Podcasts')
    expect(host.textContent).toContain('سیستم خودمختار و HRV')

    mockApi.mockClear()
    mockState = { S: { subscription: { tier: 'premium' } }, user: null }
    await renderWithRouter(<TodayArticlesCard />)
    expect(host.textContent).toContain('Daily Knowledge & Podcasts')
  })

  it('hides page-bottom blog cards (ReadinessBlogCard, CaloriesVideoCard) for basic users and shows for plus/pro', async () => {
    mockState = { S: { subscription: { tier: 'basic' } }, user: null }
    await renderWithRouter(<ReadinessBlogCard />)
    expect(host.innerHTML).toBe('')
    expect(mockApi).not.toHaveBeenCalled()

    await renderWithRouter(<CaloriesVideoCard />)
    expect(host.innerHTML).toBe('')

    mockState = { S: { subscription: { tier: 'plus' } }, user: null }
    await renderWithRouter(<ReadinessBlogCard />)
    expect(mockApi).toHaveBeenCalledWith('/api/articles?category=readiness')
    expect(host.textContent).toContain('سیستم خودمختار و HRV')

    await renderWithRouter(<CaloriesVideoCard />)
    expect(host.textContent).toContain('آموزش و وبلاگ تغذیه')
  })

  it('shows Plus & Pro paywall on ArticlesView and ArticleDetailView for basic users', async () => {
    mockState = { S: { subscription: { tier: 'basic' } }, user: null }
    await renderWithRouter(<ArticlesView />)
    expect(mockApi).not.toHaveBeenCalled()
    expect(host.textContent).toContain('Exclusive to Plus & Pro')

    await renderWithRouter(<ArticleDetailView />)
    expect(mockApi).not.toHaveBeenCalled()
    expect(host.textContent).toContain('Exclusive to Plus & Pro')
  })
})
