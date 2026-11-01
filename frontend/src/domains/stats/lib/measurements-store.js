import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { normalizeMeasurementsState } from '@domains/workout/lib/history/measurements.js'

// Every write leaves the list in its one-entry-per-day shape (normalizeMeasurementsState).
export const update = (fn, ...rest) => useStore.getState().update(s => { fn(s); normalizeMeasurementsState(s) }, ...rest)
export const toast = message => useUI.getState().toast(message)
