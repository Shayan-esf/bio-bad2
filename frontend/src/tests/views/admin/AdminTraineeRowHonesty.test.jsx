// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import AdminTraineeRow from '../../../views/admin/tabs/trainees/AdminTraineeRow.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const DASH = String.fromCharCode(0x2013)
const PERCENT = String.fromCharCode(0x066a)

// The 60px track holds the coloured fill bar as its only child.
const fillBar = host => {
  const track = Array.from(host.querySelectorAll('div')).find(d =>
    (d.getAttribute('style') || '').includes('width: 60px')
  )
  expect(track).toBeDefined()
  return track.firstElementChild
}

const renderRow = async (root, trainee) => {
  await act(async () => {
    root.render(
      <table>
        <tbody>
          <AdminTraineeRow
            trainee={trainee}
            onEdit={vi.fn()}
            onCompare={vi.fn()}
            onOpenDossier={vi.fn()}
            onExtend={vi.fn()}
          />
        </tbody>
      </table>
    )
  })
}

describe('AdminTraineeRow compliance honesty', () => {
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

  it('leaves the compliance cell blank instead of claiming the old 85%', async () => {
    await renderRow(root, { id: 't1', name: 'Ali' })

    expect(host.textContent).not.toContain(toPersianDigits(85) + PERCENT)
    expect(host.textContent).toContain(DASH + PERCENT)
    const bar = fillBar(host)
    const style = bar.getAttribute('style') || ''
    expect(style).toContain('width: 0%')
    expect(style).toContain('var(--surface-3)')
  })

  it('keeps the recorded compliance bar and percentage', async () => {
    await renderRow(root, { id: 't2', name: 'Ali', complianceRate: 92 })

    expect(host.textContent).toContain(toPersianDigits(92) + PERCENT)
    expect(host.textContent).not.toContain(DASH + PERCENT)
    const style = fillBar(host).getAttribute('style') || ''
    expect(style).toContain('width: 92%')
    expect(style).toContain('#10b981')
  })

  it('keeps the amber warning tone for a recorded low rate', async () => {
    await renderRow(root, { id: 't3', name: 'Ali', complianceRate: 61 })

    const style = fillBar(host).getAttribute('style') || ''
    expect(style).toContain('width: 61%')
    expect(style).toContain('#f59e0b')
  })
})
