// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Settings from '../../../views/settings/Settings.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => {
  const state = {
    S: {
      lang: 'fa',
      unit: 'kg',
      workouts: []
    },
    toast: vi.fn(),
    importSportsWatchFile: vi.fn(),
    importFromApp: vi.fn()
  }
  state.snapshot = () => ({
    S: state.S,
    user: null,
    update: vi.fn(),
    replaceState: vi.fn(),
    setUser: vi.fn(),
    pullState: vi.fn(),
    pushState: vi.fn(),
    signOut: vi.fn(),
    resetDemo: vi.fn(),
    disconnectServer: vi.fn(),
  })
  return state
})

vi.mock('../../../store/core/useStore.js', () => {
  const useStore = selector => selector ? selector(mocks.snapshot()) : mocks.snapshot()
  useStore.getState = mocks.snapshot
  return { useStore, DEF: { reminder: { time: '17:30' } }, hasData: () => false }
})

vi.mock('../../../store/ui/useUI.js', () => {
  const snap = () => ({ toast: mocks.toast, openSheet: vi.fn() })
  const useUI = selector => selector ? selector(snap()) : snap()
  useUI.getState = snap
  return { useUI }
})

vi.mock('react-router-dom', () => ({ useNavigate: () => () => {} }))
vi.mock('../../../shared/api/api.js', () => ({ api: vi.fn(), webauthnOK: () => false, passkeyLogin: vi.fn(), passkeyRegister: vi.fn(), IS_ANDROID: false }))
vi.mock('../../../app/lib/push.js', () => ({ pushSupported: () => false, enablePush: vi.fn(), disablePush: vi.fn(), sendTestPush: vi.fn() }))
vi.mock('../../../app/lib/wakelock.js', () => ({ wakeLockSupported: () => false }))
vi.mock('../../../domains/health/platform/health-provider.js', () => ({
  HEALTH_PROVIDERS: { HEALTH_CONNECT: 'health-connect', HEALTHKIT: 'healthkit', NONE: 'none' },
  getProviderType: vi.fn().mockResolvedValue('none'),
  getProviderStatus: vi.fn().mockResolvedValue({ provider: 'none', status: 'unsupported', granted: false })
}))

vi.mock('../../../app/sheets.jsx', () => ({
  starterPlanSheet: vi.fn(),
  confirmSheet: vi.fn(),
  importFromApp: mocks.importFromApp,
  importSportsWatchFile: mocks.importSportsWatchFile,
  importFromHevy: vi.fn(),
  equipmentProfileSheet: vi.fn(),
  plateInventorySheet: vi.fn(),
  dumbbellInventorySheet: vi.fn(),
  menuSheet: vi.fn(),
  goalSheet: vi.fn()
}))

describe('Settings - Sports Watch Import Integration', () => {
  let container
  let root

  beforeEach(() => {
    vi.clearAllMocks()
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => { root.unmount() })
    container.remove()
  })

  it('renders sports watch import row and subtitle under Bring data in', async () => {
    await act(async () => {
      root.render(<Settings initialPage="manage" />)
    })

    const text = container.textContent
    expect(text).toContain('فایل‌های تخصصی ساعت ورزشی (FIT / GPX / TCX)')
    expect(text).toContain('Garmin')
    expect(text).toContain('Polar')
    expect(text).toContain('Coros')
    expect(text).toContain('Suunto')
  })

  it('triggers sports watch import when file input changes', async () => {
    await act(async () => {
      root.render(<Settings initialPage="manage" />)
    })

    const fitInput = container.querySelector('input[accept*=".fit"]')
    expect(fitInput).not.toBeNull()

    const mockFile = new File(['fake-fit-binary'], 'garmin_run.fit', { type: 'application/octet-stream' })
    await act(async () => {
      Object.defineProperty(fitInput, 'files', { value: [mockFile] })
      fitInput.dispatchEvent(new Event('change', { bubbles: true }))
    })

    expect(mocks.importSportsWatchFile).toHaveBeenCalledWith(mockFile)
  })
})
