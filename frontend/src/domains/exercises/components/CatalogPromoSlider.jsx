import { useCallback, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { PlanPromoSlider } from '@domains/plan/index.js'
import { canAccessAddon, isAddonActive } from '@domains/addons/lib/addon-store.js'
import { effectiveSubscription } from '@domains/subscription/lib/subscription.js'
import { DEFAULT_CATALOG_PROMO_BANNERS } from '../lib/catalog-promo-banners.js'

const AI_SLIDE_ID = 'catalog_ai_exercise_deep_dive'

// Same slider the plan page uses, fed with the catalogue's own placement: the admin banner
// editor manages these slides under the "catalog" placement, defaults live in the bundle.
export default function CatalogPromoSlider({ className = '' }) {
  const S = useStore(s => s.S)

  // Subscribers (or anyone who already activated the add-on) skip the store page — and the
  // subscription pitch that sits on it — and land on the assistant itself.
  const aiUnlocked = useMemo(() => {
    if (!S) return false
    return isAddonActive(S, 'ai_coach') ||
      canAccessAddon(effectiveSubscription(S.subscription).tier, 'ai_coach', S)
  }, [S])

  const resolveSlide = useCallback(slide => (
    slide.id === AI_SLIDE_ID && aiUnlocked
      ? { ctaTarget: '/assistant', ctaText: 'ورود به دستیار هوشمند' }
      : null
  ), [aiUnlocked])

  return (
    <PlanPromoSlider
      className={className}
      defaults={DEFAULT_CATALOG_PROMO_BANNERS}
      placement="catalog"
      label="پیشنهادهای بانک حرکات"
      resolveSlide={resolveSlide}
    />
  )
}
