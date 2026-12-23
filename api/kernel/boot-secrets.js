/* The instance's signing secret: created on the first boot, then read back for the session
   cookie. The files that hold a secret are locked down alongside it. */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { atomicWrite } from '../durable.js';

/* The secrets are locked down file by file rather than by sealing the whole directory.
 *
 * A blanket `chmod 0700` on DATA looks stronger and is worse: ./data is a host bind mount and
 * this container runs as root, so it lands on the host as root-owned 0700 and anything else
 * the owner runs against their own data directory — a backup script, the MCP server in #19,
 * their own `jq` — gets EACCES on files that are theirs. Locking the four files that actually
 * hold secrets keeps the Coach runtime out of them without taking the directory hostage.
 *
 * Best-effort throughout: a bind-mounted host filesystem may refuse chmod, and that is not a
 * reason to refuse to boot. The privilege drop in adapters/spawn.js is the control that does
 * fail closed. */
export function loadSecret(DATA) {
  const lock = f => { try { fs.chmodSync(path.join(DATA, f), 0o600); } catch { /* not present yet, or host says no */ } };
  ['secret', 'db.json', 'coach.json'].forEach(lock);

  const secretFile = path.join(DATA, 'secret');
  /* Durable, and not only because a half-written secret is unreadable: the next boot would
     quietly generate a different one and sign every session cookie with it, logging everyone
     out with no error anywhere. */
  if (!fs.existsSync(secretFile)) atomicWrite(secretFile, crypto.randomBytes(32).toString('hex'), 0o600);
  return fs.readFileSync(secretFile, 'utf8').trim();
}

/** Read the existing instance signing secret without creating or modifying it. */
export function readSecret(DATA) {
  return fs.readFileSync(path.join(DATA, 'secret'), 'utf8').trim();
}
