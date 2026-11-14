// The core share kit: one card model, one canvas engine, one studio sheet. Any surface with
// something worth being proud of builds a card and opens the same studio, so the export an
// athlete posts from the scale page is the same quality as the one from their training log.
//
// Files inside this folder import each other directly; only code outside it uses this barrel:
//
//   import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
export { default as ShareCardStudio } from './ShareCardStudio.jsx'
export { default as ShareCardPreview } from './ShareCardPreview.jsx'
export { useShareCard } from './useShareCard.js'
export {
  SHARE_FORMATS, SHARE_THEMES, SHARE_LAYERS, FORMAT_BY_ID, THEME_BY_ID,
  getShareTheme, nextThemeId, normalizeShareCard, shareCardText, shareCardFileName, shareDateText,
} from './share-card-model.js'
export { computeShareLayout, paintShareCard, renderShareCardBlob, renderShareCardDataUrl } from './share-card-canvas.js'
export {
  UGC_STORAGE_KEY, UGC_MAX_ENTRIES, UGC_MAX_PHOTOS, UGC_NOTE_MAX, UGC_STAMPS,
  loadUgcEntries, saveUgcEntries, addUgcEntry, removeUgcEntry, entriesFor, trimUgcEntries,
  compressUgcPhoto, loadImage,
} from './ugc-store.js'