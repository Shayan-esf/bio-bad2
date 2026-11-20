// Getting in: the login screen, and the mobile build's first-launch connect
// choice (which the sync section of Settings reopens as a sheet).
export {
  Login,
  OnboardingQuestionnaireView,
  AppIntroOnboardingModal,
  openAppIntroOnboardingSheet,
  MobileOnboarding,
  ConnectSheet,
  CfAccessSheet,
  plainHttp,
} from '@domains/auth/index.js'
// A lazy route page: kept out of the auth barrel so it lands in its own chunk, not in the shell's.
export { default as IntroOnboardingView } from '@domains/auth/components/IntroOnboardingView.jsx'
