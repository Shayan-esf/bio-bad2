import { createReadStream } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { envRaw } from '../../kernel/config.js';

const rank = { unknown: 0, minor: 1, moderate: 2, major: 3 };
export const interactionName = value => value.normalize('NFKC').toLowerCase()
  .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\p{M}\p{Z}\s\u200c\u200dـ-]/gu, '');

const INN_SYNONYMS = new Map([
  ['aspirin', 'acetylsalicylicacid'],
  ['asa', 'acetylsalicylicacid'],
  ['paracetamol', 'acetaminophen'],
  ['adrenaline', 'epinephrine'],
  ['noradrenaline', 'norepinephrine'],
  ['aluminium', 'aluminum'],
  ['sulphate', 'sulfate'],
  ['sulphur', 'sulfur'],
  ['hctz', 'hydrochlorothiazide'],
  ['lthyroxine', 'levothyroxine'],
  ['thyroxine', 'levothyroxine'],
  ['5fluorouracil', 'fluorouracil'],
  ['6mercaptopurine', 'mercaptopurine'],
  ['vitamind3', 'cholecalciferol'],
  ['vitamind', 'cholecalciferol'],
  ['vitaminb9', 'folicacid'],
  ['folate', 'folicacid'],
  ['vitaminb12', 'cyanocobalamin'],
  ['vitaminb6', 'pyridoxine'],
  ['vitaminb1', 'thiamine'],
  ['cyclosporin', 'cyclosporine'],
  ['ciclosporin', 'cyclosporine'],
  ['oestradiol', 'estradiol'],
  ['oestrogen', 'estrogen'],
  ['hyoscine', 'scopolamine'],
  ['frusemide', 'furosemide'],
  ['lignocaine', 'lidocaine'],
  ['pethidine', 'meperidine'],
  ['phenobarbitone', 'phenobarbital'],
  ['glibenclamide', 'glyburide'],
]);

const FORM_NOISE_RE = /\b(tablets?|capsules?|eye|ear|nasal|oral|topical|vaginal|rectal|iv|im|sc|drops?|gel|cream|ointment|syrup|suspension|solution|spray|inhaler|injection|injectable|suppository|patch|foam|shampoo|lotion|powder|auto-injector|injector|pen|vial|ampoule|infusion|concentrate|elixir|emulsion|enema|rinse|wash|lozenge|sachet|granules?|liposomal|pegylated|extended|release|sustained|systemic|ophthalmic|bph|hair)\b/gi;
const SALT_NOISE_RE = /\b(sodium|potassium|calcium|hydrochloride|hcl|sulfate|sulphate|acetate|maleate|fumarate|tartrate|citrate|phosphate|succinate|mesylate|besylate|nitrate|gluconate|lactate|stearate|monohydrate|dihydrate|trihydrate|anhydrous|dipropionate|valerate|propionate|palmitate|decanoate|enanthate|undecanoate|bromide|chloride|oxide|hydroxide|carbonate|bicarbonate|disodium|hemifumarate|tosylate|hydrobromide|hbr)\b/gi;

export function interactionNameCandidates(raw) {
  const seen = new Set();
  const push = key => { if (key && !seen.has(key)) seen.add(key); };
  const text = String(raw || '').trim();
  if (!text) return [];

  const exact = interactionName(text);
  push(exact);
  if (INN_SYNONYMS.has(exact)) push(INN_SYNONYMS.get(exact));

  // Strip parenthetical clinical/form tags like "(glaucoma)", "(injection)", strengths ("20%", "5mg")
  const cleaned = text
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b\d+(?:\.\d+)?\s*(?:%|mg|mcg|g|ml|iu|units?)?\b/gi, ' ')
    .replace(FORM_NOISE_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned) {
    const cleanKey = interactionName(cleaned);
    push(cleanKey);
    if (INN_SYNONYMS.has(cleanKey)) push(INN_SYNONYMS.get(cleanKey));

    // Word-level INN/spelling normalization (e.g. "Aluminium Hydroxide" -> "Aluminum Hydroxide")
    const spelled = cleaned.replace(/[a-z]+/gi, w => {
      const lw = w.toLowerCase();
      return INN_SYNONYMS.get(lw) || w;
    });
    push(interactionName(spelled));

    // Fallback: strip common pharmaceutical salts (e.g. "Diclofenac Sodium" -> "Diclofenac")
    const saltStripped = spelled.replace(SALT_NOISE_RE, ' ').replace(/\s+/g, ' ').trim();
    if (saltStripped) {
      const saltKey = interactionName(saltStripped);
      push(saltKey);
      if (INN_SYNONYMS.has(saltKey)) push(INN_SYNONYMS.get(saltKey));
    }
  }
  return [...seen];
}
const pairKey = (a, b) => a < b ? a + ':' + b : b + ':' + a;
const csvFields = line => Array.from((line + ',').matchAll(/(?:"((?:[^"]|"")*)"|([^",]*)),/g),
  ([, quoted, plain]) => quoted === undefined ? plain : quoted.replaceAll('""', '"'));

export function createInteractionIndex(dataDir, explicitPath = envRaw('DDINTER_CSV_DIR')) {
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
    let ids;
    for (const key of interactionNameCandidates(name)) {
      ids = index.drugs.get(key);
      if (ids) break;
    }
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
