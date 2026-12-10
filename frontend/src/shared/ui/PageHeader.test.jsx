// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PageHeader, { HeaderIconBadge, normalizeHeaderTone } from './PageHeader.jsx'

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

const renderInRouter = element =>
  act(() => {
    root.render(<MemoryRouter>{element}</MemoryRouter>)
  })

describe('PageHeader core UI', () => {
  it('normalizes semantic tone aliases to canonical tokens', () => {
    expect(normalizeHeaderTone('emerald')).toBe('mint')
    expect(normalizeHeaderTone('green')).toBe('mint')
    expect(normalizeHeaderTone('orange')).toBe('peach')
    expect(normalizeHeaderTone('red')).toBe('rose')
    expect(normalizeHeaderTone('teal')).toBe('cyan')
    expect(normalizeHeaderTone('amber')).toBe('amber')
    expect(normalizeHeaderTone('unknown-tone')).toBe('blue')
  })

  it('renders frosted squircle icon badge, title, short subtitle, and tone glow', () => {
    renderInRouter(
      <PageHeader
        title="دمای پوست"
        subtitle="آخرین محاسبه در ۱۲:۴۵"
        icon="thermometer"
        iconColor="amber"
      />,
    )

    const shell = host.querySelector('.page-header-shell')
    expect(shell).not.toBeNull()
    expect(shell.getAttribute('data-tone')).toBe('amber')

    const badge = host.querySelector('.page-header-icon-badge')
    expect(badge).not.toBeNull()
    expect(badge.getAttribute('data-tone')).toBe('amber')
    expect(badge.querySelector('svg[data-icon="thermometer"]')).not.toBeNull()

    const h1 = host.querySelector('h1.page-header-title')
    expect(h1?.textContent).toBe('دمای پوست')
    const sub = host.querySelector('.page-header-sub')
    expect(sub?.textContent).toBe('آخرین محاسبه در ۱۲:۴۵')
  })

  it('renders circular back, info, and share buttons and fires handlers', () => {
    const onBack = vi.fn()
    const onInfo = vi.fn()
    const onShare = vi.fn()

    renderInRouter(
      <PageHeader
        title="استرس"
        subtitle="آخرین محاسبه در ۱۲:۴۵"
        icon="bolt"
        iconColor="blue"
        onBack={onBack}
        onInfo={onInfo}
        onShare={onShare}
      />,
    )

    const backBtn = host.querySelector('.page-header-back-btn')
    const infoBtn = host.querySelector('.page-header-info-btn')
    const shareBtn = host.querySelector('.page-header-share-btn')

    expect(backBtn.classList.contains('page-header-btn')).toBe(true)
    expect(infoBtn.classList.contains('page-header-btn')).toBe(true)
    expect(shareBtn.classList.contains('page-header-btn')).toBe(true)

    act(() => {
      backBtn.click()
      infoBtn.click()
      shareBtn.click()
    })

    expect(onBack).toHaveBeenCalledTimes(1)
    expect(onInfo).toHaveBeenCalledTimes(1)
    expect(onShare).toHaveBeenCalledTimes(1)
  })

  it('renders standalone HeaderIconBadge with size variants', () => {
    act(() => {
      root.render(<HeaderIconBadge name="heart" tone="red" size="md" />)
    })
    const badge = host.querySelector('.page-header-icon-badge--md')
    expect(badge).not.toBeNull()
    expect(badge.getAttribute('data-tone')).toBe('rose')
    expect(badge.querySelector('svg[data-icon="heart"]')).not.toBeNull()
  })
})
