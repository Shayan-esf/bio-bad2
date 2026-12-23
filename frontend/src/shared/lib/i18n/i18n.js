// Browser-only shell of the i18n module. The runtime-agnostic state and readers live
// in i18n-core.js (plain Node-loadable); this file adds the two pieces that genuinely need
// the browser: `setLang` (which lazy-loads locale packs via import.meta.glob) and the React
// subscription hook `useLang`.

import { useSyncExternalStore } from 'react'
import {
  LANGS, INSTR_LANGS, EXERCISE_NAME_LANGS, DATE_LOCALES, DERIVED_LOCALES, RTL_LANGS,
  getLang, dateLocale, t, tn, instrFor, exerciseNameFor, exerciseNameSearchText, getVersion,
  baseLang, derivePack, _setLangState, exerciseNameClass, descFor, instrTranslated, _setDetailsLoader, _setDetails, _detailsFailed
} from './i18n-core.js'

export {
  LANGS, INSTR_LANGS, EXERCISE_NAME_LANGS, DATE_LOCALES, DERIVED_LOCALES, RTL_LANGS,
  getLang, dateLocale, t, tn, instrFor, instrTranslated, descFor, exerciseNameFor, exerciseNameSearchText, exerciseNameClass, baseLang
}

// Vite code-splits locale, instruction and exercise-name packs via import.meta.glob. They are
// lazy, so the production bundle ships English only until another language is selected.
const localePacks = import.meta.glob('../../../data/i18n/locales/*.js')
const instrPacks = import.meta.glob('../../../data/i18n/instr/*.js')
const exerciseNamePacks = import.meta.glob('../../../data/i18n/exercise-names/*.js')
const descPacks = import.meta.glob('../../../data/i18n/exercise-desc/*.js')

// English steps and descriptions, plus the language's own steps and descriptions where it has
// some: fetched lazily the first time any screen asks for an exercise's details (i18n-core
// askDetails), and again whenever the language changes after that. Keeping the ~2 MB `instr/*`
// packs out of `setLang()` dramatically speeds up initial app startup.
let detailsLoaded = false
async function loadDetails() {
  const l = getLang()
  const base = baseLang(l)
  const load = async (packs, key) => { try { return packs[key] ? (await packs[key]()).default : null } catch (e) { return null } }
  const [en, enDesc, desc, localInstr] = await Promise.all([
    load(instrPacks, '../../../data/i18n/instr/en.js'),
    load(descPacks, '../../../data/i18n/exercise-desc/en.js'),
    base === 'en' ? null : load(descPacks, '../../../data/i18n/exercise-desc/' + base + '.js'),
    base === 'en' || !INSTR_LANGS.includes(base) ? null : load(instrPacks, '../../../data/i18n/instr/' + base + '.js'),
  ])
  // Either English pack missing is a failed load (both always exist): core asks again later.
  if (en && enDesc) detailsLoaded = true
  // The language changed while this loaded (setLang only reloads once a load has finished): the
  // descriptions and steps are the old language's, so the new one's are loaded instead.
  const current = _setDetails(en, enDesc, derivePack(l, desc), l, derivePack(l, localInstr))
  if (!en || !enDesc) _detailsFailed()
  notify()
  if (!current) return loadDetails()
}
_setDetailsLoader(loadDetails)

// React subscription bookkeeping — kept here, not in core, so core has zero React coupling.
const subs = new Set()
const notify = () => { subs.forEach(f => f()) }
let lastShowEn = undefined
let lastEnOnly = undefined

export async function setLang(l, showEn, enOnly) {
  if (!LANGS[l]) l = 'fa'
  const show = showEn !== undefined ? showEn : (baseLang(l) === 'fa' ? false : true)
  const only = enOnly === true
  // Both display switches participate in the early-exit, so toggling the parens or the
  // English-only switch re-applies state even when l did not change.
  if (l === getLang() && getVersion() > 0 && show === lastShowEn && only === lastEnOnly) return
  // A derived locale (de-CH) ships no packs of its own: it loads its base language's and
  // transforms the strings on the way through. `l` stays the selected language throughout, so
  // dateLocale() still reports de-CH and formats numbers Swiss-style.
  lastShowEn = show
  lastEnOnly = only
  const base = baseLang(l)
  const loadDict = async () => {
    // Persian dict is already statically available as fallback in i18n-core.js (`faDict`).
    if (base === 'en' || base === 'fa') return null
    try { return (await localePacks['../../../data/i18n/locales/' + base + '.js']()).default } catch (e) { return {} }
  }
  const loadNames = async () => {
    if (base === 'en' || !EXERCISE_NAME_LANGS.includes(base)) return null
    try { return (await exerciseNamePacks['../../../data/i18n/exercise-names/' + base + '.js']()).default } catch (e) { return null }
  }
  const [dict, exerciseNames] = await Promise.all([loadDict(), loadNames()])
  _setLangState(l, derivePack(l, dict), null, derivePack(l, exerciseNames), show, only)
  if (detailsLoaded) loadDetails()
  document.documentElement.lang = l
  document.documentElement.dir = RTL_LANGS.has(l) ? 'rtl' : 'ltr'
  notify()
}

// Re-renders the subscribing component (and its children) whenever the language changes.
export function useLang() {
  return useSyncExternalStore(fn => { subs.add(fn); return () => subs.delete(fn) }, getVersion)
}
