import { useEffect, useState } from 'react'
import { clearGhostCoach, getGhostCoach, setGhostCoach } from '@domains/coaching/lib/trainer/trainer.js'

// The ghost marker lives outside React (trainer.js writes it, other tabs read it), so a window
// event is what keeps this tab's button in sync when another tab changes it.
export function useGhostCoach({ nav, toast }) {
  // Ghost Mode state
  const [activeGhost, setActiveGhost] = useState(() => getGhostCoach())

  useEffect(() => {
    const onGhostChange = () => setActiveGhost(getGhostCoach())
    window.addEventListener('ghost-coach-change', onGhostChange)
    return () => window.removeEventListener('ghost-coach-change', onGhostChange)
  }, [])

  const handleToggleGhostMode = (coach) => {
    if (activeGhost?.id === coach.id) {
      clearGhostCoach()
      setActiveGhost(null)
      toast(`حالت گوست برای «${coach.name}» غیرفعال شد.`)
    } else {
      setGhostCoach(coach)
      setActiveGhost(coach)
      toast(`حالت گوست فعال شد. در حال هدایت به پنل مربیگری «${coach.name}»...`)
      setTimeout(() => nav('/coach/trainees'), 350)
    }
  }

  return { activeGhost, setActiveGhost, handleToggleGhostMode }
}
