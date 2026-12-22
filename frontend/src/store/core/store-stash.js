// Stash persistence (localStorage + mobile file mirror) extracted from useStore.js.
import { t } from '@shared/lib/i18n/i18n.js'
import { MOBILE, readJsonFile, writeJsonFile } from '@app/lib/mobile.js'
import { clone, hasData, STASH_KEY, STASH_FILE } from './state.js'

export const stashKey = (server, uid) => (server || '') + '|' + uid

export function createStashHelpers({ set, get, serverBase }) {
  const readStashes = async () => {
    let all = {}
    try { all = JSON.parse(localStorage.getItem(STASH_KEY)) || {} } catch { /* none */ }
    if (MOBILE) {
      const f = await readJsonFile(STASH_FILE)
      if (f && typeof f === 'object') all = { ...all, ...f }
    }
    return all
  }

  const writeStashes = async all => {
    const empty = !Object.keys(all).length
    let ok = false
    try {
      if (empty) localStorage.removeItem(STASH_KEY)
      else localStorage.setItem(STASH_KEY, JSON.stringify(all))
      ok = true
    } catch { /* full */ }
    if (MOBILE) {
      await writeJsonFile(STASH_FILE, all)
      const back = await readJsonFile(STASH_FILE)
      ok = ok || (!!back && Object.keys(back).length === Object.keys(all).length)
    }
    set({ keptRev: get().keptRev + 1 })
    return ok || empty
  }

  const keepAside = async (S, name, keepUid) => {
    if (!hasData(S)) return
    const state = clone(S)
    const all = await readStashes()
    const uid = keepUid || 'device-' + Date.now().toString(36)
    all[stashKey(serverBase(), uid)] = { server: serverBase() || null, uid, name, at: Date.now(), state }
    await writeStashes(all)
    set({ keptRev: get().keptRev + 1 })
  }

  const keepDeviceCopy = () => keepAside(get().S, t('This device, before signing in'))

  return { readStashes, writeStashes, keepAside, keepDeviceCopy }
}
