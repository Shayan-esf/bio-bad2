/**
 * scripts/catalogue/import-gymmane-resources.mjs
 *
 * Imports high-value curated exercise resources from `D:\code\GymMane`:
 *   1. `frontend/src/data/exercises/gymmane-aliases.json`
 *      Maps OpenGym exercise IDs to common gym aliases (for search & smart swap).
 *   2. `frontend/src/data/exercises/progression-ladders.json`
 *      Ordered easier -> harder calisthenics/strength progression ladders.
 *   3. `frontend/public/models/exercise-art-fallback.json`
 *      Compact 3-frame vector SVG path fallback for exercises when MP4 fails/offline.
 *
 * Usage: node scripts/catalogue/import-gymmane-resources.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const GYMMANE = 'D:/code/GymMane';
const EXERCISES_DIR = path.join(ROOT, 'catalogue/exercises');

const OUT_ALIASES = path.join(ROOT, 'frontend/src/data/exercises/gymmane-aliases.json');
const OUT_LADDERS = path.join(ROOT, 'frontend/src/data/exercises/progression-ladders.json');
const OUT_ART = path.join(ROOT, 'frontend/public/models/exercise-art-fallback.json');

function loadOpenGymNameIndex() {
  const nameToId = new Map();
  const validIds = new Set();
  for (const f of fs.readdirSync(EXERCISES_DIR)) {
    if (!f.endsWith('.json')) continue;
    const id = f.slice(0, -5);
    validIds.add(id);
    try {
      const ex = JSON.parse(fs.readFileSync(path.join(EXERCISES_DIR, f), 'utf8'));
      if (ex.name) nameToId.set(ex.name.toLowerCase().trim(), id);
    } catch { /* ignore */ }
  }
  return { nameToId, validIds };
}

function parseCatalogAndIds() {
  const catRaw = fs.readFileSync(path.join(GYMMANE, 'lib/catalog/exercise_catalog.dart'), 'utf8');
  const ogRaw = fs.readFileSync(path.join(GYMMANE, 'lib/catalog/opengym_ids.dart'), 'utf8');
  const aliasRaw = fs.readFileSync(path.join(GYMMANE, 'lib/catalog/exercise_aliases.dart'), 'utf8');

  const gmById = new Map();
  const gmByName = new Map();
  const exRe = /Exercise\(\s*id:\s*'([^']+)',\s*name:\s*'([^']+)'[\s\S]*?art:\s*'([^']+)'/g;
  for (const m of catRaw.matchAll(exRe)) {
    const item = { gmId: m[1], name: m[2], art: m[3] };
    gmById.set(item.gmId, item);
    gmByName.set(item.name.toLowerCase().trim(), item);
  }

  // OpenGym ID -> GymMane ID (and reverse)
  const ogToGm = new Map();
  const gmToOg = new Map();
  for (const m of ogRaw.matchAll(/'(\d{4})':\s*'([^']+)'/g)) {
    ogToGm.set(m[1], m[2]);
    if (!gmToOg.has(m[2])) gmToOg.set(m[2], m[1]);
  }

  // Aliases map: canonical name -> [aliases]
  const aliasGroups = [];
  const groupRe = /'([^']+)':\s*\[([^\]]+)\]/g;
  for (const m of aliasRaw.matchAll(groupRe)) {
    const canonical = m[1];
    const items = [...m[2].matchAll(/'([^']+)'/g)].map(x => x[1]);
    aliasGroups.push({ canonical, items });
  }

  return { gmById, gmByName, ogToGm, gmToOg, aliasGroups };
}

function parseLadders(gmById, gmToOg, nameToId) {
  const tplRaw = fs.readFileSync(path.join(GYMMANE, 'lib/catalog/program_templates.dart'), 'utf8');
  const ladders = [];
  const ladderRe = /const List<String> _([a-zA-Z]+Ladder)\s*=\s*\[([^\]]+)\]/g;
  for (const m of tplRaw.matchAll(ladderRe)) {
    const family = m[1].replace(/Ladder$/, '');
    const gmIds = [...m[2].matchAll(/'([^']+)'/g)].map(x => x[1]);
    const steps = [];
    for (const gmId of gmIds) {
      const gm = gmById.get(gmId);
      const ogId = gmToOg.get(gmId) || (gm ? nameToId.get(gm.name.toLowerCase().trim()) : null);
      if (ogId) {
        steps.push({ id: ogId, name: gm?.name || ogId });
      }
    }
    if (steps.length >= 2) {
      ladders.push({ family, steps });
    }
  }
  return ladders;
}

function main() {
  const { nameToId, validIds } = loadOpenGymNameIndex();
  const { gmById, gmByName, ogToGm, gmToOg, aliasGroups } = parseCatalogAndIds();

  // 1. Build OpenGym ID -> aliases
  const aliasesOut = {};
  const addAlias = (ogId, text) => {
    if (!ogId || !validIds.has(ogId) || !text) return;
    const clean = text.trim();
    if (!clean) return;
    if (!aliasesOut[ogId]) aliasesOut[ogId] = [];
    if (!aliasesOut[ogId].includes(clean)) aliasesOut[ogId].push(clean);
  };

  for (const { canonical, items } of aliasGroups) {
    const allNames = [canonical, ...items];
    let ogId = null;
    for (const candidate of allNames) {
      const key = candidate.toLowerCase().trim();
      if (nameToId.has(key)) { ogId = nameToId.get(key); break; }
      const gm = gmByName.get(key);
      if (gm && gmToOg.has(gm.gmId)) { ogId = gmToOg.get(gm.gmId); break; }
    }
    if (ogId) {
      for (const candidate of allNames) addAlias(ogId, candidate);
    }
  }
  for (const [ogId, gmId] of ogToGm.entries()) {
    const gm = gmById.get(gmId);
    if (gm) addAlias(ogId, gm.name);
  }

  fs.mkdirSync(path.dirname(OUT_ALIASES), { recursive: true });
  fs.writeFileSync(OUT_ALIASES, JSON.stringify(aliasesOut), 'utf8');

  // 2. Progression ladders
  const ladders = parseLadders(gmById, gmToOg, nameToId);
  fs.writeFileSync(OUT_LADDERS, JSON.stringify({ ladders }, null, 2) + '\n', 'utf8');

  // 3. 3-frame SVG art fallback (lazy-loaded)
  const artOut = {};
  for (const [ogId, gmId] of ogToGm.entries()) {
    if (!validIds.has(ogId)) continue;
    const gm = gmById.get(gmId);
    if (!gm?.art) continue;
    const artFile = path.join(GYMMANE, 'assets/art', `${gm.art}.txt`);
    if (!fs.existsSync(artFile)) continue;
    const frames = fs.readFileSync(artFile, 'utf8')
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(Boolean);
    if (frames.length > 0) {
      artOut[ogId] = frames;
    }
  }
  fs.mkdirSync(path.dirname(OUT_ART), { recursive: true });
  fs.writeFileSync(OUT_ART, JSON.stringify({ v: 1, vb: '0 0 1000 1000', art: artOut }), 'utf8');

  console.log(
    `[import-gymmane] aliases=${Object.keys(aliasesOut).length} exercises | ladders=${ladders.length} (${ladders.reduce((s, l) => s + l.steps.length, 0)} steps) | artFallback=${Object.keys(artOut).length} exercises`,
  );
}

main();
