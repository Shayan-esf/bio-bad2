import { useEffect, useState } from 'react'
import { fetchDietTemplates } from '@domains/nutrition/lib/diet/diet-api.js'
import { fetchSupplementStacks } from '@domains/nutrition/lib/supplements/supplement-api.js'
import {
  dietCardFromTemplate,
  supplementCardFromStack,
  fallbackPublicDietItems,
  fallbackPublicSupplementItems,
} from '../lib/public-program-bank.js'

/* The public half of the diet/supplement banks. The shipped admin seeds render immediately so
 * the bank never opens empty; the server answer then replaces them (an answered-but-empty list
 * stays empty — that is the admin's choice). A server that cannot be reached keeps the seeds. */
export function usePublicProgramBank(kind) {
  const enabled = kind === 'diet' || kind === 'supplement'
  const [state, setState] = useState(() => ({
    items: enabled ? (kind === 'diet' ? fallbackPublicDietItems() : fallbackPublicSupplementItems()) : [],
    loading: enabled,
    offline: false,
  }))

  useEffect(() => {
    if (!enabled) return undefined
    let alive = true
    setState(current => ({ ...current, loading: true, offline: false }))

    const load = kind === 'diet' ? fetchDietTemplates : fetchSupplementStacks
    load().then(res => {
      if (!alive) return
      if (res?.ok) {
        const raw = (kind === 'diet' ? res.templates : res.stacks) || []
        const map = kind === 'diet' ? dietCardFromTemplate : supplementCardFromStack
        setState({
          items: raw.filter(item => item?.published !== false).map(map),
          loading: false,
          offline: false,
        })
      } else {
        setState({
          items: kind === 'diet' ? fallbackPublicDietItems() : fallbackPublicSupplementItems(),
          loading: false,
          offline: true,
        })
      }
    })
    return () => { alive = false }
  }, [kind, enabled])

  return state
}