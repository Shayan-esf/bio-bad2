// Session, pairing, sign-out and demo-reset actions extracted from useStore.js.
import { api, setRemoteAuth } from '@shared/api/api.js'
import { MOBILE, SERVER_URL, saveRemoteFile } from '@app/lib/mobile.js'
import { disconnectAndroidPush } from '@app/lib/android-push.js'
import { chooseLocal, forgetRemote, connect, normalizeServerUrl, saveRemoteLogin } from '@domains/sync/lib/remote.js'
import { mediaStore } from '@domains/media/lib/media-store.js'
import { clone, DEF, logoutOwed } from './state.js'

export function createSessionActions({
  set, get,
  getKeeping, clearKeeping, setPairedBase,
  settle, owedResult, stopTimers, stashOwed, stashActive,
  clearLocalSession, setSync, nativePersist, markOwed, persist,
}) {
  async function waitForKeeping() {
    const k = getKeeping()
    if (k) {
      await k
      clearKeeping()
    }
  }

  return {
    /* Signing out wipes this device's copy — never while it holds changes the server has not
       seen. After one more push, if anything is still owed, nothing is wiped and the result
       says so: { owed: true, count }. `force` keeps the owed copy aside on this device first. */
    async signOut({ force = false } = {}) {
      await settle()
      const left = get().unsyncedChanges()
      if (left.owed && !force) return owedResult(left)
      await stopTimers()
      if (left.owed && !(await stashOwed())) return owedResult(left, { stashed: false })
      if (!left.owed && !(await stashActive())) return { owed: true, count: 0, stashed: false }
      if (MOBILE) await disconnectAndroidPush(get().user?.id)
      try { await api('/api/logout', { method: 'POST', body: '{}' }) } catch { if (!MOBILE) logoutOwed(true) }
      await clearLocalSession()
      return left.owed ? owedResult(left, { stashed: true }) : { owed: false }
    },

    // Mobile-only ("connect to my server" onboarding).
    async chooseLocalMode() {
      await chooseLocal()
      set({ needsMobileOnboarding: false })
    },

    // Redeems the pairing code shown in the browser and switches this device over to that account.
    async connectToServer(url, code, ask) {
      const user = await connect(url, code)
      get().setUser(user, { adopt: true })
      await waitForKeeping()
      const base = normalizeServerUrl(url)
      setPairedBase(base)
      setSync({ server: base })
      await get().refreshConfig()
      await get().adoptProfile(ask)
      await nativePersist(true)
      set({ needsMobileOnboarding: false })
    },

    // Direct password sign-in for the fixed-server APK.
    async signInToFixedServer(user, token, ask) {
      if (!SERVER_URL) throw new Error('This build has no fixed BioPad server')
      await saveRemoteLogin(user, token)
      get().setUser(user, { adopt: true })
      await waitForKeeping()
      setPairedBase(SERVER_URL)
      setSync({ server: SERVER_URL })
      await get().refreshConfig()
      await get().adoptProfile(ask)
      await nativePersist(true)
      set({ needsMobileOnboarding: false })
    },

    async requireFixedServerLogin() {
      if (!SERVER_URL) return
      await saveRemoteFile({ mode: 'local' })
      setRemoteAuth(SERVER_URL, null)
      markOwed(true)
      get().setUser(null)
    },

    // Leaves remote mode and drops back to local-only, the way signOut does.
    async disconnectServer(opts) {
      const r = await get().signOut(opts)
      if (r.owed && !r.stashed) return r
      await forgetRemote()
      setPairedBase(null)
      setSync({ server: null })
      get().setGuest(true)
      set({ ready: true })
      return r
    },

    // "Sign out everywhere": server bumps session version, killing sessions on all devices.
    async signOutAll({ force = false } = {}) {
      await settle()
      const left = get().unsyncedChanges()
      if (left.owed && !force) return owedResult(left)
      await stopTimers()
      await api('/api/logout/all', { method: 'POST', body: '{}' })
      if (MOBILE) await disconnectAndroidPush(get().user?.id)
      if (left.owed && !(await stashOwed())) return owedResult(left, { stashed: false })
      if (!left.owed && !(await stashActive())) return { owed: true, count: 0, stashed: false }
      await clearLocalSession()
      return left.owed ? owedResult(left, { stashed: true }) : { owed: false }
    },

    // Demo build only: drop the seeded example profile back in.
    async resetDemo() {
      const { buildDemoState } = await import('@app/lib/demoSeed.js')
      markOwed(false)
      persist(Object.assign(clone(DEF), buildDemoState()), false)
      await mediaStore.clearAll().catch(() => {})
    },
  }
}
