import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = {
  files: new Map(),
  keystore: new Map(),
  native: true,
}

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => h.native },
}))

vi.mock('@aparajita/capacitor-secure-storage', () => ({
  SecureStorage: {
    get: async key => h.keystore.get(key) ?? null,
    set: async (key, val) => { h.keystore.set(key, val) },
    remove: async key => { h.keystore.delete(key) },
  },
}))

vi.mock('@app/lib/mobile.js', () => ({
  MOBILE: true,
  SERVER_URL: 'https://bio.delbandcare.com:9443',
  loadRemoteFile: async () => (h.files.has('opengym-remote.json') ? JSON.parse(h.files.get('opengym-remote.json')) : null),
  saveRemoteFile: async data => { h.files.set('opengym-remote.json', JSON.stringify(data)) },
}))

vi.mock('@shared/api/api.js', () => ({
  pairRedeem: vi.fn(),
  setRemoteAuth: vi.fn(),
}))

vi.mock('@shared/api/cf-access.js', () => ({
  clearCfAccess: vi.fn(async () => {}),
}))

describe('remote.js native SecureStorage hardening', () => {
  beforeEach(async () => {
    h.files.clear()
    h.keystore.clear()
    h.native = true
    const ss = await import('@shared/lib/secure-storage.js')
    ss.resetSecureStorageCache()
  })

  it('stores bearer token in SecureStorage and never writes plaintext token to opengym-remote.json', async () => {
    const { saveRemoteLogin, loadRemote, forgetRemote } = await import('./remote.js')
    await saveRemoteLogin({ id: 'u1', name: 'Ali' }, 'SECRET-TOKEN-123')

    const persisted = JSON.parse(h.files.get('opengym-remote.json'))
    expect(persisted.token).toBeUndefined()
    expect(persisted.tokenInSecureStorage).toBe(true)
    expect(h.keystore.get('auth.remoteToken')).toBe('SECRET-TOKEN-123')

    const loaded = await loadRemote()
    expect(loaded.token).toBe('SECRET-TOKEN-123')

    await forgetRemote()
    expect(h.keystore.has('auth.remoteToken')).toBe(false)
    expect(JSON.parse(h.files.get('opengym-remote.json'))).toEqual({ mode: 'local' })
  })

  it('migrates a legacy plaintext token into SecureStorage on loadRemote()', async () => {
    h.files.set('opengym-remote.json', JSON.stringify({
      mode: 'remote',
      base: 'https://bio.delbandcare.com:9443',
      token: 'LEGACY-TOKEN-999',
      user: { id: 'u1' },
    }))
    const { loadRemote } = await import('./remote.js')
    const loaded = await loadRemote()

    expect(loaded.token).toBe('LEGACY-TOKEN-999')
    expect(h.keystore.get('auth.remoteToken')).toBe('LEGACY-TOKEN-999')
    const rewritten = JSON.parse(h.files.get('opengym-remote.json'))
    expect(rewritten.token).toBeUndefined()
    expect(rewritten.tokenInSecureStorage).toBe(true)
  })
})
