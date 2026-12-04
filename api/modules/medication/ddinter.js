import { createReadStream } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const rank = { unknown: 0, minor: 1, moderate: 2, major: 3 };
export const interactionName = value => value.normalize('NFKC').toLowerCase()
  .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\p{M}\p{Z}\s\u200c\u200dـ-]/gu, '');
const pairKey = (a, b) => a < b ? a + ':' + b : b + ':' + a;
const csvFields = line => Array.from((line + ',').matchAll(/(?:"((?:[^"]|"")*)"|([^",]*)),/g),
  ([, quoted, plain]) => quoted === undefined ? plain : quoted.replaceAll('""', '"'));

export function createInteractionIndex(dataDir, explicitPath = process.env.DDINTER_CSV_DIR) {
  const defaultDirectory = join(dataDir, 'ddinter');
  const checkoutDirectory = fileURLToPath(new URL('../../../data/ddinter/', import.meta.url));
  let pending;
  async function load() {
    let directory = explicitPath || defaultDirectory;
    let files;
    try { files = await readdir(directory); }
    catch (error) {
      if (explicitPath || error.code !== 'ENOENT') throw error;
      if (dataDir !== '/data') return null;
      // The direct API launcher uses /data by default even in a Windows checkout.
      directory = checkoutDirectory;
      try { files = await readdir(directory); }
      catch (checkoutError) {
        if (checkoutError.code === 'ENOENT') return null;
        throw checkoutError;
      }
    }
    const csvFiles = files.filter(name => /^ddinter_downloads_code_[a-z]\.csv$/i.test(name));
    if (!csvFiles.length) throw new Error('No DDInter category CSV files');
    const drugs = new Map(), pairs = new Map();
    for (const file of csvFiles) {
      const input = createInterface({ input: createReadStream(join(directory, file)), crlfDelay: Infinity });
      let columns;
      for await (const line of input) {
        if (!line.trim()) continue;
        const row = csvFields(line.replace(/^\uFEFF/, ''));
        if (!columns) {
          columns = ['DDInterID_A', 'Drug_A', 'DDInterID_B', 'Drug_B', 'Level'].map(key => row.indexOf(key));
          if (columns.includes(-1)) throw new Error('Unexpected DDInter columns in ' + file);
          continue;
        }
        const [a, nameA, b, nameB, level] = columns.map(index => row[index]?.trim());
        const severity = level?.toLowerCase();
        if (!/^DDInter\d+$/i.test(a) || !/^DDInter\d+$/i.test(b) || !nameA || !nameB || !Object.hasOwn(rank, severity)) {
          throw new Error('Invalid DDInter interaction record in ' + file);
        }
        for (const [name, id] of [[nameA, a], [nameB, b]]) {
          const key = interactionName(name);
          if (!drugs.has(key)) drugs.set(key, new Set());
          drugs.get(key).add(id);
        }
        const key = pairKey(a, b);
        if (!pairs.has(key) || rank[severity] > rank[pairs.get(key)]) pairs.set(key, severity);
      }
    }
    if (!pairs.size) throw new Error('DDInter contains no interactions');
    return { drugs, pairs, complete: [...'ABDHLPRV'].every(code =>
      csvFiles.some(file => file.toUpperCase() === 'DDINTER_DOWNLOADS_CODE_' + code + '.CSV')) };
  }
  return () => {
    pending ||= load().then(index => {
      if (!index) pending = undefined;
      return index;
    }).catch(error => { pending = undefined; throw error; });
    return pending;
  };
}

export function checkRoutineInteractions(index, resolveNames, candidate, existing) {
  if (!index) return { matches: [], coverage: 'unavailable' };
  let uncovered = !index.complete;
  const resolve = label => resolveNames(label).flatMap(name => {
    const ids = index.drugs.get(interactionName(name));
    if (!ids) { uncovered = true; return []; }
    return [...ids].map(id => ({ id, name }));
  });
  const added = resolve(candidate);
  const matches = [];
  function compare(a, b, withMedication) {
    if (a.id === b.id) return;
    const severity = index.pairs.get(pairKey(a.id, b.id));
    if (severity === 'unknown') uncovered = true;
    if (!severity || severity === 'unknown') return;
    matches.push({ medication: a.name, interactingDrug: b.name, withMedication, severity });
  }
  for (const [i, a] of added.entries()) {
    for (const b of added.slice(i + 1)) compare(a, b, candidate);
  }
  for (const label of new Set(existing)) {
    for (const b of resolve(label)) for (const a of added) compare(a, b, label);
  }
  return { matches: matches.sort((a, b) => rank[b.severity] - rank[a.severity]).slice(0, 5), coverage: uncovered ? 'partial' : 'matched' };
}
