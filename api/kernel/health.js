/* Health: the one check the container polls, and the probe that proves the data directory
   still takes writes. Moved out of server.js unchanged; the filesystem comes through the bag
   because the data directory is the thing being tested. */

import { log } from './log.js'

export function createHealthProbe({
  DATA, fs, path
}) {
  // A health check that only proves the port answers is the one that lies on the day it matters:
  // a full disk, or a bind mount that came back read-only, leaves every write path in here broken
  // — no sync, no sign-in, no audit line — while the process sits there perfectly alive and the
  // container stays "healthy". So the check writes: one empty file under DATA, removed again.
  // Cheap next to what it proves, and it is the same directory every real write goes to.
  // One probe per window, not one per request: this route is unauthenticated, so a create and an
  // unlink on every call is a disk write anyone who can reach the port may ask for as fast as they
  // like. The container polls every five minutes (api/Dockerfile), so a five-second window is free
  // to the check that matters and caps a flood at one probe per five seconds. The cost is that a
  // poll can be up to five seconds stale — a mount that went read-only a second ago still reads
  // healthy, and the poll after that does not.
  const DATA_PROBE_MS = 5000;
  let dataProbe = { at: 0, ok: false };
  function dataWritable() {
    const now = Date.now();
    if (dataProbe.at && now - dataProbe.at < DATA_PROBE_MS) return dataProbe.ok;
    const probe = path.join(DATA, '.health-' + process.pid);
    let ok;
    try {
      fs.writeFileSync(probe, '');
      ok = true;
    } catch (e) {
      log.error('health: cannot write to', DATA + ':', e.message);
      ok = false;
    } finally {
      try { fs.unlinkSync(probe); } catch { /* never got created */ }
    }
    dataProbe = { at: now, ok };
    return ok;
  }

  return {
    dataWritable
  };
}
