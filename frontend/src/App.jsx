import { useEffect, useLayoutEffect, useRef } from 'react'
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation, useNavigationType } from 'react-router-dom'
import { useStore } from './store/core/useStore.js'
import { useUI } from './store/ui/useUI.js'
import { bindUI } from './components/ui/controls.jsx'
import { setWeightDecimals } from './lib/i18n/format.js'
import { accentValue, applyAccent } from './lib/app/accent.js'
import { setLang, useLang, baseLang } from './lib/i18n/i18n.js'
import { effectiveLang } from './lib/i18n/default-lang.js'
import { setPlayOnSilent, setVibrate, setAlarmBuzzer } from './lib/app/sound.js'
import { buzzAsAlarm } from './lib/workout/rest-alert.js'
import { setNav } from './lib/app/nav.js'
import { setSystemBarsLight } from './lib/app/system-bars.js'
import { initBackButton } from './lib/app/back.js'
import { useWakeLock } from './lib/app/wakelock.js'
import { installViewportGuard } from './lib/app/viewport-guard.js'
import { installChipDrag } from './lib/app/hchips.js'
import { syncPushSubscription } from './lib/app/push.js'
import { MOBILE } from './lib/app/mobile.js'
import { loadServerExercises } from './lib/exercise/exercises.js'
import { exitWorkoutEdit, startFlow } from './sheets.jsx'
import Icon from './components/ui/Icon.jsx'
import BrandLoadingScreen from './components/ui/BrandLoadingScreen.jsx'
import TabBar from './components/app/TabBar.jsx'
import ErrorBoundary from './components/app/ErrorBoundary.jsx'
import Modals from './components/app/Modals.jsx'
import Toast from './components/app/Toast.jsx'
import SyncBanner from './components/sync/SyncBanner.jsx'
import GhostModeBanner from './components/ui/GhostModeBanner.jsx'
import ChangelogModal from './components/ui/ChangelogModal.jsx'
import WelcomeSubscriptionModal from './components/subscription/WelcomeSubscriptionModal.jsx'
import RestTimer from './components/workout/RestTimer.jsx'
import TimerFlash from './components/app/TimerFlash.jsx'
import { openDeviceLinkRedeem } from './components/auth/Passkeys.jsx'
import AccountBannedScreen from './components/auth/AccountBannedScreen.jsx'
import Login from './views/auth/Login.jsx'
import MobileOnboarding from './views/auth/MobileOnboarding.jsx'
import OnboardingQuestionnaireView from './views/auth/OnboardingQuestionnaireView.jsx'
import Home from './domains/today/views/TodayView.jsx'
import CheckIn from './views/today/CheckIn.jsx'
import Plan from './domains/plan/views/PlanView.jsx'
import RoutineEdit from './views/plan/RoutineEdit.jsx'
import Workout from './views/workout/Workout.jsx'
import Stats from './domains/stats/views/StatsView.jsx'
import History from './views/progress/History.jsx'
import Library from './domains/exercises/views/ExercisesView.jsx'
import Muscles from './views/exercises/Muscles.jsx'
import StructuralBalance from './views/progress/StructuralBalance.jsx'
import ProgressPhotos from './views/progress/ProgressPhotos.jsx'
import WeightTrend from './views/progress/WeightTrend.jsx'
import { SettingsRoute } from './views/settings/Settings.jsx'
import AdminGuard from './views/admin/AdminGuard.jsx'
import CoachChat from './views/coach/CoachChat.jsx'
import Measurements from './views/progress/Measurements.jsx'
import CoachIntake from './views/coach/CoachIntake.jsx'
import CoachSetup from './views/coach/CoachSetup.jsx'
import DailyNotesView from './views/today/DailyNotesView.jsx'
import GymMembershipView from './views/today/GymMembershipView.jsx'
import NutritionView from './views/today/NutritionView.jsx'
import DietPlanView from './views/today/DietPlanView.jsx'
import CalorieCounterView from './views/today/CalorieCounterView.jsx'
import HydrationView from './views/today/HydrationView.jsx'
import CaffeineView from './views/today/CaffeineView.jsx'
import SleepTrackerView from './views/today/SleepTrackerView.jsx'
import ReadinessDetailView from './views/today/ReadinessDetailView.jsx'
import AiAssistantView from './views/assistant/AiAssistantView.jsx'
import { AddonsMarketplaceView, AddonDetailView } from './views/addons/index.js'
import SubscriptionPlansView from './views/settings/SubscriptionPlansView.jsx' // subscription plans & upgrades
import CoachTraineesView from './views/trainer/CoachTraineesView.jsx'
import ArticlesView from './views/articles/ArticlesView.jsx'
import ArticleDetailView from './views/articles/ArticleDetailView.jsx'
import HealthView from './domains/health/views/HealthView.jsx'
import NutritionAnalyticsView from './domains/stats/views/NutritionAnalyticsView.jsx'
import ChallengesView from './domains/challenges/views/ChallengesView.jsx'
import { CharacterOnboardingView } from './domains/companion/index.js'

// last known scrollY per route, so back-navigation can put the page where it was
const scrollPositions = new Map()

bindUI(useUI)   // lets the shared controls open sheets without importing the store at module scope

// theme === 'system' follows the OS/browser preference instead of a fixed choice.
const resolveTheme = theme => theme === 'light' || theme === 'dark'
  ? theme
  : (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

function applyPrefs(theme, accent) {
  const de = document.documentElement
  de.dataset.theme = resolveTheme(theme)
  applyAccent(de, accent, de.dataset.theme)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.content = de.dataset.theme === 'light' ? '#f5f7fb' : '#09090b'
  if (MOBILE) setSystemBarsLight(de.dataset.theme === 'light')
}

function Shell() {
  const navigate = useNavigate()
  const loc = useLocation()
  const navType = useNavigationType()
  const { S, user, ready, banInfo } = useStore()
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
  useEffect(() => { loadServerExercises() }, [])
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
  // A preset key, or the user's own colour as '#rrggbb' (lib/app/accent.js), already checked.
  const accent = accentValue(S)
  useEffect(() => { applyPrefs(S.theme, accent) }, [S.theme, accent])
  // 'system' needs to react live if the OS theme flips while the app is open, not just on
  // the next mount — a fixed 'dark'/'light' choice never re-fires this since matchMedia
  // isn't consulted for those.
  useEffect(() => {
    if (S.theme !== 'system' || !window.matchMedia) return
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyPrefs(S.theme, accent)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [S.theme, accent])
  // A profile that never picked a language follows the instance default or the browser (#303) —
  // worked out here, on this device, and never written into the synced state (lib/i18n/default-lang.js).
  const config = useStore(s => s.config)
  const lang = effectiveLang(S, config)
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
  // Once per signed-in boot, hand the server this browser's push subscription again (see
  // lib/app/push.js): a subscription the instance lost is back before the next reminder is due,
  // with nobody having to visit Settings. Web only — the APK has no service worker.
  useEffect(() => {
    if (MOBILE || !user || !ready) return
    syncPushSubscription().catch(() => {})
  }, [user?.id, ready])
  // Opened from a device-link QR code (#95): once boot knows who is here, the sheet that redeems
  // it opens by itself — over the sign-in screen, or over the app for a guest or a signed-in
  // browser. Once per visit; closed, the code stays for the sign-in screen's own button.
  const linkCode = useStore(s => s.linkCode)
  const linkOffered = useRef(false)
  useEffect(() => {
    if (!ready || !linkCode || linkOffered.current) return
    linkOffered.current = true
    openDeviceLinkRedeem()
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
  const inWorkout = loc.pathname === '/workout' && !!S.active
  const isAdmin = loc.pathname.startsWith('/admin')
  const isCompanionOnboarding = loc.pathname === '/companion/onboarding' || loc.pathname === '/character-onboarding'

  useEffect(() => {
    document.body.classList.toggle('no-tabbar', inWorkout || isCompanionOnboarding)
    document.body.classList.toggle('hide-tabbar', isCompanionOnboarding)
    return () => {
      document.body.classList.remove('no-tabbar')
      document.body.classList.remove('hide-tabbar')
    }
  }, [inWorkout, isCompanionOnboarding])

  useEffect(() => {
    document.body.classList.toggle('is-admin-route', isAdmin)
    return () => document.body.classList.remove('is-admin-route')
  }, [isAdmin])

  const authed = user || isGuest
  const noTabs = inWorkout || loc.pathname === '/coach' || isAdmin || needsMobileOnboarding || isCompanionOnboarding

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
      <div id="app" className={`vfade ${isAdmin ? 'app-admin-shell' : ''}`} key={loc.pathname}>
        <ErrorBoundary>
          {!authed ? <Login /> : needsMobileOnboarding ? <MobileOnboarding /> : (
            <Routes>
              <Route path="/" element={<Navigate to="/home" replace />} />
              <Route path="/onboarding" element={<OnboardingQuestionnaireView onComplete={() => navigate('/home')} onSkip={() => navigate('/home')} />} />
              <Route path="/home" element={<Home />} />
              {/* Gym check-in — switched off in Settings, the route falls through to the
                  catch-all redirect below. */}
              {S.checkIn !== false && <Route path="/checkin" element={<CheckIn />} />}
              <Route path="/membership" element={<GymMembershipView />} />
              <Route path="/plan" element={<Plan />} />
              <Route path="/plan/r/:id" element={<RoutineEdit />} />
              <Route path="/workout" element={<Workout />} />
              <Route path="/stats" element={<Stats />} />
              <Route path="/history" element={<History />} />
              <Route path="/library" element={<Library />} />
              <Route path="/muscles" element={<Muscles />} />
              <Route path="/structural-balance" element={<StructuralBalance />} />
              <Route path="/progress-photos" element={<ProgressPhotos />} />
              <Route path="/measurements" element={<Measurements />} />
              <Route path="/weight-trend" element={<WeightTrend />} />
              <Route path="/daily-note" element={<DailyNotesView />} />
              <Route path="/nutrition" element={<NutritionView />} />
              <Route path="/diet-plan" element={<DietPlanView />} />
              <Route path="/diet" element={<Navigate to="/diet-plan" replace />} />
              <Route path="/health" element={<HealthView />} />
              <Route path="/calories" element={<CalorieCounterView />} />
              <Route path="/nutrition-analytics" element={<NutritionAnalyticsView />} />
              <Route path="/hydration" element={<HydrationView />} />
              <Route path="/caffeine" element={<CaffeineView />} />
              <Route path="/sleep" element={<SleepTrackerView />} />
              {/* Recovery & Readiness Flow (Temporarily commented out) */}
              {/* <Route path="/readiness" element={<ReadinessDetailView />} /> */}
              <Route path="/readiness" element={<Navigate to="/" replace />} />
              <Route path="/recovery" element={<Navigate to="/" replace />} />
              <Route path="/challenges" element={<ChallengesView />} />
              <Route path="/assistant" element={<AiAssistantView />} />
              <Route path="/ai" element={<Navigate to="/assistant" replace />} />
              <Route path="/marketplace" element={<AddonsMarketplaceView />} />
              <Route path="/addons" element={<AddonsMarketplaceView />} />
              <Route path="/addons/:addonId" element={<AddonDetailView />} />
              <Route path="/articles" element={<ArticlesView />} />
              <Route path="/articles/:id" element={<ArticleDetailView />} />
              <Route path="/blog" element={<Navigate to="/articles" replace />} />
              <Route path="/knowledge" element={<Navigate to="/articles" replace />} />
              <Route path="/subscription" element={<Navigate to="/settings/subscription" replace />} />
              <Route path="/subscription/plans" element={<SubscriptionPlansView />} />
              <Route path="/settings/subscription/plans" element={<SubscriptionPlansView />} />
              <Route path="/settings/marketplace" element={<AddonsMarketplaceView />} />
              <Route path="/settings/addons" element={<AddonsMarketplaceView />} />
              <Route path="/settings" element={<SettingsRoute />} />
              <Route path="/settings/:page" element={<SettingsRoute />} />
              {/* The Coach screens gate themselves on the instance config; the routes exist
                  unconditionally so a deep link from a notification lands somewhere sane
                  rather than on the catch-all. */}
              <Route path="/coach/trainees" element={<CoachTraineesView />} />
              <Route path="/trainer" element={<Navigate to="/coach/trainees" replace />} />
              <Route path="/settings/trainees" element={<Navigate to="/coach/trainees" replace />} />
              <Route path="/coach" element={<CoachChat />} />
              <Route path="/coach/intake" element={<CoachIntake />} />
              <Route path="/coach/proposal" element={<Navigate to="/coach" replace />} />
              <Route path="/coach/setup" element={<CoachSetup />} />
              <Route path="/admin" element={<AdminGuard />} />
              <Route path="/companion/onboarding" element={<CharacterOnboardingView />} />
              <Route path="/character-onboarding" element={<CharacterOnboardingView />} />
              <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
          )}
        </ErrorBoundary>
      </div>
      {/* Outside #app: the view's fade-in animates a transform, and a fixed element inside it
          would ride along with the page for the length of it. Decides for itself when to show —
          including on the sign-in screen, when the server has just ended the session. */}
      <GhostModeBanner />
      <SyncBanner />
      <ChangelogModal autoCheck />
      <WelcomeSubscriptionModal />
      {!noTabs && <TabBar onStart={startFlow} />}
      <RestTimer />
      <Modals />
      <Toast />
      <TimerFlash />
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
  return <HashRouter><Shell /></HashRouter>
}
