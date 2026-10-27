import { useMemo } from 'react'
import {
  useCompanionStore,
  COMPANION_PALETTES,
  PERSONALITY_TRAITS,
} from '../store/companion-store.js'

export function useCompanion() {
  const store = useCompanionStore()

  const palette = useMemo(() => {
    return COMPANION_PALETTES[store.colorKey] || COMPANION_PALETTES.blue
  }, [store.colorKey])

  const personalityObj = useMemo(() => {
    return (
      PERSONALITY_TRAITS.find((p) => p.id === store.personality) ||
      PERSONALITY_TRAITS[0]
    )
  }, [store.personality])

  return {
    ...store,
    palette,
    personalityObj,
  }
}
