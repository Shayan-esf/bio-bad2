// The screens' own transient state — rest and work timers, toasts. This barrel publishes
// only what code outside ui/ reaches for; the rest is imported directly from inside.
export { useUI, REST_KEY, restoreRest, WORK_KEY, restoreWork } from './useUI.js'
