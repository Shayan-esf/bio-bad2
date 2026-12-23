// App startup/boot action extracted from useStore.js.
import { api, setRemoteAuth } from '@shared/api/api.js'
import { localTZ } from '@shared/lib/i18n/format.js'
import { DEMO, DEMO_SEEDED } from '@app/lib/demo.js'
import { guestAllowed } from '@app/lib/guest.js'
import { MOBILE, SERVER_URL, nativeLoad, saveRemoteFile, syncReminder } from '@app/lib/mobile.js'
import { linkTokenFromSearch, stripLinkFromUrl } from '@shared/api/device-link.js'
import { loadRemote, renewToken } from '@domains/sync/lib/remote.js'
import { loadCfAccess } from '@shared/api/cf-access.js'
import { loadCoachDevice, coachDeviceSettings } from '@domains/coaching/lib/coach/coach-device.js'
import { sanitizeAccent } from '@app/lib/accent.js'
import { clone, DEF, hasData, logoutOwed } from './state.js'

export function createBootAction({
  set, get,
  setPairedBase, getAdoptHold,
  setSync, restoreFromMirror, finishBoot, applyStash,
  failed, markOwed, owes, adoptOwed, persist, nativePersist,
}) {
  return {
    // Boot: ask the server who we are, then pull.
    async boot() {
      // Mobile restores its durable file mirror first. A pinned BioPad build then shows the
      // ordinary server login; a saved bearer session follows the same pull/sync flow as web.
      if (MOBILE) {
        const remote = await loadRemote()
        // Before the first request: a server behind Cloudflare Access answers nothing without it.
        await loadCfAccess({ pairedBase: remote?.mode === 'remote' ? remote.base : SERVER_URL })
        set({ coachLocal: coachDeviceSettings(await loadCoachDevice()) })
        if (remote?.mode === 'remote') {
          setRemoteAuth(remote.base, remote.token)
          const base = remote.base || null
          setPairedBase(base)
          setSync({ server: base })
          await restoreFromMirror(remote)
          try {
            const me = await api('/api/me')   // also catches a token revoked elsewhere (sign out everywhere)
            if (!me.user?.id) throw Object.assign(new Error('no user'), { status: 200, code: 'bad-response' })
            // A token past half its life comes back renewed: kept, it never runs out on a phone
            // that is used at all.
            if (typeof me.token === 'string' && me.token) await renewToken(remote, me.token)
            get().setUser(me.user)
            // The paired server's /api/config, the same one the web boot reads: without it the
            // phone never learned whether the server offers the Coach and told everyone "your
            // server has no Coach enabled" — with the admin looking at a green test.
            await get().loadConfig()
            // Closed with the pairing's question still open: asked again, and nothing is pulled
            // or pushed until it is answered — this copy may still be the one from before pairing.
            if (adoptOwed()) {
              syncReminder(get().S)
              finishBoot()
              // The adoption applies what the pull would have (its stash included); the reminder
              // then follows the copy it settled on.
              get().resumeAdoption().then(() => syncReminder(get().S))
              return
            }
            await get().pullState()
            if (!get().sync.lastError) await applyStash()   // only once the server really answered
          } catch (e) {
            if (e?.status === 403 && (e?.data?.code === 'account_disabled' || e?.data?.banned)) {
              get().setBanInfo({
                isBanned: true,
                reason: e.data.reason || '',
                banDate: e.data.banDate,
                bannedBy: e.data.bannedBy,
                userName: e.data.user?.name || get().user?.name || 'کاربر'
              })
            }
            if (SERVER_URL && e?.status === 401) {
              // Expired/revoked bearer: keep the local copy, clear only the session, and return to
              // the ordinary BioPad login screen. The next password sign-in adopts this copy.
              await saveRemoteFile({ mode: 'local' })
              setRemoteAuth(SERVER_URL, null)
              markOwed(true)
              get().setUser(null)
            } else {
              get().setUser(remote.user || get().user)
              failed(e, { pending: owes() })
            }
          }
          syncReminder(get().S)
          finishBoot()
          return
        }
        const saved = await nativeLoad()
        const S = get().S
        if (saved && (!hasData(S) || (saved._ts || 0) >= (S._ts || 0))) {
          persist(sanitizeAccent(Object.assign(clone(DEF), saved)), false, false)
        } else if (hasData(S)) {
          nativePersist(true)   // first run after an update from a file-less version: seed the mirror
        }
        if (get().user) {
          if (SERVER_URL) {
            markOwed(true)
            get().setUser(null)
          } else {
            markOwed(true)
            failed({ status: 0, code: 'not-paired' }, { pending: true })
          }
        } else if (!SERVER_URL) get().setGuest(true)
        if (SERVER_URL) get().setGuest(false)
        syncReminder(get().S)
        if (SERVER_URL) await get().loadConfig()
        finishBoot({ needsMobileOnboarding: !SERVER_URL && !remote && !hasData(get().S) })
        return
      }
      // Demo build (GitHub Pages): no backend at all — seed once, stay in guest mode.
      if (DEMO) {
        if (!localStorage.getItem(DEMO_SEEDED)) {
          localStorage.setItem(DEMO_SEEDED, '1')
          await get().resetDemo()
        }
        get().setGuest(true)
        finishBoot()
        return
      }
      // Opened from a device-link QR code (#95): the code comes off the address at once — a reload,
      // a bookmark or a shared screenshot of the address bar must not carry it around — and waits
      // here for the sheet that redeems it (App.jsx, components/auth/Passkeys.jsx).
      const linkCode = linkTokenFromSearch(window.location.search)
      if (linkCode) { stripLinkFromUrl(); set({ linkCode }) }
      // Guests never authenticate, so an instance that turned guest mode off has no request to
      // refuse — the only way the switch reaches someone already inside is here, on their next
      // boot. Ending the session needs a positive `allow_guest: false`.
      const cfg = await get().loadConfig()
      if (!guestAllowed(cfg)) get().setGuest(false)
      // A sign-out that could not reach the server: finish it first. Still unanswered, the
      // browser stays signed out rather than adopt the session it left behind.
      if (logoutOwed()) {
        try { await api('/api/logout', { method: 'POST', body: '{}' }); logoutOwed(false) } catch { /* owed until it is answered */ }
        if (logoutOwed()) { finishBoot(); return }
      }
      try {
        const me = await api('/api/me')
        if (!me.user?.id) throw Object.assign(new Error('no user'), { status: 200, code: 'bad-response' })
        if (me.isGhost) {
          get().setGhostMode({ isGhost: true, ghostAdmin: me.ghostAdmin, ghostReason: me.ghostReason })
        } else {
          get().setGhostMode(null)
        }
        get().clearBanInfo()
        get().setUser(me.user)
        // Re-stamp the reminder's timezone on every load — keeps it correct if you're travelling,
        // without needing to revisit Settings.
        const restampTz = () => {
          const tz = localTZ()
          if (get().S.reminder?.on && get().S.reminder.tz !== tz) {
            get().update(s => { s.reminder = { ...s.reminder, tz } })
          }
        }
        // Closed with the sign-in's question still open: asked again once the app is up (see the
        // phone's boot above); the adoption applies the stash, the timezone follows its copy.
        if (adoptOwed()) {
          finishBoot()
          get().resumeAdoption().then(() => { if (!getAdoptHold()) restampTz() })
          return
        }
        await get().pullState()
        if (!get().sync.lastError) await applyStash()   // only once the server really answered
        restampTz()
      } catch (e) {
        if (e?.status === 403 && (e?.data?.code === 'account_disabled' || e?.data?.banned)) {
          get().setBanInfo({
            isBanned: true,
            reason: e.data.reason || '',
            banDate: e.data.banDate,
            bannedBy: e.data.bannedBy,
            userName: e.data.user?.name || get().user?.name || 'کاربر'
          })
        } else if (e.status === 401) {
          const kept = !!get().user || (!get().isGuest() && !!localStorage.getItem('gym_owner') && owes())
          get().setUser(null)
          if (kept) failed(e, { pending: owes() })
        }
        // Started without a network (a home-screen app reopened in the gym's basement), or
        // behind a proxy answering for the server: keep the signed-in copy and say so from the
        // first screen, not only after the first failed push.
        else if (get().user) failed(e, { pending: owes() })
      }
      finishBoot()
    }
  }
}
