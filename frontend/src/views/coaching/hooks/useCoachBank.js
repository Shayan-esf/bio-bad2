import { useCallback, useEffect, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { ensureTrainerState } from '@domains/coaching/lib/trainer/trainer.js'
import {
  addBankItem,
  makeBankItem,
  migrateLegacyLocalStorage,
  patchBankItem,
  removeBankItem,
  selectByKind,
} from '@domains/coaching/lib/coach-bank/coach-bank.js'

/**
 * The coach's personal bank, stored inside the synced trainer document so it survives a wiped
 * device and needs no new endpoint. Reads are reactive off S; writes go through one update() call
 * each, which is what schedules the push.
 */
export function useCoachBank({ coachId = null } = {}) {
  const coachBank = useStore(s => s.S?.trainer?.bank) || []

  // The two device-only libraries move once. The renamed copies stay in localStorage, so a write
  // interrupted between the move and the store update is still recoverable.
  useEffect(() => {
    const { items } = migrateLegacyLocalStorage(localStorage, { coachId })
    if (!items.length) return
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      const seen = new Set(draft.trainer.bank.map(item => item.id))
      draft.trainer.bank = [...items.filter(item => !seen.has(item.id)), ...draft.trainer.bank]
    })
  }, [coachId])

  const writeBank = useCallback(mutator => {
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      draft.trainer.bank = mutator(draft.trainer.bank)
    })
  }, [])

  const saveCoachBankItem = useCallback(
    ({ kind, title, subtitle, source = 'custom', payload }) => {
      const item = makeBankItem({ kind, title, subtitle, source, payload, coachId })
      writeBank(bank => addBankItem(bank, item))
      return item
    },
    [coachId, writeBank]
  )

  const updateCoachBankItem = useCallback(
    (id, patch) => writeBank(bank => patchBankItem(bank, id, patch)),
    [writeBank]
  )

  const deleteCoachBankItem = useCallback(
    id => writeBank(bank => removeBankItem(bank, id)),
    [writeBank]
  )

  const bankByKind = useMemo(
    () => ({
      workout: selectByKind(coachBank, 'workout'),
      diet: selectByKind(coachBank, 'diet'),
      supplement: selectByKind(coachBank, 'supplement'),
      exercise: selectByKind(coachBank, 'exercise'),
      bundle: selectByKind(coachBank, 'bundle'),
    }),
    [coachBank]
  )

  // The exercise picker and workout bank read exercise records with payloads
  const coachCustomExercises = useMemo(
    () => selectByKind(coachBank, 'exercise').map(item => item.payload),
    [coachBank]
  )

  // The food picker reads plain food records, so the bank hands back the payloads it carries.
  const coachCustomFoods = useMemo(
    () => selectByKind(coachBank, 'food').map(item => item.payload),
    [coachBank]
  )

  return {
    bankByKind,
    coachBank,
    coachCustomExercises,
    coachCustomFoods,
    deleteCoachBankItem,
    saveCoachBankItem,
    updateCoachBankItem,
  }
}
