import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { effectiveRoutineIds, effectiveRoutines } from '@domains/workout/lib/history/history.js'
import { completedWorkoutAt } from '@domains/workout/lib/finish-workout.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import Elapsed from '@shared/ui/Elapsed.jsx'
import { useConnectionTrouble } from '@domains/sync/components/SyncBanner.jsx'
import { useUI } from '@store/ui/useUI.js'
import { preloadRoute, preloadCoreRoutes } from '../routes.jsx'

// Module scope, not TabBar's render body. Declared inside it, `Tab` was a new function on every
// render, so React saw a different component type each time and threw the button away and built a
// fresh one — on a bar that is fixed on screen, and once a second for the whole of a rest. The
// state it took with it is the DOM node itself: focus, the :active tint, any in-flight transition.
function Tab({ active, icon, label, onClick, onPrefetch, dot }) {
  return (
    <button
      className={active ? 'on' : ''}
      onClick={onClick}
      onPointerEnter={onPrefetch}
      onTouchStart={onPrefetch}
      onFocus={onPrefetch}
      aria-label={dot ? label + ', ' + t('Connection problem') : undefined}
    >
      <span className="tab-ic"><Icon name={icon} />{dot && <span className="tab-dot" aria-hidden="true" />}</span><span>{label}</span>
    </button>
  )
}

export default function TabBar({ onStart }) {
  const nav = useNavigate()
  const loc = useLocation()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const isGuest = useStore(s => s.isGuest())
  // With the connection banner switched off, a sync problem shows as a dot on Home, the tab
  // Settings lives under (#369, #330).
  const trouble = useConnectionTrouble()
  const openSheet = useUI(s => s.openSheet)
  useEffect(() => {
    if (!user && !isGuest) return undefined
    return preloadCoreRoutes()
  }, [user, isGuest])
  if (!user && !isGuest) return null

  const isPanel = loc.pathname.startsWith('/admin') ||
    loc.pathname.startsWith('/coach') ||
    loc.pathname === '/trainer' ||
    loc.pathname === '/settings/trainees' ||
    loc.pathname.startsWith('/gym-portal') ||
    loc.pathname.startsWith('/gym')
  if (isPanel) return null

  const cur = loc.pathname.split('/')[1] || 'home'
  if (cur === 'workout' && !!S.active) return null
  const isProductDetail = loc.pathname.startsWith('/shop/') && loc.pathname !== '/shop/orders'
  if (isProductDetail) return null
  const on = k =>
    cur === k ||
    ((cur === 'history' || cur === 'structural-balance' || cur === 'workout-burn' || cur === 'weight-trend' || cur === 'measurements' || cur === 'progress-photos') && k === 'stats') ||
    ((cur === 'settings' || cur === 'daily-note' || cur === 'streak' || cur === 'profile' || cur === 'notifications') && k === 'home') ||
    (cur === 'muscles' && k === 'library') ||
    ((cur === 'sleep' || cur === 'readiness' || cur === 'steps' || cur === 'heart' || cur === 'blood-oxygen' || cur === 'skin-temperature' || cur === 'fat-burn' || cur === 'womens') && k === 'health')

  const running = !!S.active && cur !== 'workout' && !S.active.editingWorkoutId && !S.active.backfill && S.active.start > 0
  const workoutClockEnd = running ? completedWorkoutAt(S.active) ?? S.active.pausedAt : undefined
  const startWorkout = () => {
    if (!S.active) {
      // A weekday can hold several routines; start the combined session if any of them has
      // exercises, otherwise fall through to the picker.
      if (effectiveRoutines(S, todayISO()).some(r => r.ex.length)) { onStart(effectiveRoutineIds(S, todayISO())); return }
    }
    nav('/workout')
  }

  const handleAssistantClick = (e) => {
    e?.preventDefault?.()
    e?.stopPropagation?.()
    nav('/assistant', { state: { fresh: Date.now() } })
    try {
      if (typeof window !== 'undefined' && window.location.hash !== '#/assistant') {
        window.location.hash = '#/assistant'
      }
    } catch {}
  }

  return (
    <nav id="tabbar">
      <div className="tabbar-dock-bg" aria-hidden="true" />
      <Tab active={on('home')} icon="today" label={t('Home')} dot={trouble} onPrefetch={() => preloadRoute('/home')} onClick={() => nav('/home')} />
      <Tab active={on('plan')} icon="calendar" label={t('Plan')} onPrefetch={() => preloadRoute('/plan')} onClick={() => nav('/plan')} />
      {/* Smart Assistant button replacing play button */}
      <button
        type="button"
        className={'start' + (cur === 'assistant' ? ' on' : '') + (S.active ? ' rec' : '')}
        onClick={handleAssistantClick}
        onPointerEnter={() => preloadRoute('/assistant')}
        onTouchStart={() => preloadRoute('/assistant')}
        onFocus={() => preloadRoute('/assistant')}
        aria-label={running ? t('Resume') : t('Smart Assistant')}
      >
        <span
          className={`cir relative ${S.active ? 'is-active-workout' : ''}`}
          onClick={handleAssistantClick}
        >
          {S.active ? (
            <>
              <Icon name="dumbbell" className="tab-dumbbell-icn" />
             
              <span className="tab-ai-radar-ring" aria-hidden="true" />
            </>
          ) : (
            <Icon name="sparkles" />
          )}
        </span>
        {running ? <span className="tab-time"><Elapsed start={S.active.start} end={workoutClockEnd} showHours /></span>
          : <span>{t('Smart Assistant')}</span>}
      </button>
      <Tab active={on('health')} icon="heart" label={t('Health')} onPrefetch={() => preloadRoute('/health')} onClick={() => nav('/health')} />
      <Tab active={on('stats')} icon="chart" label={t('Stats')} onPrefetch={() => preloadRoute('/stats')} onClick={() => nav('/stats')} />
      <Tab active={on('library')} icon="dumbbell" label={t('Exercises')} onPrefetch={() => preloadRoute('/library')} onClick={() => nav('/library')} />
    </nav>
  )
}
