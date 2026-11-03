import { useState } from 'react'
import { clampSet, firstIncomplete, supersetSequence } from './focus-set-helpers.js'

/* Which set of which entry the screen is pointing at. Kept here rather than in the store: the
   pointer is local to this screen, and exercise operations move entries around underneath it,
   so an epoch makes a stale pointer fall away instead of landing on the neighbour. */
export function useFocusPointers({ entry, entryIdx, unit, entries, pointerEpoch, onSelectEntry }) {
  const [pointerState, setPointerState] = useState(() => ({ epoch: pointerEpoch, pointers: new Map() }))
  const pointers = pointerState.epoch === pointerEpoch ? pointerState.pointers : new Map()
  const stored = pointers.get(entryIdx)
  const setIdx = clampSet(entry, Number.isInteger(stored) ? stored : firstIncomplete(entry))
  const firstOpenSet = firstIncomplete(entry)
  const selectSet = index => setPointerState(current => {
    const next = new Map(current.epoch === pointerEpoch ? current.pointers : [])
    next.set(entryIdx, clampSet(entry, index))
    return { epoch: pointerEpoch, pointers: next }
  })
  const sequence = unit.length > 1 ? supersetSequence(entries, unit) : []
  const sequenceIdx = sequence.findIndex(item => item.entryIdx === entryIdx && item.setIdx === setIdx)
  const clearPointer = index => setPointerState(current => {
    if (current.epoch !== pointerEpoch) return { epoch: pointerEpoch, pointers: new Map() }
    if (!current.pointers.has(index)) return current
    const next = new Map(current.pointers)
    next.delete(index)
    return { epoch: pointerEpoch, pointers: next }
  })
  const selectSequence = index => {
    const item = sequence[index]
    if (!item) return
    setPointerState(current => {
      const next = new Map(current.epoch === pointerEpoch ? current.pointers : [])
      next.set(item.entryIdx, item.setIdx)
      return { epoch: pointerEpoch, pointers: next }
    })
    onSelectEntry(item.entryIdx)
  }

  return { setIdx, firstOpenSet, selectSet, selectSequence, clearPointer, sequence, sequenceIdx }
}
