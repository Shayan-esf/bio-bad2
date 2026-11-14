// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BlogSectionHeader from './BlogSectionHeader.jsx'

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
})

const renderHeader = props =>
  act(() =>
    root.render(
      <BlogSectionHeader title="آموزش و وبلاگ تغذیه" subtitle="سنتز پروتئین عضلانی" mode="carousel" {...props} />,
    ),
  )

const segments = () => [...host.querySelectorAll('button')]

describe('BlogSectionHeader', () => {
  it('renders the title, the subtitle and both switcher labels', () => {
    renderHeader()
    expect(host.textContent).toContain('آموزش و وبلاگ تغذیه')
    expect(host.textContent).toContain('سنتز پروتئین عضلانی')
    expect(segments().map(b => b.textContent)).toEqual(['کاروسل', 'حالت وبلاگی'])
  })

  it('marks the current mode as pressed and reports the picked one', () => {
    const onModeChange = vi.fn()
    renderHeader({ onModeChange })

    const [carousel, blog] = segments()
    expect(carousel.getAttribute('aria-pressed')).toBe('true')
    expect(blog.getAttribute('aria-pressed')).toBe('false')

    act(() => blog.click())
    expect(onModeChange).toHaveBeenCalledWith('blog')
  })

  it('accepts translated labels', () => {
    renderHeader({ carouselLabel: 'Carousel', blogLabel: 'Blog mode' })
    expect(segments().map(b => b.textContent)).toEqual(['Carousel', 'Blog mode'])
  })
})
