import { useStore } from '@store/core/useStore.js'
import { hasPlusOrProSubscription } from '@domains/subscription/lib/subscription.js'

/**
 * Returns true if the current user can view articles and educational blogs
 * (Plus, Pro/Premium subscribers, or admin).
 */
export function useArticlesAccess() {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  return Boolean(user?.admin) || hasPlusOrProSubscription(S?.subscription)
}

export default useArticlesAccess
