// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SupplementStacksTab from './SupplementStacksTab.jsx'
import { SUPPLEMENT_STACKS } from '@domains/nutrition/lib/supplements/supplement-catalog.js'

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

function render(props = {}) {
  const handleOpenAssignModal = vi.fn()
  const toast = vi.fn()
  act(() =>
    root.render(
      <SupplementStacksTab
        categoryFilter="all"
        filteredStacks={SUPPLEMENT_STACKS.slice(0, 1)}
        filteredSupplementCatalog={[]}
        handleOpenAssignModal={handleOpenAssignModal}
        setCategoryFilter={vi.fn()}
        toast={toast}
        {...props}
      />
    )
  )
  return { handleOpenAssignModal, toast }
}

const buttonByText = text =>
  [...host.querySelectorAll('button')].find(b => b.textContent.includes(text))

describe('SupplementStacksTab', () => {
  it('copies a stack protocol without crashing', async () => {
    const { toast } = render()

    await act(async () => buttonByText('کپی پروتکل').click())
    expect(toast).toHaveBeenCalledWith(expect.stringContaining('کپی شد'))
  })

  it('reports a blocked clipboard instead of claiming success', async () => {
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
    const { toast } = render()

    await act(async () => buttonByText('کپی پروتکل').click())
    expect(toast).toHaveBeenCalledWith(expect.stringContaining('ممکن نشد'))
    expect(toast).not.toHaveBeenCalledWith(expect.stringContaining('کپی شد'))
  })

  it('opens the assign modal for the stack', () => {
    const { handleOpenAssignModal } = render()

    act(() => buttonByText('اعمال استک به شاگرد').click())
    expect(handleOpenAssignModal).toHaveBeenCalledWith(
      'supplement',
      SUPPLEMENT_STACKS[0].name,
      SUPPLEMENT_STACKS[0]
    )
  })
})
