import { useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { PlanPromoSlider } from '@domains/plan/index.js'
import { getActiveDietPlan } from '@domains/nutrition/lib/diet/diet-service.js'
import { DEFAULT_DIET_PROMO_BANNERS } from '@domains/nutrition/lib/diet/diet-promo-banners.js'

// Which of the three diet states the athlete is in right now. The admin ticks, per state, whether
// this block is shown; the shared slider hides itself when the current state is not ticked.
function audienceModeOf(S) {
  const plan = getActiveDietPlan(S, false)
  if (!plan) return 'noPlan'
  if (plan.isCoachPrescribed || plan.authorRole === 'coach') return 'coachPrescribed'
  return 'hasPlan'
}

export function DietPromoSlider({ className = '' }) {
  const S = useStore(s => s.S)
  const audienceMode = useMemo(() => audienceModeOf(S), [S?.dietPlan])

  return (
    <PlanPromoSlider
      className={className}
      defaults={DEFAULT_DIET_PROMO_BANNERS}
      placement="diet"
      audienceMode={audienceMode}
      label="پیشنهاد پکیج رژیم از مربی"
    />
  )
}
