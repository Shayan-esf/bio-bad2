import { Suspense, lazy, useEffect, useLayoutEffect, useRef } from 'react'
import UpdateGate from './components/UpdateGate.jsx'
import { HashRouter, useNavigate, useLocation, useNavigationType, Navigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { effectiveRoutineIds } from '@domains/workout/lib/history/history.js'
import { useUI } from '@store/ui/useUI.js'
import { todayISO, setWeightDecimals } from '@shared/lib/i18n/format.js'
import { setLang, useLang, baseLang, t } from '@shared/lib/i18n/i18n.js'
import { effectiveLang } from '@shared/lib/i18n/default-lang.js'
import { setPlayOnSilent, setVibrate, setAlarmBuzzer } from './lib/sound.js'
import { buzzAsAlarm } from '@domains/workout/lib/rest-alert.js'
import { setNav } from './lib/nav.js'
import { initBackButton } from './lib/back.js'
import { useWakeLock } from './lib/wakelock.js'
import { installViewportGuard } from './lib/viewport-guard.js'
import { installChipDrag } from './lib/hchips.js'
import { installTabSwipe } from './lib/tab-swipe.js'
import { syncPushSubscription } from './lib/push.js'
import { MOBILE, SERVER_URL, snoozeWorkoutReminder, syncReminder } from './lib/mobile.js'
import { appBase } from '@shared/api/app-base.js'
import { initAnalytics, resolveAnalyticsHost, trackPageView, identifyUser, resetAnalytics } from '@shared/lib/analytics.js'
import { AndroidPush, isAndroidPush, notificationRoute, reportAndroidPush, syncAndroidPush, uploadPushReceipts } from './lib/android-push.js'
import { loadSampleGym } from '@domains/membership/lib/sample-gym.js'
// Lazy-load the sheets registry so initial startup avoids eagerly pulling all domain sheets (W01).
const loadSheets = () => import('./sheets.jsx')
const beginWorkout = (...args) => loadSheets().then(m => m.beginWorkout(...args))
const exitWorkoutEdit = (...args) => loadSheets().then(m => m.exitWorkoutEdit(...args))
const startFlow = (...args) => loadSheets().then(m => m.startFlow(...args))
import BrandLoadingScreen from '@shared/ui/BrandLoadingScreen.jsx'
import TabBar from './components/TabBar.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import Modals from './components/Modals.jsx'
import Toast from './components/Toast.jsx'
import MedicationReminderBanner from './components/MedicationReminderBanner.jsx'
import SyncBanner from '@domains/sync/components/SyncBanner.jsx'
import GhostModeBanner from '@shared/ui/GhostModeBanner.jsx'
import ChangelogModal from '@shared/ui/ChangelogModal.jsx'
import RestTimer from '@domains/workout/components/RestTimer.jsx'
import ActiveWorkoutBar from '@domains/workout/components/ActiveWorkoutBar.jsx'
import RestGlowOverlay from '@domains/workout/components/RestGlowOverlay.jsx'
import TimerFlash from './components/TimerFlash.jsx'
import PresenterModePill from './components/PresenterModePill.jsx'
import { isLocalhost } from './lib/dev-auth.js'
import {
  isAppIntroPending,
  isQuestionnairePending,
  clearQuestionnairePending,
} from '@domains/auth/lib/first-run.js'
import AccountBannedScreen from '@domains/auth/components/AccountBannedScreen.jsx'
import Login from '@views/auth/Login.jsx'
import MobileOnboarding from '@views/auth/MobileOnboarding.jsx'
import ThemeProvider from './providers/theme.jsx'
import AppRoutes from './routes.jsx'

// Lazy, not static: this offer waits for 20s of browsing and several screens before it may show, while
// its file pulls the weight barrel, the body-analysis sheet and the stats barrel into the shell's
// chunk — 69 modules the first paint never needs.
const WelcomeSubscriptionModal = lazy(() => import('@domains/subscription/components/WelcomeSubscriptionModal.jsx'))

// last known scrollY per route, so back-navigation can put the page where it was
const scrollPositions = new Map()

// Isolated zero-DOM bridge so per-second restTimer.left ticks never re-render Shell
// or flood the native Capacitor bridge with identical live-workout payloads.
function LiveWorkoutBridge({ ready, lang }) {
  const activeWorkout = useStore(s => s.S?.active)
  const restEndsAt = useUI(s => s.timer?.endsAt || 0)
  const restPaused = useUI(s => Boolean(s.timer?.paused))

  useEffect(() => {
    if (!MOBILE || !ready) return undefined
    let active = true
    const rest = restEndsAt ? { endsAt: restEndsAt, paused: restPaused } : null
    import('@domains/workout/lib/live-workout.js').then(m => {
      if (!active) return
      m.syncLiveWorkout(activeWorkout, rest, lang).catch(() => {})
    }).catch(() => {})
    return () => { active = false }
  }, [activeWorkout, restEndsAt, restPaused, lang, ready])

  return null
}

function Shell() {
  const navigate = useNavigate()
  const loc = useLocation()
  const navType = useNavigationType()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const ready = useStore(s => s.ready)
  const banInfo = useStore(s => s.banInfo)
  const presenterMode = useStore(s => s.presenterMode)
  // Quick keyboard shortcut (Alt+Shift+P) to toggle Lite Presenter Mode for admins/localhost
  useEffect(() => {
    const onKeyDown = e => {
      if (e.altKey && e.shiftKey && (e.key === 'P' || e.key === 'p')) {
        const st = useStore.getState()
        if (st.presenterMode || st.user?.admin || isLocalhost()) {
          e.preventDefault()
          st.togglePresenterMode()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
  const isAssistantRoute = loc.pathname.replace(/\/+$/, '') === '/assistant'
  const isProfileRoute = loc.pathname.replace(/\/+$/, '') === '/profile'
  // iOS: whether timer sounds get past the ring/silent switch (Settings → Sounds). Page-level,
  // so it is applied here on load and on change rather than at each beep.
  useEffect(() => { setPlayOnSilent(!!S.soundOnSilent) }, [S.soundOnSilent])
  // Settings → Vibrate, the same way: one page-level switch rather than a check at each buzz.
  useEffect(() => { setVibrate(S.vibrate !== false) }, [S.vibrate])
  // Android app: "Vibrate when the phone is on silent" sends the end-of-rest buzz through the
  // native side as an alarm (#375). buzzAsAlarm answers false off Android, so iOS buzzes as before.
  useEffect(() => { setAlarmBuzzer(MOBILE && S.vibrate !== false && S.vibrateOnSilent ? buzzAsAlarm : null) }, [S.vibrate, S.vibrateOnSilent])
  const isGuest = useStore(s => s.isGuest())
  const needsMobileOnboarding = useStore(s => s.needsMobileOnboarding)
  const langV = useLang()   // re-renders the whole shell when the language (pack) changes
  useEffect(() => {
    import('@domains/exercises/lib/exercises.js').then(m => m.loadServerExercises()).catch(() => {})
  }, [])
  useEffect(() => { loadSampleGym() }, [])
  useEffect(() => { setNav(navigate) }, [navigate])
  const lastEditPath = useRef(loc.pathname)
  // Any in-app route exit, browser back included, returns to the persisted draft and asks for a
  // save decision. Reload needs no prompt because the draft itself is already in local storage.
  useEffect(() => {
    const previous = lastEditPath.current
    lastEditPath.current = loc.pathname
    // The live store, not this render's S: a save that just closed the editor may not have
    // reached this render yet, and asking again would offer to delete the workout it saved.
    if (previous !== '/workout' || !useStore.getState().S.active?.editingWorkoutId || loc.pathname === '/workout') return
    const destination = loc.pathname + loc.search
    navigate('/workout', { replace: true })
    exitWorkoutEdit(() => navigate(destination, { replace: true }))
  }, [loc.pathname, loc.search, S.active?.editingWorkoutId, navigate])
  // A profile that never picked a language follows the instance default or the browser (#303) —
  // worked out here, on this device, and never written into the synced state (lib/i18n/default-lang.js).
  const config = useStore(s => s.config)
  const lang = effectiveLang(S, config)
  const prevAnalyticsUid = useRef(null)
  useEffect(() => {
    if (presenterMode) return
    const key = config?.analytics?.key || import.meta.env.VITE_POSTHOG_KEY || ''
    if (!key) return
    const rawHost = config?.analytics?.host || import.meta.env.VITE_POSTHOG_HOST || '/api/analytics'
    const host = resolveAnalyticsHost(rawHost, { appBase: appBase(), serverUrl: SERVER_URL, mobile: MOBILE })
    initAnalytics({
      key,
      host,
      uiHost: config?.analytics?.uiHost || import.meta.env.VITE_POSTHOG_UI_HOST,
      platform: MOBILE ? 'mobile' : 'web',
    })
  }, [config?.analytics?.key, config?.analytics?.host, config?.analytics?.uiHost, presenterMode])
  useEffect(() => {
    if (presenterMode) return
    trackPageView(loc.pathname, { lang: baseLang(lang) })
  }, [loc.pathname, lang, presenterMode])
  useEffect(() => {
    if (presenterMode) return
    if (user?.id) {
      prevAnalyticsUid.current = user.id
      identifyUser(user, { lang: baseLang(lang), platform: MOBILE ? 'mobile' : 'web' })
    } else if (prevAnalyticsUid.current) {
      prevAnalyticsUid.current = null
      resetAnalytics()
    }
  }, [user, lang, presenterMode])
  useEffect(() => { setLang(lang, S.enParens?.[baseLang(lang)] ?? (baseLang(lang) === 'fa' ? false : true), S.enOnly?.[baseLang(lang)] === true) }, [lang, S.enParens, S.enOnly])
  // Same shape as the language: a module-level display setting, pushed when it changes (#139).
  useEffect(() => { setWeightDecimals(S.wdec) }, [S.wdec])
  useEffect(() => { document.documentElement.lang = lang }, [langV, lang])
  // Forward navigation starts at the top; going back lands where you left off.
  // The position is recorded from scroll events rather than read at route
  // change, because by then a shorter page may already have clamped it.
  const pathRef = useRef(null)
  // iOS leaves the page displaced after the keyboard goes away (see lib/app/viewport-guard.js).
  useEffect(() => installViewportGuard(), [])
  // Click-drag a horizontal chip strip to scroll it sideways (lib/app/hchips.js) — on a desktop
  // browser there's otherwise no way to reach the filters past the edge.
  useEffect(() => installChipDrag(), [])
  // Swipe horizontally to switch between main navigation tabs
  useEffect(() => installTabSwipe({ getPath: () => pathRef.current || loc.pathname }), [])
  // Once per signed-in boot, hand the server this browser's push subscription again (see
  // lib/app/push.js): a subscription the instance lost is back before the next reminder is due,
  // with nobody having to visit Settings. Web only — the APK has no service worker.
  useEffect(() => {
    if (MOBILE || !user || !ready) return
    syncPushSubscription().catch(() => {})
  }, [user?.id, ready])
  const androidPrefs = JSON.stringify(S.androidPush || {})
  useEffect(() => {
    if (!MOBILE || !ready || !isAndroidPush()) return
    const sync = () => syncAndroidPush(user?.id, JSON.parse(androidPrefs), baseLang(lang) === 'fa')
    sync()
    const resume = () => { if (document.visibilityState === 'visible') sync() }
    document.addEventListener('visibilitychange', resume)
    return () => document.removeEventListener('visibilitychange', resume)
  }, [ready, user?.id, androidPrefs, lang])
  useEffect(() => {
    if (!MOBILE || !ready || !user || !isAndroidPush()) return
    let active = true
    const openRoute = value => {
      const route = notificationRoute(value)
      if (active && route) navigate(route)
    }
    const takePush = () => AndroidPush.takeRoute({ account: String(user.id) }).then(({ route }) => {
      if (!active) return
      openRoute(route)
      void uploadPushReceipts(user.id)
    }).catch(() => {})
    const onVisible = () => { if (!document.hidden && active) void uploadPushReceipts(user.id) }
    document.addEventListener('visibilitychange', onVisible)
    const handleLocal = async ({ notification, actionId }) => {
      if (!active) return
      const extra = notification?.extra
      const date = extra?.workoutDate
      if (!date) return openRoute(extra?.route)
      const tag = 'workout-' + date
      const S = useStore.getState().S
      const planned = date === todayISO() && !S.active && !S.workouts?.some(w => w?.d === date)
        ? effectiveRoutineIds(S, date) : []
      const events = [{ tag, event: 'opened' }]
      if (actionId === 'workout-open' && planned.length) {
        beginWorkout(planned)
        if (useStore.getState().S.active) events.push({ tag, event: 'started' })
      } else if (actionId === 'workout-snooze' && planned.length && S.reminder?.on) {
        const ok = snoozeWorkoutReminder(S) && await syncReminder(S)
        if (ok) events.push({ tag, event: 'snoozed' })
        const fa = baseLang(document.documentElement.lang) === 'fa'
        useUI.getState().toast(fa
          ? (ok ? 'یادآوری تا ۳۰ دقیقه عقب افتاد.' : 'یادآوری در این ساعت قابل زمان‌بندی نیست.')
          : (ok ? 'Reminder postponed for 30 minutes.' : 'The reminder cannot be scheduled at this time.'))
      } else navigate(S.active ? '/workout' : '/home')
      void reportAndroidPush(events)
    }
    const pushListener = AndroidPush.addListener('notificationTap', takePush).catch(() => null)
    const localListener = import('@capacitor/local-notifications').then(({ LocalNotifications }) =>
      LocalNotifications.addListener('localNotificationActionPerformed', handleLocal)
    ).catch(() => null)
    takePush()
    return () => {
      active = false
      document.removeEventListener('visibilitychange', onVisible)
      pushListener.then(handle => handle?.remove()).catch(() => {})
      localListener.then(handle => handle?.remove()).catch(() => {})
    }
  }, [ready, user?.id, navigate])
  // Opened from a device-link QR code (#95): once boot knows who is here, the sheet that redeems
  // it opens by itself — over the sign-in screen, or over the app for a guest or a signed-in
  // browser. Once per visit; closed, the code stays for the sign-in screen's own button.
  const linkCode = useStore(s => s.linkCode)
  const linkOffered = useRef(false)
  useEffect(() => {
    if (!ready || !linkCode || linkOffered.current) return
    let active = true
    import('@domains/auth/index.js').then(({ openDeviceLinkRedeem }) => {
      if (!active) return
      linkOffered.current = true
      openDeviceLinkRedeem()
    }).catch(() => {
      if (active) useUI.getState().toast(t('Something went wrong'))
    })
    return () => { active = false }
  }, [ready, linkCode])
  useEffect(() => {
    const onScroll = () => {
      // Modals pins the body while a sheet is open; scrollY is 0 then, not a position.
      if (document.body.style.position === 'fixed') return
      scrollPositions.set(pathRef.current, window.scrollY)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useLayoutEffect(() => {
    const first = pathRef.current === null
    const samePath = pathRef.current === loc.pathname
    pathRef.current = loc.pathname
    // A fresh load arrives as a POP with nothing remembered. It goes to the top like any new
    // route — now, not a frame later: that frame landed on top of a scroll a view made on mount
    // (the superset card centring its row, views/workout/Workout.jsx), and a smooth scroll cut off by a
    // scrollTo is simply gone.
    if (navType !== 'POP' || first) { window.scrollTo(0, 0); return }
    // A POP that stays on the route we are on is not a back-navigation: it is the history
    // entry a sheet pushed (Modals.jsx, #63) being unwound as the sheet closes. Nothing new
    // mounted, Modals puts the page back where it was itself, and a view that scrolled on
    // purpose because the sheet closed — the workout list going to the current exercise after
    // ⋯ → Layout → List (#224) — must not be dragged back to a position recorded before that
    // scroll's event had even been dispatched.
    if (samePath) return
    const y = scrollPositions.get(loc.pathname) || 0
    // the restored view needs a layout pass before it is tall enough to scroll to y
    const frame = window.requestAnimationFrame(() => window.scrollTo(0, y))
    return () => window.cancelAnimationFrame(frame)
  }, [loc.pathname, navType])
  // bound to the workout, not to the route — checking Stats mid-session keeps the screen on
  useWakeLock(!!S.active && !S.active.editingWorkoutId && S.keepAwake !== false)
  // A running workout has the whole screen (v1.3.11): no tab bar, and the rest bar docks to the
  // bottom edge in its place. Its header's ⌄ goes back to the app, where the tab bar's Resume
  // brings it back.
  const inWorkout = loc.pathname.replace(/\/+$/, '') === '/workout' && !!S.active
  const isAdmin = loc.pathname.startsWith('/admin')
  const isCoach = loc.pathname.startsWith('/coach') || loc.pathname === '/trainer' || loc.pathname === '/settings/trainees'
  const isCoachPanelRoute = loc.pathname === '/coach/trainees' || loc.pathname === '/trainer' || loc.pathname === '/settings/trainees'
  const isGym = loc.pathname.startsWith('/gym-portal') || loc.pathname.startsWith('/gym')
  const isPanel = isAdmin || isCoach || isGym
  const isCompanionOnboarding = loc.pathname === '/companion/onboarding' || loc.pathname === '/character-onboarding'
  // The first-run tour is a page of its own (`/welcome`), with no tab bar over it; a new account
  // owes it once, and the marker is cleared when the tour is finished or skipped.
  const isIntroView = loc.pathname === '/welcome'
  const introPending = !!user && isAppIntroPending(user.id)
  const questionnaireDone = Boolean(S?.profile?.quickAnalysisDone || S?.profile?.fullAnalysisDone || S?.profile?.deepProfileDone)
  const questionnairePending = !!user && !isGuest && ready && !needsMobileOnboarding && !presenterMode && !introPending && !isIntroView && !isPanel && !isCompanionOnboarding && isQuestionnairePending(user.id) && !questionnaireDone
  const hasMandatoryQuestionnaireSheet = useUI(s => s.sheets.some(sh => sh.cls === 'mandatory-questionnaire-sheet'))

  useEffect(() => {
    if (user?.id && questionnaireDone && isQuestionnairePending(user.id)) {
      clearQuestionnairePending(user.id)
    }
  }, [user?.id, questionnaireDone])

  useEffect(() => {
    if (!questionnairePending || hasMandatoryQuestionnaireSheet) return undefined
    let active = true
    import('@domains/weight/index.js')
      .then(({ openMandatoryQuestionnaireSheet }) => {
        if (!active) return
        openMandatoryQuestionnaireSheet({
          onComplete: () => clearQuestionnairePending(user?.id),
        })
      })
      .catch(() => {})
    return () => { active = false }
  }, [questionnairePending, hasMandatoryQuestionnaireSheet, user?.id])
  // Video course detail: immersive page with its own fixed StartBar, so the bottom tab bar is hidden.
  const isVideoCourseDetail = loc.pathname.startsWith('/video-courses/') && loc.pathname !== '/video-courses'
  const isArticleDetail = loc.pathname.startsWith('/articles/') && loc.pathname !== '/articles'
  const isFullScreenDetail = /^\/(pain-relief|home-programs|recipes)\/[^/]+\/?$/.test(loc.pathname)

  useEffect(() => {
    document.body.classList.toggle('no-tabbar', inWorkout || isCompanionOnboarding || isPanel || isVideoCourseDetail || isArticleDetail || isFullScreenDetail || isIntroView)
    document.body.classList.toggle('hide-tabbar', inWorkout || isCompanionOnboarding || isPanel || isFullScreenDetail || isIntroView)
    // The tour is the one page that grows past the phone column on a desktop canvas
    // (app/styles/index.css). Scoped to the body so the rule cannot leak to other pages.
    document.body.classList.toggle('is-intro-route', isIntroView)
    return () => {
      document.body.classList.remove('no-tabbar')
      document.body.classList.remove('hide-tabbar')
      document.body.classList.remove('is-intro-route')
    }
  }, [inWorkout, isCompanionOnboarding, isPanel, isVideoCourseDetail, isArticleDetail, isFullScreenDetail, isIntroView])

  useEffect(() => {
    document.body.classList.toggle('is-admin-route', isAdmin)
    return () => document.body.classList.remove('is-admin-route')
  }, [isAdmin])

  useEffect(() => {
    document.body.classList.toggle('is-coach-panel', isCoachPanelRoute)
    return () => document.body.classList.remove('is-coach-panel')
  }, [isCoachPanelRoute])

  // Native deep-link from Home Screen Widgets, Quick Settings Tiles, and Launcher Shortcuts
  useEffect(() => {
    if (!ready) return
    const onOpenRoute = e => {
      const target = e?.detail?.route ?? window.biopadPendingRoute
      delete window.biopadPendingRoute
      if (target === '/widget/meal') {
        return navigate('/calories', { state: { openFoodEntry: true } })
      }
      if (target === '/widget/today') {
        const current = useStore.getState().S
        if (current.active) return navigate('/workout')
        const date = todayISO()
        if (current.workouts?.some(w => w.d === date)) return navigate('/history')
        const ids = effectiveRoutineIds(current, date)
        return ids.length ? startFlow(ids) : navigate('/plan')
      }
      if (typeof target === 'string' && target.startsWith('/')) navigate(target)
    }
    window.addEventListener('biopad:open-route', onOpenRoute)
    if (window.biopadPendingRoute) onOpenRoute()
    return () => window.removeEventListener('biopad:open-route', onOpenRoute)
  }, [navigate, ready])

  const widgetLaunchHandled = useRef(false)
  useEffect(() => {
    if (!MOBILE || !ready) return undefined
    let live = true
    let listener
    const openWidgetUrl = ({ url } = {}) => {
      if (!live || !url) return
      try {
        const link = new URL(url)
        if (link.protocol !== 'biopad:') return
        if (['calories', 'fasting'].includes(link.hostname)) navigate('/' + link.hostname)
        if (['today', 'meal'].includes(link.hostname)) {
          window.dispatchEvent(new CustomEvent('biopad:open-route', { detail: { route: '/widget/' + link.hostname } }))
        }
      } catch { /* Ignore unrelated malformed links. */ }
    }
    import('@capacitor/app').then(async ({ App }) => {
      listener = await App.addListener('appUrlOpen', openWidgetUrl)
      if (!live) { await listener.remove(); return }
      if (!widgetLaunchHandled.current) {
        const launch = await App.getLaunchUrl()
        if (!live) return
        widgetLaunchHandled.current = true
        openWidgetUrl(launch)
      }
    }).catch(() => {})
    return () => { live = false; listener?.remove() }
  }, [ready, navigate])

  // Flush on background before the WebView suspends its debounced timers.
  useEffect(() => {
    if (!MOBILE || !ready) return undefined
    let active = true
    let timer
    let refresh
    import('@domains/widgets/platform/widgets-bridge.js').then(m => {
      if (!active) return
      const publish = immediate => {
        const current = useStore.getState().S
        m.syncHomeWidgets(current, { immediate }).catch(() => {})
        m.syncQuickTiles(current).catch(() => {})
      }
      refresh = async () => {
        if (document.hidden) return publish(true)
        await m.drainPendingWidgetLogs(useStore.getState().update)
        if (active) publish(true)
      }
      document.addEventListener('visibilitychange', refresh)
      let day = new Date().toDateString()
      timer = setInterval(() => {
        const current = useStore.getState().S
        const next = new Date().toDateString()
        if (!document.hidden && (day !== next || current.fasting?.startTime)) {
          day = next
          publish(false)
        }
      }, 60000)
      refresh()
    }).catch(() => {})
    return () => {
      active = false
      clearInterval(timer)
      if (refresh) document.removeEventListener('visibilitychange', refresh)
    }
  }, [ready])

  useEffect(() => {
    if (!MOBILE || !ready) return undefined
    let active = true
    import('@domains/widgets/platform/widgets-bridge.js').then(m => {
      if (!active) return
      m.syncHomeWidgets(S, { immediate: document.hidden }).catch(() => {})
      m.syncQuickTiles(S).catch(() => {})
    }).catch(() => {})
    return () => { active = false }
  }, [S, ready])

  // Handle lock-screen action buttons from Android LiveWorkoutNotifier
  useEffect(() => {
    if (!MOBILE) return undefined
    let unbind = () => {}
    let cancelled = false
    import('@domains/workout/lib/live-workout.js').then(m => {
      if (cancelled) return
      unbind = m.bindLiveWorkoutActions(ev => {
        const id = ev?.id
        const ui = useUI.getState()
        if (id === 'skip_rest') ui.stopRest()
        else if (id === 'plus_15') ui.addRest(15)
        else if (id === 'pause') ui.pauseRest()
        else if (id === 'resume') ui.resumeRest()
      })
    }).catch(() => {})
    return () => { cancelled = true; unbind() }
  }, [])

  const authed = user || isGuest
  const noTabs = inWorkout || isPanel || needsMobileOnboarding || isCompanionOnboarding || isVideoCourseDetail || isArticleDetail || isFullScreenDetail || isIntroView || isAssistantRoute

  if (banInfo?.isBanned) {
    return (
      <div id="app" className="vfade">
        <AccountBannedScreen />
        <Toast />
      </div>
    )
  }

  if (!ready && !authed) {
    return <BrandLoadingScreen message="در حال همگام‌سازی و راه‌اندازی اپلیکیشن..." />
  }

  return (
    <>
      {/* keyed on the route: a view that throws is contained, and switching tabs
          re-mounts the boundary, so the tab bar is always a way out */}
      <div id="app" className={`vfade ${isAdmin ? 'app-admin-shell' : ''} ${isAssistantRoute && authed && !needsMobileOnboarding && !introPending ? 'app-assistant-shell' : ''} ${isProfileRoute ? 'app-profile-shell' : ''}`} key={loc.pathname}>
        <ErrorBoundary>
          {!authed ? <Login /> : needsMobileOnboarding ? <MobileOnboarding /> : introPending && !isIntroView ? <Navigate to="/welcome" replace /> : <AppRoutes />}
        </ErrorBoundary>
      </div>
      {/* Outside #app: the view's fade-in animates a transform, and a fixed element inside it
          would ride along with the page for the length of it. Decides for itself when to show —
          including on the sign-in screen, when the server has just ended the session. */}
      {!presenterMode && <GhostModeBanner />}
      <SyncBanner />
      {!presenterMode && <ChangelogModal autoCheck={!!user && !needsMobileOnboarding && !introPending && !isIntroView && !questionnairePending && loc.pathname !== '/onboarding' && !isCompanionOnboarding && !inWorkout && !isPanel} />}
      {!presenterMode && <Suspense fallback={null}><WelcomeSubscriptionModal /></Suspense>}
      {!noTabs && <ActiveWorkoutBar />}
      {!noTabs && <TabBar onStart={startFlow} />}
      <PresenterModePill />
      {!inWorkout && <RestTimer />}
      <Modals />
      <MedicationReminderBanner disabled={!authed || inWorkout || isPanel || isIntroView || presenterMode} />
      <Toast />
      <TimerFlash />
      <RestGlowOverlay />
      {MOBILE && <LiveWorkoutBridge ready={ready} lang={lang} />}
    </>
  )
}

export default function App() {
  const boot = useStore(s => s.boot)
  useEffect(() => { boot() }, [boot])
  // Android system back — sheet, then page, then press-again-to-exit (see lib/app/back.js)
  useEffect(() => {
    let stop = null, gone = false
    initBackButton().then(fn => { if (gone) fn(); else stop = fn })
    return () => { gone = true; stop?.() }
  }, [])
  return <HashRouter><ThemeProvider><Shell /><UpdateGate /></ThemeProvider></HashRouter>
}
