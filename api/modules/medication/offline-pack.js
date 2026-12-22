/* Compact, pre-gzipped offline medication safety pack builder.
 * Pure module — zero fs/env access. Converts an in-memory DDInter index,
 * Persian/English catalog aliases, and deterministic drug allergy rules into
 * a single gzip-compressed JSON buffer cached with ETag for near-zero server CPU.
 */

import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { DRUG_ALLERGY_RULES } from './allergy-check.js';

/**
 * Builds a compact gzipped offline pack from the loaded DDInter index & catalog.
 * Integer-encodes DDInter IDs and groups pairs by severity to minimize transfer size (~1 MB gz).
 */
export function buildOfflineMedicationPack({ index, catalogRows = [], brandMap = new Map(), normalizeKey }) {
  if (!index || !index.drugs || !index.pairs) return null;

  const idToInt = new Map();
  let nextInt = 1;
  const encodeId = rawId => {
    let n = idToInt.get(rawId);
    if (!n) {
      n = nextInt++;
      idToInt.set(rawId, n);
    }
    return n;
  };

  const drugs = {};
  for (const [normName, idSet] of index.drugs.entries()) {
    const encoded = [];
    for (const rawId of idSet) encoded.push(encodeId(rawId));
    drugs[normName] = encoded.length === 1 ? encoded[0] : encoded;
  }

  const major = [];
  const moderate = [];
  const minor = [];
  for (const [rawPair, severity] of index.pairs.entries()) {
    if (severity === 'unknown') continue;
    const sep = rawPair.indexOf(':');
    if (sep === -1) continue;
    const a = encodeId(rawPair.slice(0, sep));
    const b = encodeId(rawPair.slice(sep + 1));
    const key = a < b ? `${a}:${b}` : `${b}:${a}`;
    if (severity === 'major') major.push(key);
    else if (severity === 'moderate') moderate.push(key);
    else if (severity === 'minor') minor.push(key);
  }

  const aliases = {};
  for (const row of catalogRows) {
    const en = row?.names?.en;
    if (!en) continue;
    for (const k of row.keys || []) {
      if (k && !aliases[k]) aliases[k] = en;
    }
    for (const b of row.brands || []) {
      for (const k of b.keys || []) {
        if (k && !aliases[k]) aliases[k] = en;
      }
    }
  }
  if (typeof normalizeKey === 'function') {
    for (const [genericEn, brands] of brandMap.entries()) {
      for (const brand of brands) {
        for (const label of [brand.en, brand.fa]) {
          const k = normalizeKey(label);
          if (k && !aliases[k]) aliases[k] = genericEn;
        }
      }
    }
  }

  const allergyRules = DRUG_ALLERGY_RULES.map(rule => ({
    id: rule.id,
    labelFa: rule.labelFa,
    pattern: rule.re.source,
    ...(rule.crossReactivityRe ? { crossPattern: rule.crossReactivityRe.source, crossNoteFa: rule.crossNoteFa } : {}),
  }));

  const interactionCount = major.length + moderate.length + minor.length;
  const payload = {
    schema: 1,
    complete: Boolean(index.complete),
    drugCount: Object.keys(drugs).length,
    interactionCount,
    drugs,
    pairs: { major, moderate, minor },
    aliases,
    allergyRules,
  };

  const jsonBuffer = Buffer.from(JSON.stringify(payload), 'utf8');
  const version = createHash('sha256').update(jsonBuffer).digest('hex').slice(0, 12);
  const finalPayload = { ...payload, version };
  const finalJson = Buffer.from(JSON.stringify(finalPayload), 'utf8');
  const gzipBuffer = gzipSync(finalJson, { level: 9 });

  return {
    meta: {
      available: true,
      schema: 1,
      version,
      complete: Boolean(index.complete),
      drugCount: payload.drugCount,
      interactionCount,
      aliasCount: Object.keys(aliases).length,
      allergyRuleCount: allergyRules.length,
      sizeBytes: gzipBuffer.length,
      uncompressedBytes: finalJson.length,
    },
    etag: `"med-pack-${version}"`,
    jsonBuffer: finalJson,
    gzipBuffer,
  };
}
