// The app shell: what App.jsx mounts around the route — the tab bar, the bottom-sheet host,
// the one toast, the timer's screen flash and the last-line error boundary.
//
// Files inside components/ never import this barrel; only code outside components/ does:
//
//   import { TabBar, Modals } from '../components/app'
export { default as TabBar } from './TabBar.jsx'
export { default as Toast } from './Toast.jsx'
export { default as TimerFlash } from './TimerFlash.jsx'
export { default as Modals, afterScrollRestore, scrollRestorePending } from './Modals.jsx'
export { default as ErrorBoundary } from './ErrorBoundary.jsx'
