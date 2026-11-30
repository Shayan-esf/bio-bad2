import { randomBytes } from 'node:crypto';

const listFields = [
  'users', 'invites', 'coaches', 'gyms', 'announcements', 'articles', 'exercises',
  'systemRoutines', 'coupons', 'subscriptionCodes', 'remarketingRules',
];
const objectFields = ['subscriptions', 'systemConfig', 'aiConfig', 'authMethods'];
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const validId = id => typeof id === 'string' && /^[a-zA-Z0-9_-]+$/.test(id)
  && !['__proto__', 'constructor', 'prototype'].includes(id);
const storedCounter = value => Number.isSafeInteger(value) && value >= 0
  && value < Number.MAX_SAFE_INTEGER ? value : 0;

function validBackupTree(value, depth = 0) {
  if (depth > 100) return false;
  if (Array.isArray(value)) return value.every(item => validBackupTree(item, depth + 1));
  if (!isRecord(value)) return true;
  return Object.keys(value).every(key => (
    key !== '__proto__' && validBackupTree(value[key], depth + 1)
  ));
}

export function exportBackup(db, readState, admin) {
  const keys = [...listFields, ...objectFields];
  return {
    meta: {
      exportedAt: new Date().toISOString(),
      exportedBy: admin.name,
      version: '1.0.0',
      instance: 'BioPad Core',
    },
    db: Object.fromEntries(keys.map(key => [
      key, ['exercises', 'systemRoutines', 'coupons'].includes(key) ? db[key] || [] : db[key],
    ])),
    userStates: Object.fromEntries(db.users.map(user => [user.id, readState(user.id)])),
  };
}

export function planBackupImport(bundle, db, admin) {
  if (bundle.meta?.instance !== 'BioPad Core' || bundle.meta?.version !== '1.0.0'
      || !isRecord(bundle.db) || !isRecord(bundle.userStates) || !Array.isArray(bundle.db.users)
      || !validBackupTree(bundle)) {
    return null;
  }
  const restored = {};
  for (const key of listFields) {
    if (!Object.hasOwn(bundle.db, key)) continue;
    const value = bundle.db[key];
    if (!Array.isArray(value) || !value.every(isRecord)) return null;
    restored[key] = value;
  }
  for (const key of objectFields) {
    if (!Object.hasOwn(bundle.db, key)) continue;
    const value = bundle.db[key];
    if (!isRecord(value) && !(value === null && key === 'subscriptions')) return null;
    restored[key] = value;
  }
  const importedUsers = new Map();
  for (const user of restored.users) {
    if (!validId(user.id) || typeof user.name !== 'string' || importedUsers.has(user.id)) return null;
    importedUsers.set(user.id, user);
  }
  const states = [];
  for (const [uid, state] of Object.entries(bundle.userStates)) {
    if (!importedUsers.has(uid)) return null;
    if (state === null) continue;
    if (!isRecord(state) || !['workouts', 'routines'].every(key => (
      state[key] == null || Array.isArray(state[key]) && state[key].every(isRecord)
    ))) return null;
    states.push([uid, state]);
  }
  const users = new Map(db.users.map(user => [user.id, user]));
  for (const [uid, user] of importedUsers) {
    // Keep the account authorizing the restore signed in and able to administer the instance.
    if (uid === admin.id && users.has(uid)) continue;
    const sv = Math.max(storedCounter(users.get(uid)?.sv), storedCounter(user.sv)) + 1;
    users.set(uid, { ...user, sv });
  }
  restored.users = [...users.values()];
  return {
    restored,
    states,
    summary: { users: importedUsers.size, states: states.length, sections: Object.keys(restored) },
  };
}

export function applyBackupImport(plan, { db, fs, path, DATA, dbStore, atomicWrite, stateFile, invalidateStateCache }) {
  const originalFiles = Object.create(null);
  const writes = plan.states.map(([uid, state]) => {
    const file = stateFile(uid);
    let current = null;
    try { current = fs.readFileSync(file, 'utf8'); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
    originalFiles[path.basename(file)] = current;
    let currentRev;
    try { currentRev = JSON.parse(current)?._rev; } catch { /* The original bytes are in the checkpoint. */ }
    const rev = Math.max(storedCounter(currentRev), storedCounter(state._rev));
    const content = JSON.stringify({
      ...state, _rev: rev + 1, _ts: Date.now(), _wid: randomBytes(8).toString('hex'), _wids: [],
    });
    return { uid, file, current, content };
  });
  const nextDb = { ...db, ...plan.restored };
  JSON.stringify(nextDb); // Check serializability before changing any live files.
  const checkpoint = path.join(DATA, `pre-import-${Date.now()}-${randomBytes(6).toString('hex')}.json`);
  atomicWrite(checkpoint, JSON.stringify({ db, stateFiles: originalFiles }), 0o600);
  const applied = [];
  try {
    for (const entry of writes) {
      atomicWrite(entry.file, entry.content, 0o600);
      applied.push(entry);
      invalidateStateCache(entry.uid);
    }
    dbStore.save(nextDb);
  } catch (error) {
    const rollbackErrors = [];
    for (const { uid, file, current } of applied.reverse()) {
      try {
        if (current === null) fs.unlinkSync(file);
        else atomicWrite(file, current, 0o600);
      } catch (rollbackError) {
        rollbackErrors.push(rollbackError);
      } finally {
        invalidateStateCache(uid);
      }
    }
    if (rollbackErrors.length) throw new AggregateError([error, ...rollbackErrors], 'Backup rollback failed; checkpoint retained');
    throw error;
  }
  Object.assign(db, plan.restored);
}
