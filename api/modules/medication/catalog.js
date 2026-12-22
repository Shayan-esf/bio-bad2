import { readFile } from 'node:fs/promises';
import { medicationBrands } from './brand-aliases.js';
import { normalize } from './validators.js';

const SEARCH_LIMIT = 12;

let catalog;

export function medicationCatalog() {
  catalog ||= readFile(new URL('./catalog.json', import.meta.url), 'utf8')
    .then(text => JSON.parse(text).map(names => ({
      names,
      keys: [normalize(names.en), normalize(names.fa)],
      brands: (medicationBrands.get(names.en) || []).map(brand => ({
        brand,
        keys: [normalize(brand.en), normalize(brand.fa)],
      })),
    })))
    .catch(error => {
      catalog = null;
      throw error;
    });
  return catalog;
}

export async function searchMedications(raw) {
  if (raw.length > 80) return [];
  const query = normalize(raw);
  if (query.length < 2) return [];
  const exact = [], prefix = [], partial = [];
  for (const { names, keys, brands } of await medicationCatalog()) {
    const matchedBrand = brands.find(entry => entry.keys.includes(query)) ||
      brands.find(entry => entry.keys.some(key => key.startsWith(query))) ||
      brands.find(entry => entry.keys.some(key => key.includes(query)));
    const matchedKeys = matchedBrand ? [...keys, ...matchedBrand.keys] : keys;
    const bucket = matchedKeys.includes(query) ? exact
      : matchedKeys.some(key => key.startsWith(query)) ? prefix
      : matchedKeys.some(key => key.includes(query)) ? partial : null;
    if (bucket && bucket.length < SEARCH_LIMIT) {
      bucket.push(matchedBrand ? { ...names, brand: matchedBrand.brand } : names);
    }
  }
  return [...exact, ...prefix, ...partial].slice(0, SEARCH_LIMIT);
}

let interactionNames;
export async function medicationInteractionNames() {
  if (!interactionNames) {
    const rows = await medicationCatalog();
    const map = new Map();
    for (const { names, keys, brands } of rows) {
      for (const key of [...keys, ...brands.flatMap(brand => brand.keys)]) {
        map.set(key, names.en);
      }
    }
    for (const [genericEn, brands] of medicationBrands) {
      for (const brand of brands) {
        for (const alias of [brand.en, brand.fa]) {
          const key = normalize(alias);
          if (key && !map.has(key)) map.set(key, genericEn);
        }
      }
    }
    interactionNames = map;
  }
  return label => (interactionNames.get(normalize(label)) || label)
    .split(/[+/]/).map(part => part.trim())
    .filter(Boolean).map(part => interactionNames.get(normalize(part)) || part);
}

export const validDate = date => {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const timestamp = Date.parse(date);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === date;
};
