/* Per-tick O(1) lookup index & bounded send-slot gate for push dispatch (P01).
   Eliminates O(J*(U+S)) linear scans across db.users and db.subs during reminder spikes. */

export function buildPushLookupIndex(db) {
  const usersById = new Map();
  const subsByUserId = new Map();
  for (const user of (db.users || [])) {
    if (user?.id) usersById.set(user.id, user);
  }
  for (const sub of (db.subs || [])) {
    if (!sub?.userId) continue;
    let list = subsByUserId.get(sub.userId);
    if (!list) {
      list = [];
      subsByUserId.set(sub.userId, list);
    }
    list.push(sub);
  }
  return { usersById, subsByUserId };
}

export function createSendSlotPool({ maxSlots = 16, maxWaiters = 1000 } = {}) {
  const slots = Math.max(1, maxSlots);
  const waiterCap = Math.max(0, maxWaiters);
  let inUse = 0;
  const waiters = [];

  function acquire() {
    if (inUse < slots) {
      inUse++;
      return Promise.resolve(true);
    }
    if (waiters.length >= waiterCap) {
      return Promise.resolve(false);
    }
    return new Promise(resolve => waiters.push(() => resolve(true)));
  }

  function release() {
    const next = waiters.shift();
    if (next) next();
    else inUse = Math.max(0, inUse - 1);
  }

  function stats() {
    return { inUse, waiting: waiters.length, maxSlots: slots, maxWaiters: waiterCap };
  }

  return { acquire, release, stats };
}
