import { useEffect, useMemo, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { api } from '@shared/api/api.js'
import { getGhostCoach, isCoachUser } from '@domains/coaching/lib/trainer/trainer.js'
import { summarizeCoachOverview, coachEntryAlerts } from '@domains/coaching/lib/trainer/coach-overview.js'

/**
 * The Today door to the coach panel: who may walk through it, and what is waiting behind it.
 *
 * The server owns the roster, so the counts come from the same two endpoints the panel reads.
 * Without a coachId the endpoints answer with every coach's records, so an admin who has not
 * picked a ghost coach reads the local trainer slice instead of somebody else's roster.
 */
export function useCoachPanelSummary() {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const presenterMode = useStore(s => s.presenterMode)
  const [ghost, setGhost] = useState(() => getGhostCoach())
  const [remote, setRemote] = useState(null)

  useEffect(() => {
    const onGhostChange = () => setGhost(getGhostCoach())
    window.addEventListener('ghost-coach-change', onGhostChange)
    return () => window.removeEventListener('ghost-coach-change', onGhostChange)
  }, [])

  const isCoach = isCoachUser(user, S)
  const visible = !presenterMode && Boolean(isCoach || ghost || user?.admin)
  const coachId = ghost?.id || user?.coachId || ''

  useEffect(() => {
    if (!visible || !coachId) {
      setRemote(null)
      return
    }
    let alive = true
    const query = `?coachId=${encodeURIComponent(coachId)}`
    Promise.all([
      api(`/api/coach/my-trainees${query}`).catch(() => null),
      api(`/api/coach/requests${query}`).catch(() => null),
    ]).then(([roster, requests]) => {
      if (!alive) return
      setRemote({
        trainees: Array.isArray(roster?.trainees) ? roster.trainees : null,
        pendingRequests: Array.isArray(requests?.requests)
          ? requests.requests.filter(r => r.status === 'pending').length
          : 0,
      })
    })
    return () => { alive = false }
  }, [visible, coachId])

  const localTrainees = S?.trainer?.trainees
  const classes = S?.trainer?.classes

  const overview = useMemo(() => summarizeCoachOverview({
    trainees: remote?.trainees || localTrainees || [],
    classes: classes || [],
    pendingRequestsCount: remote?.pendingRequests || 0,
  }), [remote, localTrainees, classes])

  const alerts = useMemo(
    () => coachEntryAlerts(overview.lists, overview.counts.pendingRequests),
    [overview]
  )

  // An admin without a ghost coach gets the directory's own headline — how many coaches run
  // panels here and how many profiles wait for approval — never somebody else's roster.
  const [directory, setDirectory] = useState(null)
  const wantsDirectory = visible && !ghost && !isCoach && Boolean(user?.admin)
  useEffect(() => {
    if (!wantsDirectory) {
      setDirectory(null)
      return
    }
    let alive = true
    api('/api/admin/coaches')
      .then(res => {
        if (!alive) return
        const coaches = Array.isArray(res?.coaches) ? res.coaches : []
        const coachUsers = Array.isArray(res?.coachUsers) ? res.coachUsers : []
        setDirectory({
          coaches: coachUsers.length || coaches.length,
          pendingProfiles: coaches.filter(c => c.status === 'pending' || c.hasPendingUpdate).length,
          published: coaches.filter(c => c.status === 'verified' && c.showInDedicatedSheet !== false).length,
        })
      })
      .catch(() => {})
    return () => { alive = false }
  }, [wantsDirectory])

  return {
    visible,
    mode: ghost ? 'ghost' : isCoach ? 'coach' : 'admin',
    coachName: ghost?.name || user?.name || '',
    specialty: ghost?.specialty || '',
    counts: overview.counts,
    alerts,
    directory,
  }
}