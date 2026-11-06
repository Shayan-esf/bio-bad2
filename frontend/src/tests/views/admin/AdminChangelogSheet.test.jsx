// @vitest-environment happy-dom
// Overlay wave, ChangelogEditorModal: the version editor painted its own layer with Tailwind
// `fixed inset-0 z-[10000]` and the live preview stacked another at z-[9999] on top of it, so a
// confirm or picker opened from either landed under the sheet host. The editor now comes through
// openSheet with its draft state, and the preview opens as its own unframed sheet.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AdminChangelogTab from '../../../views/admin/tabs/AdminChangelogTab.jsx'
import ChangelogEditorModal from '../../../views/admin/tabs/changelog/ChangelogEditorModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const CHANGELOGS = [
  { id: 'cl1', version: 'v2.4.0', title: 'بهبودها', summary: 'Better plans', active: true, forcePopup: true, releaseDate: '2026-10-01', badgeText: 'نسخه جدید', added: [{ title: 'Plans', desc: 'd', tag: 'جدید' }], comingSoon: [] },
]

const mocks = vi.hoisted(() => ({ sheets: [], apiCalls: [], toasts: [] }))

vi.mock('../../../store/ui/useUI.js', () => {
  const snap = () => ({
    toast: m => mocks.toasts.push(m),
    openSheet: (render, opts) => {
      const sheet = { render, opts, id: 's' + mocks.sheets.length, lock: vi.fn() }
      sheet.close = vi.fn(() => { sheet.closed = true })
      mocks.sheets.push(sheet)
      return sheet
    }
  })
  const useUI = selector => (selector ? selector(snap()) : snap())
  useUI.getState = snap
  return { useUI }
})
vi.mock('../../../shared/api/api.js', () => ({
  api: (path, opts) => {
    mocks.apiCalls.push({ path, body: opts?.body ? JSON.parse(opts.body) : null })
    if (path === '/api/admin/changelogs') return Promise.resolve({ changelogs: CHANGELOGS.map(c => ({ ...c })) })
    return Promise.resolve({ ok: true })
  }
}))
vi.mock('../../../app/sheets.jsx', () => ({ confirmSheet: vi.fn() }))

const mounted = []
async function mount(el) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  mounted.push(root)
  await act(async () => root.render(el))
  return host
}
async function openSheetHost(sheet) {
  const close = vi.fn()
  const host = await mount(sheet.render(close))
  return { host, close }
}
const inputByPlaceholder = (host, prefix) => {
  const el = [...host.querySelectorAll('input')].find(i => (i.placeholder || '').startsWith(prefix))
  expect(el, `input "${prefix}"`).toBeTruthy()
  return el
}
const tap = async (host, label) => {
  const el = [...host.querySelectorAll('button')].find(b => b.textContent.includes(label))
  expect(el, `button "${label}"`).toBeTruthy()
  await act(async () => { el.click(); await new Promise(r => setTimeout(r, 0)) })
  return el
}
const typeText = async (input, value) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  await act(async () => {
    setter.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

afterEach(() => {
  for (const root of mounted.splice(0)) act(() => root.unmount())
  document.body.innerHTML = ''
  mocks.sheets.length = 0
  mocks.apiCalls.length = 0
  mocks.toasts.length = 0
})

describe('ChangelogEditorModal overlay wave', () => {
  it('is a panel, not a full-screen layer of its own', async () => {
    const host = await mount(
      <ChangelogEditorModal
        editingId={null}
        version="v2.5.0"
        addedItems={[]}
        comingSoonItems={[]}
        onClose={vi.fn()}
        handleSave={vi.fn()}
        handleOpenLivePreview={vi.fn()}
      />
    )
    const panel = host.querySelector('.adm-modal')
    expect(panel).toBeTruthy()
    expect(panel.getAttribute('class')).not.toContain('fixed inset-0')
    expect(document.querySelector('[class*="z-[10000]"]')).toBeNull()
  })

  it('opens the create form from the toolbar as an unlockable center sheet', async () => {
    const host = await mount(<AdminChangelogTab />)
    await tap(host, 'ثبت نسخه و چنج‌لاگ جدید')
    expect(mocks.sheets.length).toBe(1)
    const sheet = mocks.sheets[0]
    expect(sheet.opts.kind).toBe('center')
    // a backdrop tap used to close the editor, so the sheet stays unlockable
    expect(sheet.opts.locked).toBeFalsy()

    const { host: formHost, close } = await openSheetHost(sheet)
    expect(formHost.querySelector('.adm-modal')).toBeTruthy()
    expect(formHost.querySelector('[class*="fixed inset-0"]'), 'no layer inside the sheet').toBeNull()
    const version = inputByPlaceholder(formHost, 'مثال: v2.5.0')
    expect(version.value).toBe('v2.5.0')

    await tap(formHost, 'انصراف')
    expect(close).toHaveBeenCalledTimes(1)
    expect(host.textContent, 'the tab no longer mounts the editor itself').not.toContain('ثبت و انتشار نسخه جدید')
  })

  it('seeds the edit sheet from the changelog it was opened with', async () => {
    const host = await mount(<AdminChangelogTab />)
    await tap(host, 'ویرایش')
    const sheet = mocks.sheets[mocks.sheets.length - 1]
    expect(sheet.render(() => null).props.seedItem.version).toBe('v2.4.0')

    const { host: formHost } = await openSheetHost(sheet)
    expect(inputByPlaceholder(formHost, 'مثال: v2.5.0').value).toBe('v2.4.0')
    expect(inputByPlaceholder(formHost, 'مثال: به‌روزرسانی بزرگ').value).toBe('بهبودها')
  })

  it('saves through the sheet and closes it', async () => {
    const host = await mount(<AdminChangelogTab />)
    await tap(host, 'ثبت نسخه و چنج‌لاگ جدید')
    const { host: formHost, close } = await openSheetHost(mocks.sheets[0])

    await typeText(inputByPlaceholder(formHost, 'مثال: v2.5.0'), 'v3.0.0')
    await typeText(inputByPlaceholder(formHost, 'مثال: به‌روزرسانی بزرگ'), 'نسخه آزمایشی')

    const form = formHost.querySelector('form')
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
      await new Promise(r => setTimeout(r, 0))
    })

    const saved = mocks.apiCalls.find(c => c.path === '/api/admin/changelog')
    expect(saved.body.version).toBe('v3.0.0')
    expect(saved.body.title).toBe('نسخه آزمایشی')
    expect(close, 'a saved version closes the editor sheet').toHaveBeenCalledTimes(1)
    expect(mocks.apiCalls.filter(c => c.path === '/api/admin/changelogs').length).toBe(2)
  })

  it('opens the live preview as its own unframed sheet', async () => {
    const host = await mount(<AdminChangelogTab />)
    await tap(host, 'ثبت نسخه و چنج‌لاگ جدید')
    const { host: formHost } = await openSheetHost(mocks.sheets[0])

    await tap(formHost, 'پیش‌نمایش مودال')
    const preview = mocks.sheets[mocks.sheets.length - 1]
    expect(preview.opts.kind).toBe('viewer')
    expect(preview.render(() => null).props.changelog.version).toBe('v2.5.0')
  })

  it('keeps the toolbar popup test on the same preview sheet', async () => {
    const host = await mount(<AdminChangelogTab />)
    await tap(host, 'تست باز شدن مودال کاربر')
    const preview = mocks.sheets[mocks.sheets.length - 1]
    expect(preview.opts.kind).toBe('viewer')
    expect(preview.render(() => null).props.changelog.id).toBe('cl1')
  })
})
