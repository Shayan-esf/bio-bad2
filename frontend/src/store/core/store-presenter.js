// Isolated in-memory Presenter Mode actions extracted from useStore.js.
import { registerCustom } from '@domains/exercises/lib/exercises.js'
import { EMPTY_FIRST_RUN_USER, PRESENTER_DEMO_USER } from '@app/lib/presenter.js'
import { buildPresenterState, buildEmptyPresenterState } from '@app/lib/presenterSeed.js'
import { clone, loadState } from './state.js'

export function createPresenterActions({ set, get }) {
  let presenterSnapshot = null

  return {
    presenterMode: false,
    presenterModeKind: null,
    enterPresenterMode(kind = 'sample') {
      if (get().presenterMode) return
      const curS = get().S
      const curUser = get().user
      presenterSnapshot = {
        S: clone(curS),
        user: curUser ? clone(curUser) : null,
        isGhost: get().isGhost,
        ghostAdmin: get().ghostAdmin,
        ghostReason: get().ghostReason,
      }
      const demoS = kind === 'empty' ? buildEmptyPresenterState(curS) : buildPresenterState(curS)
      registerCustom(demoS.customEx || [])
      set({
        presenterMode: true,
        presenterModeKind: kind === 'empty' ? 'empty' : 'sample',
        S: demoS,
        user: { ...(kind === 'empty' ? EMPTY_FIRST_RUN_USER : PRESENTER_DEMO_USER) },
        isGhost: false,
        ghostAdmin: null,
        ghostReason: null,
      })
    },
    exitPresenterMode() {
      if (!get().presenterMode) return
      const snap = presenterSnapshot
      presenterSnapshot = null
      const restoredS = snap?.S || loadState()
      const coachExs = Array.isArray(restoredS?.trainer?.bank)
        ? restoredS.trainer.bank.filter(item => item?.kind === 'exercise' && item?.payload?.id).map(item => item.payload)
        : []
      const assignedCoachExs = Array.isArray(restoredS?.coachExercises) ? restoredS.coachExercises : []
      registerCustom([...(restoredS.customEx || []), ...coachExs, ...assignedCoachExs])
      set({
        presenterMode: false,
        presenterModeKind: null,
        S: restoredS,
        user: snap ? snap.user : null,
        isGhost: snap ? !!snap.isGhost : false,
        ghostAdmin: snap ? snap.ghostAdmin : null,
        ghostReason: snap ? snap.ghostReason : null,
      })
    },
  }
}
