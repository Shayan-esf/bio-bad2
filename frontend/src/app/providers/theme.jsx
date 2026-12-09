import { useEffect } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { bindUI } from '@shared/ui/controls.jsx'
import { accentValue, applyAccent } from '../lib/accent.js'
import {
  applyThemePack,
  DEFAULT_THEME_OPTIONS,
  DEFAULT_THEME_PACK,
  resolveTheme,
  resolveThemeOptions,
  resolveThemePackId,
} from '../lib/theme-registry.js'
import { setSystemBarsLight } from '../lib/system-bars.js'
import { MOBILE } from '../lib/mobile.js'

bindUI(useUI)   // lets the shared controls open sheets without importing the store at module scope

export { resolveTheme }

export function applyPrefs(theme, accent, themePack = DEFAULT_THEME_PACK, themeOptions = DEFAULT_THEME_OPTIONS) {
  const de = document.documentElement
  const resolvedMode = resolveTheme(theme)
  de.dataset.theme = resolvedMode
  const pack = applyThemePack(de, themePack, resolvedMode, themeOptions)
  applyAccent(de, accent, resolvedMode)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.content = pack?.metaThemeColor?.[resolvedMode]
      || (resolvedMode === 'light' ? '#f5f7fb' : '#09090b')
  }
  if (MOBILE) setSystemBarsLight(resolvedMode === 'light')
}

/** Puts the chosen theme mode, theme pack, display options, and accent on the page root. */
export default function ThemeProvider({ children }) {
  const S = useStore(s => s.S)
  // A preset key, or the user's own colour as '#rrggbb' (lib/app/accent.js), already checked.
  const accent = accentValue(S)
  const themePack = resolveThemePackId(S)
  const opts = resolveThemeOptions(S)
  const optsKey = `${opts.radius}:${opts.density}:${opts.surface}:${opts.reducedMotion}`

  useEffect(() => {
    applyPrefs(S.theme, accent, themePack, opts)
  }, [S.theme, accent, themePack, optsKey])

  // 'system' needs to react live if the OS theme flips while the app is open.
  useEffect(() => {
    if (S.theme !== 'system' || !window.matchMedia) return
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyPrefs(S.theme, accent, themePack, opts)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [S.theme, accent, themePack, optsKey])

  return children
}
