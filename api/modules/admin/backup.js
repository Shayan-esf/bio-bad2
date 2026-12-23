import { createHash, randomBytes } from 'node:crypto';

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

export function exportBackup(db, readState, admin, media = [], dataFiles = []) {
  // db.json is the authoritative persistent registry. Export its complete shape so new modules
  // do not silently disappear from backups when they add a section.
  return {
    meta: {
      exportedAt: new Date().toISOString(),
      exportedBy: admin.name,
      version: '2.0.0',
      instance: 'BioPad Core',
      format: 'biopad-full-backup',
    },
    db: structuredClone(db),
    userStates: Object.fromEntries(db.users.map(user => [user.id, readState(user.id)])),
    media,
    dataFiles,
  };
}

function safeMediaName(name) {
  return typeof name === 'string' && /^[a-f0-9]{64}\.(?:jpg|png|webp|gif|mp4|mov|webm)$/i.test(name);
}

export function collectBackupMedia(fs, path, DATA) {
  const root = path.join(DATA, 'uploads');
  const media = [];
  if (!fs.existsSync(root)) return media;
  for (const uid of fs.readdirSync(root)) {
    if (!validId(uid)) continue;
    const dir = path.join(root, uid);
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { continue; }
    for (const entry of entries) {
      if (!entry.isFile() || !safeMediaName(entry.name)) continue;
      const bytes = fs.readFileSync(path.join(dir, entry.name));
      media.push({ uid, name: entry.name, sha256: createHash('sha256').update(bytes).digest('hex'), data: bytes.toString('base64') });
    }
  }
  return media;
}

export function collectBackupDataFiles(fs, path, DATA, profileIds) {
  const excluded = /^(?:db\.json(?:\.bak)?|state-[A-Za-z0-9_-]+\.json|pre-(?:user-)?import-.*\.json)$/;
  const files = [];
  for (const entry of fs.readdirSync(DATA, { withFileTypes: true })) {
    if (!entry.isFile() || !safeDataFileName(entry.name) || excluded.test(entry.name)) continue;
    const profile = /^(?:health|womens)-([A-Za-z0-9_-]+)\.json$/.exec(entry.name);
    if (profile && profileIds && !profileIds.has(profile[1])) continue;
    const bytes = fs.readFileSync(path.join(DATA, entry.name));
    files.push({ name: entry.name, data: bytes.toString('base64'), sha256: createHash('sha256').update(bytes).digest('hex') });
  }
  const coachDir = path.join(DATA, 'coach');
  try {
    for (const entry of fs.readdirSync(coachDir, { withFileTypes: true })) {
      if (!entry.isFile() || !validId(entry.name.replace(/\.json$/, '')) || !entry.name.endsWith('.json')) continue;
      const name = `coach/${entry.name}`;
      const bytes = fs.readFileSync(path.join(coachDir, entry.name));
      files.push({ name, data: bytes.toString('base64'), sha256: createHash('sha256').update(bytes).digest('hex') });
    }
  } catch (error) { if (error.code !== 'ENOENT') throw error; }
  return files;
}

function safeDataFileName(name) {
  if (typeof name !== 'string') return false;
  if (/^coach\/[A-Za-z0-9_-]+\.json$/.test(name)) return true;
  if (/^pre-(?:user-)?import-.*\.json$/.test(name)) return false;
  return /^medication-intake-[A-Za-z0-9_-]+\.json$/.test(name)
    || /^(?:assistant-history|checkins|coach-auth|diet|health|membership|womens)(?:-[A-Za-z0-9_-]+)?\.json$/.test(name)
    || /^(?:coach|diet-templates|supplement-stacks|vision-rules|vision-telemetry)\.json$/.test(name);
}

export function planBackupImport(bundle, db, admin) {
  if (bundle.meta?.instance !== 'BioPad Core' || !['1.0.0', '2.0.0'].includes(bundle.meta?.version)
      || !isRecord(bundle.db) || !isRecord(bundle.userStates) || !Array.isArray(bundle.db.users)
      || !validBackupTree(bundle)) {
    return null;
  }
  const restored = {};
  if (bundle.meta.version === '2.0.0') {
    Object.assign(restored, bundle.db);
  } else {
    // Keep accepting the 1.0.0 files that the previous Admin export produced.
    Object.assign(restored, bundle.db);
  }
  for (const key of listFields) {
    if (!Object.hasOwn(restored, key)) continue;
    const value = restored[key];
    if (!Array.isArray(value) || !value.every(isRecord)) return null;
  }
  for (const key of objectFields) {
    if (!Object.hasOwn(restored, key)) continue;
    const value = restored[key];
    if (!isRecord(value) && !(value === null && key === 'subscriptions')) return null;
  }
  if (!Array.isArray(restored.users) || !restored.users.every(isRecord)) return null;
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
  const media = [];
  if (bundle.media !== undefined) {
    if (!Array.isArray(bundle.media)) return null;
    for (const item of bundle.media) {
      if (!isRecord(item) || !validId(item.uid) || !safeMediaName(item.name)
          || typeof item.data !== 'string' || item.data.length > 60 * 1024 * 1024) return null;
      const bytes = Buffer.from(item.data, 'base64');
      if (bytes.toString('base64') !== item.data
          || createHash('sha256').update(bytes).digest('hex') !== item.sha256
          || item.name.slice(0, 64).toLowerCase() !== item.sha256) return null;
      media.push({ uid: item.uid, name: item.name, bytes });
    }
  }
  const dataFiles = [];
  if (bundle.dataFiles !== undefined) {
    if (!Array.isArray(bundle.dataFiles)) return null;
    for (const item of bundle.dataFiles) {
      if (!isRecord(item) || !safeDataFileName(item.name)
          || typeof item.data !== 'string' || item.data.length > 100 * 1024 * 1024) return null;
      const bytes = Buffer.from(item.data, 'base64');
      if (bytes.toString('base64') !== item.data
          || createHash('sha256').update(bytes).digest('hex') !== item.sha256) return null;
      try { JSON.parse(bytes.toString('utf8')); } catch { return null; }
      dataFiles.push({ name: item.name, bytes });
    }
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
    media,
    dataFiles,
    summary: { users: importedUsers.size, states: states.length, sections: Object.keys(restored), media: media.length, dataFiles: dataFiles.length },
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
  const mediaApplied = [];
  const dataFilesApplied = [];
  try {
    for (const entry of writes) {
      atomicWrite(entry.file, entry.content, 0o600);
      applied.push(entry);
      invalidateStateCache(entry.uid);
    }
    for (const item of plan.media || []) {
      const dir = path.join(DATA, 'uploads', item.uid);
      fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
      const file = path.join(dir, item.name);
      let current = null;
      try { current = fs.readFileSync(file); } catch (error) { if (error.code !== 'ENOENT') throw error; }
      mediaApplied.push({ file, current });
      atomicWrite(file, item.bytes, 0o600);
    }
    for (const item of plan.dataFiles || []) {
      const file = path.join(DATA, item.name);
      fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
      let current = null;
      try { current = fs.readFileSync(file); } catch (error) { if (error.code !== 'ENOENT') throw error; }
      dataFilesApplied.push({ file, current });
      atomicWrite(file, item.bytes, 0o600);
    }
    dbStore.save(nextDb);
  } catch (error) {
    const rollbackErrors = [];
    for (const { file, current } of dataFilesApplied.reverse()) {
      try { if (current === null) fs.unlinkSync(file); else atomicWrite(file, current, 0o600); }
      catch (rollbackError) { rollbackErrors.push(rollbackError); }
    }
    for (const { file, current } of mediaApplied.reverse()) {
      try { if (current === null) fs.unlinkSync(file); else atomicWrite(file, current, 0o600); }
      catch (rollbackError) { rollbackErrors.push(rollbackError); }
    }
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
