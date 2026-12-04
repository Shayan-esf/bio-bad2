import { createHash, randomBytes } from 'node:crypto';

const DOC_SLOTS = ['assistant-history', 'checkins', 'diet', 'health', 'membership', 'womens', 'coach', 'medication-intake'];
const OMIT_COLLECTIONS = new Set(['users', 'creds', 'subs', 'invites', 'subscriptionCodes']);
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const validId = id => typeof id === 'string' && /^[A-Za-z0-9_-]+$/.test(id)
  && !['__proto__', 'constructor', 'prototype'].includes(id);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

function safeTree(value, depth = 0) {
  if (depth > 100) return false;
  if (Array.isArray(value)) return value.every(item => safeTree(item, depth + 1));
  if (!isRecord(value)) return true;
  return Object.keys(value).every(key => key !== '__proto__' && safeTree(value[key], depth + 1));
}

function documentsFor(fs, path, DATA, uid) {
  const docs = [];
  for (const slot of DOC_SLOTS.filter(name => name !== 'coach')) {
    const file = path.join(DATA, `${slot}-${uid}.json`);
    try {
      const bytes = fs.readFileSync(file);
      docs.push({ slot, data: bytes.toString('base64'), sha256: hash(bytes) });
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  try {
    const bytes = fs.readFileSync(path.join(DATA, 'coach', `${uid}.json`));
    docs.push({ slot: 'coach', data: bytes.toString('base64'), sha256: hash(bytes) });
  } catch (error) { if (error.code !== 'ENOENT') throw error; }
  return docs;
}

function mediaFor(fs, path, DATA, uid) {
  const dir = path.join(DATA, 'uploads', uid);
  const out = [];
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); }
  catch (error) { if (error.code === 'ENOENT') return out; throw error; }
  for (const entry of entries) {
    if (!entry.isFile() || !/^[a-f0-9]{64}\.(?:jpg|png|webp|gif|mp4|mov|webm)$/i.test(entry.name)) continue;
    const bytes = fs.readFileSync(path.join(dir, entry.name));
    out.push({ name: entry.name, data: bytes.toString('base64'), sha256: hash(bytes) });
  }
  return out;
}

function userCollections(db, uid) {
  return Object.fromEntries(Object.entries(db).flatMap(([key, value]) => {
    if (OMIT_COLLECTIONS.has(key) || !Array.isArray(value)) return [];
    const owned = value.filter(row => isRecord(row) && row.userId === uid);
    return owned.length ? [[key, owned]] : [];
  }));
}

export function exportUserBackup({ db, readState, fs, path, DATA }, uid) {
  const user = db.users.find(row => row.id === uid);
  if (!user) return null;
  return {
    meta: { instance: 'BioPad Core', format: 'biopad-user-data', version: '1.0.0', exportedAt: new Date().toISOString() },
    sourceUser: { id: user.id, name: user.name },
    state: readState(uid) || null,
    collections: userCollections(db, uid),
    documents: documentsFor(fs, path, DATA, uid),
    media: mediaFor(fs, path, DATA, uid),
  };
}

function decodeDocument(item, sourceId, targetId) {
  if (!isRecord(item) || !DOC_SLOTS.includes(item.slot) || typeof item.data !== 'string'
      || item.data.length > 100 * 1024 * 1024) return null;
  const bytes = Buffer.from(item.data, 'base64');
  if (bytes.toString('base64') !== item.data || hash(bytes) !== item.sha256) return null;
  let document;
  try { document = JSON.parse(bytes.toString('utf8')); } catch { return null; }
  return { slot: item.slot, bytes: Buffer.from(JSON.stringify(remapOwner(document, sourceId, targetId))) };
}

function decodeMedia(item) {
  if (!isRecord(item) || typeof item.name !== 'string'
      || !/^[a-f0-9]{64}\.(?:jpg|png|webp|gif|mp4|mov|webm)$/i.test(item.name)
      || typeof item.data !== 'string' || item.data.length > 60 * 1024 * 1024) return null;
  const bytes = Buffer.from(item.data, 'base64');
  if (bytes.toString('base64') !== item.data || hash(bytes) !== item.sha256
      || item.name.slice(0, 64).toLowerCase() !== item.sha256) return null;
  return { name: item.name, bytes };
}

function remapOwner(value, from, to) {
  if (Array.isArray(value)) return value.map(item => remapOwner(item, from, to));
  if (!isRecord(value)) return value;
  const result = {};
  for (const [key, item] of Object.entries(value)) {
    result[key] = (key === 'uid' || key === 'userId') && item === from
      ? to : remapOwner(item, from, to);
  }
  return result;
}

export function planUserBackupImport(bundle, targetId, requestedSourceId, db) {
  if (!validId(targetId) || !db.users.some(user => user.id === targetId)
      || !isRecord(bundle) || bundle.meta?.instance !== 'BioPad Core' || !safeTree(bundle)) return null;

  let sourceId, sourceState, rawCollections = {}, rawDocuments = [], rawMedia = [];
  if (bundle.meta.format === 'biopad-user-data' && bundle.meta.version === '1.0.0') {
    sourceId = bundle.sourceUser?.id;
    sourceState = bundle.state;
    rawCollections = bundle.collections || {};
    rawDocuments = bundle.documents || [];
    rawMedia = bundle.media || [];
  } else if (['1.0.0', '2.0.0'].includes(bundle.meta.version)
      && Array.isArray(bundle.db?.users) && isRecord(bundle.userStates)) {
    const candidates = bundle.db.users.filter(user => validId(user?.id) && Object.hasOwn(bundle.userStates, user.id));
    sourceId = requestedSourceId || (candidates.some(user => user.id === targetId) ? targetId : null);
    if (!sourceId) return { needsSource: true, sourceUsers: candidates.map(user => ({ id: user.id, name: user.name || user.id })) };
    const sourceUser = candidates.find(user => user.id === sourceId);
    if (!sourceUser) return null;
    sourceState = bundle.userStates[sourceId];
    rawCollections = userCollections(bundle.db, sourceId);
    rawDocuments = (bundle.dataFiles || []).flatMap(item => {
      if (typeof item?.name !== 'string') return [];
      for (const slot of DOC_SLOTS.filter(name => name !== 'coach')) {
        if (item.name === `${slot}-${sourceId}.json`) return [{ slot, data: item.data, sha256: item.sha256 }];
      }
      if (item.name === `coach/${sourceId}.json`) return [{ slot: 'coach', data: item.data, sha256: item.sha256 }];
      return [];
    });
    rawMedia = (bundle.media || []).filter(item => item?.uid === sourceId);
  } else return null;

  if (!validId(sourceId) || sourceState !== null && (!isRecord(sourceState) || !safeTree(sourceState))) return null;
  if (!isRecord(rawCollections) || !Array.isArray(rawDocuments) || !Array.isArray(rawMedia)) return null;
  const collections = {};
  for (const [key, rows] of Object.entries(rawCollections)) {
    if (OMIT_COLLECTIONS.has(key) || !Array.isArray(rows) || !rows.every(row => isRecord(row) && row.userId === sourceId)) return null;
    collections[key] = rows.map(row => remapOwner(row, sourceId, targetId));
  }
  // Only restore database entities in place when the archive belongs to this exact account.
  // Cross-account imports still restore the user's state, documents and media, but never copy
  // orders, coach records or other globally keyed rows onto a different account.
  if (sourceId !== targetId) for (const key of Object.keys(collections)) delete collections[key];
  const documents = rawDocuments.map(item => decodeDocument(item, sourceId, targetId));
  if (documents.some(item => !item)) return null;
  if (new Set(documents.map(item => item.slot)).size !== documents.length) return null;
  const media = rawMedia.map(decodeMedia);
  if (media.some(item => !item)) return null;
  return {
    sourceId,
    targetId,
    state: sourceState && remapOwner(sourceState, sourceId, targetId),
    collections,
    documents,
    media,
    summary: { documents: documents.length, media: media.length, collections: Object.keys(collections).length,
      workouts: Array.isArray(sourceState?.workouts) ? sourceState.workouts.length : 0 },
  };
}

export function applyUserBackupImport(plan, { db, fs, path, DATA, stateFile, atomicWrite, saveDb, invalidateStateCache }) {
  const files = [];
  const currentDb = structuredClone(db);
  const statePath = stateFile(plan.targetId);
  const remember = file => {
    let current = null;
    try { current = fs.readFileSync(file); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    return { file, current };
  };
  const stateOriginal = remember(statePath);
  const documents = plan.documents.map(doc => {
    const file = doc.slot === 'coach'
      ? path.join(DATA, 'coach', `${plan.targetId}.json`)
      : path.join(DATA, `${doc.slot}-${plan.targetId}.json`);
    return { ...remember(file), bytes: doc.bytes };
  });
  const media = plan.media.map(item => {
    const dir = path.join(DATA, 'uploads', plan.targetId);
    return { ...remember(path.join(dir, item.name)), dir, bytes: item.bytes };
  });
  const oldStates = stateOriginal.current ? JSON.parse(stateOriginal.current.toString('utf8')) : null;
  const nextState = plan.state ? {
    ...plan.state,
    _rev: Math.max(Number(oldStates?._rev) || 0, Number(plan.state._rev) || 0) + 1,
    _ts: Date.now(), _wid: randomBytes(8).toString('hex'), _wids: [],
  } : null;
  const nextDb = { ...db };
  for (const [key, rows] of Object.entries(plan.collections)) {
    nextDb[key] = [...(Array.isArray(db[key]) ? db[key].filter(row => row?.userId !== plan.targetId) : []), ...rows];
  }
  JSON.stringify(nextDb);
  const checkpoint = path.join(DATA, `pre-user-import-${Date.now()}-${randomBytes(6).toString('hex')}.json`);
  atomicWrite(checkpoint, JSON.stringify({ userId: plan.targetId, db: currentDb,
    state: stateOriginal.current?.toString('base64') || null,
    documents: documents.map(({ file, current }) => ({ file: path.relative(DATA, file), current: current?.toString('base64') || null })),
    media: media.map(({ file, current }) => ({ file: path.relative(DATA, file), current: current?.toString('base64') || null })) }), 0o600);
  try {
    if (nextState) atomicWrite(statePath, JSON.stringify(nextState), 0o600);
    for (const entry of [...documents, ...media]) {
      fs.mkdirSync(path.dirname(entry.file), { recursive: true, mode: 0o700 });
      atomicWrite(entry.file, entry.bytes, 0o600);
      files.push(entry);
    }
    Object.assign(db, nextDb);
    saveDb();
  } catch (error) {
    for (const entry of files.reverse()) {
      try { if (entry.current === null) fs.unlinkSync(entry.file); else atomicWrite(entry.file, entry.current, 0o600); }
      catch { /* Leave the pre-import checkpoint for operator recovery. */ }
    }
    try { if (stateOriginal.current === null) fs.unlinkSync(statePath); else atomicWrite(statePath, stateOriginal.current, 0o600); } catch {}
    Object.assign(db, currentDb);
    try { saveDb(); } catch { /* Checkpoint retained. */ }
    throw error;
  } finally {
    invalidateStateCache(plan.targetId);
  }
}
