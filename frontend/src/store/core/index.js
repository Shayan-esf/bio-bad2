// The saved copy: everything the profile holds and everything that keeps it in sync with
// the server. This barrel publishes only what code outside core/ reaches for; the pieces
// it rests on (state.js, the sync bookkeeping in sync-marks.js) are imported directly
// from inside the folder.
export { useStore } from './useStore.js'
export { DEF, freshState, restartedState, restoredStateFor, hasData } from './state.js'
