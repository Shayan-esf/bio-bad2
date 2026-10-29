import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { MOBILE } from './lib/mobile.js'
import { useStore } from '@store/core/useStore.js'
import { startMediaSync } from '@domains/media/lib/media-sync.js'
import { startNativeKeyboard } from './lib/native-keyboard.js'
import './styles/index.css'

// App.jsx restores per-route scroll itself; the browser's own attempt races it.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

createRoot(document.getElementById('root')).render(
  <StrictMode><App /></StrictMode>
)

// The photos and videos of custom exercises, in every build (the phone and the demo included):
// uploads of what the server lacks, the local clean-up, and the plan's files kept offline.
startMediaSync(useStore)

// Android 15 does not resize the page for the soft keyboard; the app says how much it covers and
// this keeps the focused field above it. Idle everywhere else.
startNativeKeyboard()

// Web & PWA: automatic version check & reload on new deploy
if (!MOBILE) {
  import('./lib/auto-update.js').then(m => m.initWebAutoUpdate()).catch(() => {})
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').then(reg => {
      reg.update().catch(() => {})
    }).catch(() => {})
    // The plan's exercise media, kept by the worker for a workout opened without a network (#281).
    // It only fetches ahead while the page runs as the installed app; a tab keeps what it has shown.
    import('@domains/media/lib/media-prefetch.js').then(m => m.startMediaPrefetch(useStore)).catch(() => {})
  }
} else {
  // Mobile (Android): auto check and install updates on start and resume
  import('./lib/update.js').then(m => m.checkAndAutoUpdateMobile().catch(() => {})).catch(() => {})
  import('./lib/mobile.js').then(m => {
    m.onAppActive(() => {
      import('./lib/update.js').then(u => u.checkAndAutoUpdateMobile().catch(() => {})).catch(() => {})
    })
  }).catch(() => {})
}
