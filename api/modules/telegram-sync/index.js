/* The Telegram mirror, assembled in one call.
 *
 * server.js is a bootstrap with a hard line budget (test/architecture.test.js) and sits exactly at it,
 * so this module is wired there with one import, one name in `routeFactories`, and one key in the
 * bag — `telegramSync`, the delegate modules/sync, modules/membership and modules/gym call.
 *
 * A delegate rather than the pusher itself because of the order the bootstrap runs in: the bag is
 * built before any factory is called, and the bag is what carries the object to those modules. The
 * delegate exists from import time; the pusher it forwards to exists as soon as this factory runs,
 * which is during the boot-time route merge, long before any request.
 *
 * Config arrives in the bag as `config.TELEGRAM_SYNC`, which kernel/config.js read. Nothing here
 * touches the environment — that file is the one window onto it.
 */

import { createSnapshotPusher, createSnapshotBuilder, createGymFanout, traineesOf, resolveCoach } from './push.js'
import { telegramSyncRoutes as routes } from './routes.js'

// Filled by the factory below, during the server's route merge.
let live = null

/** The bag entry. A missing `live` means the mirror is off, which it is until boot finishes. */
export const telegramSync = {
  push: (uid, options) => live?.push(uid, options),
  pushGym: (gymId, options) => live?.pushGym(gymId, options),
  /** What the health route reports. Empty before boot, which is honest rather than wrong. */
  stats: () => live?.stats() || {}
}

/**
 * The route factory. server.js names it in `routeFactories`, so it is handed the dependency bag
 * exactly like every other factory — and this is where the mirror is really built.
 */
export function telegramSyncRoutes({ db, readStateStrict, readMembership, json, readBody, config }) {
  const sync = config?.TELEGRAM_SYNC || {}
  const push = createSnapshotPusher({
    url: sync.url || '',
    secret: sync.secret || '',
    debounceMs: sync.debounceMs,
    minGapMs: sync.minGapMs,
    snapshotFor: createSnapshotBuilder({ db, readState: readStateStrict, readMembership })
  })
  const pushGym = createGymFanout({ db, readMembership, push })
  live = { push, pushGym, stats: push.stats }
  return routes({
    db, json, readBody,
    telegramSyncSecret: sync.secret || '',
    pushTelegramSnapshot: push,
    pushStats: push.stats
  })
}