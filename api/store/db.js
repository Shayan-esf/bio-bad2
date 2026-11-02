/* db.json: the one file every account, passkey, subscription and invite lives in.
 *
 * The store is created once at boot and handed the object load() returned; save() serialises
 * that same object. Nothing here normalises or seeds it — a fresh instance's shape is the
 * server's business, this is only the file.
 */
import fs from 'node:fs'
import path from 'node:path'
import { atomicWrite as durableWrite } from '../durable.js'
import { log } from '../kernel/log.js'

// Flushed before and after the rename (durable.js): a host reset must not bring back the file
// the client was told had been replaced.
export function atomicWrite(file, content, mode) { durableWrite(file, content, mode) }

export function createDbStore({ dataDir }) {
  const file = path.join(dataDir, 'db.json')

  /* Every account, passkey and invite. Only a missing file starts empty: an unreadable one (a
     write cut short by a power loss, a damaged restore) used to boot with no users at all, and
     the first save then replaced it — every profile locked out, every training history
     orphaned, and with FIRST_USER_ADMIN the first visitor made admin. Now the damaged file is
     kept aside and the copy save() keeps of each version it writes (db.json.bak) is used; with
     neither readable the server refuses to start, saying why, rather than start as a new
     instance. */
  function load() {
    let raw
    try { raw = fs.readFileSync(file, 'utf8') }
    catch (e) { if (e.code === 'ENOENT') return { users: [], creds: [], subs: [], invites: [] }; throw e }
    const parse = text => { const v = JSON.parse(text); if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('not an object'); return v }
    try { return parse(raw) } catch (err) {
      const aside = `${file}.unreadable-${Date.now()}`
      try { fs.copyFileSync(file, aside) } catch { /* the original stays where it is anyway */ }
      log.error(`db.json cannot be read (${err.message}); kept a copy as ${path.basename(aside)}`)
      try {
        const bak = parse(fs.readFileSync(file + '.bak', 'utf8'))
        log.error('db.json: using db.json.bak, the copy of the last save')
        return bak
      } catch {
        log.error('db.json: no readable db.json.bak either. Refusing to start: restore db.json from a backup.')
        process.exit(1)
      }
    }
  }

  // 0600: db.json holds passkey credential material. It used to be covered by a blanket 0700 on
  // the whole directory; now that the directory stays traversable, the file carries its own mode.
  // Once the new version is on disk, a second copy of it goes to db.json.bak, the same durable
  // way: load() falls back to it. A copy of the version being replaced, as it used to be, lost
  // whatever the last save wrote (a profile just created) when db.json was later found unreadable.
  // A write cut short leaves the previous db.json.bak whole (temporary file and rename).
  function save(db) {
    const text = JSON.stringify(db, null, 2)
    atomicWrite(file, text, 0o600)
    try { atomicWrite(file + '.bak', text, 0o600) }
    catch (e) { log.error('db.json.bak could not be written', e.message) }
  }

  return { file, load, save }
}
