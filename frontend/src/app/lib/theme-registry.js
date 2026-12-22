// Extensible App Theme Pack Registry & Display Options Infrastructure
//
// Separation of concerns:
// - `S.theme` ('light' | 'dark' | 'system') controls the color scheme mode (`html[data-theme]`).
//   Tailwind v4's `@custom-variant dark` tracks `[data-theme="dark"]`, so every `dark:` utility
//   stays synchronized automatically.
// - `S.themePack` selects the active app theme (`html[data-theme-pack]`).
//   Currently only `biopad-classic` is active; future theme packs are registered as `coming_soon`
//   placeholders so the UI & infrastructure are ready without shipping unfinished themes or backend APIs.
// - `S.themeOptions` holds structural theme preferences (`radius`, `density`, `surface`, `reducedMotion`)
//   reflected onto `<html>` data attributes so future themes can style against them cleanly.
// - `S.accent` / `S.accentCustom` controls the interactive accent color (`html[data-accent]`).

import { DEFAULT_ACCENT } from './accent.js'
import { ACCENTS } from '@shared/lib/i18n/format.js'

export const DEFAULT_THEME_PACK = 'biopad-classic'

export const DEFAULT_THEME_OPTIONS = {
  radius: 'default',     // 'sharp' | 'default' | 'rounded'
  density: 'comfortable', // 'compact' | 'comfortable' | 'spacious'
  surface: 'glass',      // 'glass' | 'solid' | 'minimal'
  reducedMotion: false,
}

const VALID_RADIUS = new Set(['sharp', 'default', 'rounded'])
const VALID_DENSITY = new Set(['compact', 'comfortable', 'spacious'])
const VALID_SURFACE = new Set(['glass', 'solid', 'minimal'])

/** Resolve 'light' | 'dark' | 'system' into a concrete 'light' | 'dark' mode. */
export const resolveTheme = theme => theme === 'light' || theme === 'dark'
  ? theme
  : (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

const PACK_ID_RE = /^[a-z][a-z0-9-]{0,31}$/

/**
 * Whitelisted CSS custom properties that a future theme pack may override.
 */
export const THEME_TOKEN_KEYS = [
  '--bg',
  '--bg-el',
  '--surface',
  '--surface-1',
  '--surface-card',
  '--surface-subcard',
  '--surface-2',
  '--surface-3',
  '--surface-input',
  '--label',
  '--label-1',
  '--label-2',
  '--label-3',
  '--border',
  '--border-subtle',
  '--border-hairline',
  '--sep',
  '--sep-op',
  '--primary-action',
  '--on-primary',
  '--action-bg',
  '--action-fg',
  '--card-shadow',
  '--card-border',
]

/**
 * Built-in theme slots.
 * Only `biopad-classic` is active today. Additional entries are pure `coming_soon`
 * placeholders to reserve space in the Theme Manager until future themes are designed.
 */
export const BUILTIN_THEME_PACKS = [
  {
    id: 'biopad-classic',
    nameFa: 'بیوپاد استاندارد',
    nameEn: 'BioPad Standard',
    descriptionFa: 'تم رسمی و فعلی اپلیکیشن با کنتراست کلینیکال',
    descriptionEn: 'Official BioPad design system with clinical contrast',
    category: 'builtin',
    status: 'active',
    supportedModes: ['light', 'dark', 'system'],
    defaultMode: 'light',
    metaThemeColor: { light: '#f5f7fb', dark: '#09090b' },
    preview: {
      light: { bg: '#f5f7fb', surface: '#ffffff', primary: '#0a090a', accent: ACCENTS[DEFAULT_ACCENT], text: '#0a090a' },
      dark: { bg: '#09090b', surface: '#17181f', primary: '#ffffff', accent: ACCENTS[DEFAULT_ACCENT], text: '#f9fafb' },
    },
    tokens: { light: {}, dark: {} },
  },
  {
    id: 'theme-slot-minimal',
    nameFa: 'تم مینیمال',
    nameEn: 'Minimal Theme',
    descriptionFa: 'به‌زودی در نسخه‌های آینده اضافه می‌شود',
    descriptionEn: 'Coming in a future update',
    category: 'minimal',
    status: 'coming_soon',
    supportedModes: ['light', 'dark', 'system'],
    defaultMode: 'light',
    metaThemeColor: { light: '#f5f7fb', dark: '#09090b' },
    preview: null,
    tokens: { light: {}, dark: {} },
  },
  {
    id: 'theme-slot-sport',
    nameFa: 'تم ورزشی پرو',
    nameEn: 'Pro Sport Theme',
    descriptionFa: 'به‌زودی در نسخه‌های آینده اضافه می‌شود',
    descriptionEn: 'Coming in a future update',
    category: 'sport',
    status: 'coming_soon',
    supportedModes: ['light', 'dark', 'system'],
    defaultMode: 'dark',
    metaThemeColor: { light: '#f5f7fb', dark: '#09090b' },
    preview: null,
    tokens: { light: {}, dark: {} },
  },
  {
    id: 'theme-slot-organic',
    nameFa: 'تم ارگانیک',
    nameEn: 'Organic Theme',
    descriptionFa: 'به‌زودی در نسخه‌های آینده اضافه می‌شود',
    descriptionEn: 'Coming in a future update',
    category: 'seasonal',
    status: 'coming_soon',
    supportedModes: ['light', 'dark', 'system'],
    defaultMode: 'light',
    metaThemeColor: { light: '#f5f7fb', dark: '#09090b' },
    preview: null,
    tokens: { light: {}, dark: {} },
  },
]

const registry = new Map(BUILTIN_THEME_PACKS.map(p => [p.id, p]))

/** Validate a theme pack id string. */
export function isValidThemePackId(id) {
  return typeof id === 'string' && PACK_ID_RE.test(id)
}

/** Register a new theme pack at runtime (for future plugins/themes). */
export function registerThemePack(def) {
  if (!def || !isValidThemePackId(def.id)) {
    throw new Error('Invalid theme pack definition: id must be lowercase kebab-case')
  }
  const normalized = {
    category: 'custom',
    status: 'active',
    supportedModes: ['light', 'dark', 'system'],
    defaultMode: 'light',
    metaThemeColor: { light: '#f5f7fb', dark: '#09090b' },
    tokens: { light: {}, dark: {} },
    ...def,
    tokens: {
      light: { ...(def.tokens?.light || {}) },
      dark: { ...(def.tokens?.dark || {}) },
    },
  }
  registry.set(normalized.id, normalized)
  return normalized
}

/** Remove a dynamically registered custom theme pack (built-ins cannot be removed). */
export function unregisterThemePack(id) {
  if (BUILTIN_THEME_PACKS.some(p => p.id === id)) return false
  return registry.delete(id)
}

/** Return all registered theme packs (including coming_soon placeholders) in display order. */
export function listThemePacks() {
  return Array.from(registry.values())
}

/** Return only selectable active theme packs. */
export function listActiveThemePacks() {
  return Array.from(registry.values()).filter(p => p.status === 'active')
}

/** Lookup a theme pack by id, falling back to `biopad-classic` if missing or coming_soon. */
export function getThemePack(id) {
  if (typeof id === 'string' && registry.has(id)) {
    const pack = registry.get(id)
    if (pack.status === 'active') return pack
  }
  return registry.get(DEFAULT_THEME_PACK)
}

/** Resolve the active selectable theme pack id from state `S`. */
export function resolveThemePackId(S) {
  const id = S?.themePack
  if (typeof id === 'string' && registry.has(id) && registry.get(id).status === 'active') {
    return id
  }
  return DEFAULT_THEME_PACK
}

/** Resolve normalized theme options from state `S`. */
export function resolveThemeOptions(S) {
  const raw = S?.themeOptions && typeof S.themeOptions === 'object' ? S.themeOptions : {}
  return {
    radius: VALID_RADIUS.has(raw.radius) ? raw.radius : DEFAULT_THEME_OPTIONS.radius,
    density: VALID_DENSITY.has(raw.density) ? raw.density : DEFAULT_THEME_OPTIONS.density,
    surface: VALID_SURFACE.has(raw.surface) ? raw.surface : DEFAULT_THEME_OPTIONS.surface,
    reducedMotion: Boolean(raw.reducedMotion),
  }
}

/** Sanitize `themePack` and `themeOptions` on a state object. */
export function sanitizeThemePack(s) {
  if (!s || typeof s !== 'object') return s
  if ('themePack' in s && !isValidThemePackId(s.themePack)) {
    s.themePack = DEFAULT_THEME_PACK
  }
  if ('themeOptions' in s) {
    s.themeOptions = resolveThemeOptions(s)
  }
  return s
}

/**
 * Apply the active theme pack and structural theme options onto `el` (`document.documentElement`).
 */
export function applyThemePack(el, packId, resolvedMode = 'light', options = DEFAULT_THEME_OPTIONS) {
  const pack = getThemePack(packId)
  const mode = resolvedMode === 'dark' ? 'dark' : 'light'
  const opts = resolveThemeOptions({ themeOptions: options })

  if (!el || !el.style) return pack

  for (const key of THEME_TOKEN_KEYS) {
    el.style.removeProperty(key)
  }

  el.dataset.themePack = pack.id
  el.dataset.uiRadius = opts.radius
  el.dataset.uiDensity = opts.density
  el.dataset.uiSurface = opts.surface
  if (opts.reducedMotion) el.dataset.reducedMotion = 'true'
  else delete el.dataset.reducedMotion

  const modeTokens = pack.tokens?.[mode] || {}
  for (const [k, v] of Object.entries(modeTokens)) {
    if (THEME_TOKEN_KEYS.includes(k) && typeof v === 'string' && v.trim()) {
      el.style.setProperty(k, v)
    }
  }

  return pack
}
