import { describe, it, expect, afterEach } from 'vitest'
import {
  DEFAULT_THEME_PACK,
  DEFAULT_THEME_OPTIONS,
  listThemePacks,
  listActiveThemePacks,
  getThemePack,
  resolveThemePackId,
  resolveThemeOptions,
  sanitizeThemePack,
  registerThemePack,
  unregisterThemePack,
  applyThemePack,
} from './theme-registry.js'

function mockElement() {
  const props = new Map()
  return {
    dataset: {},
    style: {
      setProperty: (k, v) => props.set(k, v),
      removeProperty: (k) => props.delete(k),
      getPropertyValue: (k) => props.get(k) || '',
    },
    _props: props,
  }
}

describe('theme-registry', () => {
  afterEach(() => {
    unregisterThemePack('custom-emerald')
  })

  it('ships only biopad-classic active and keeps future themes as coming_soon placeholders', () => {
    const active = listActiveThemePacks()
    expect(active.map(p => p.id)).toEqual([DEFAULT_THEME_PACK])
    expect(active[0].preview.light.accent).toBe('#0a84ff')
    expect(active[0].preview.dark.accent).toBe('#0a84ff')
    expect(listThemePacks().filter(p => p.status === 'coming_soon').length).toBeGreaterThanOrEqual(3)

    // Selecting a coming_soon slot falls back cleanly to biopad-classic
    expect(resolveThemePackId({ themePack: 'theme-slot-minimal' })).toBe(DEFAULT_THEME_PACK)
    expect(getThemePack('theme-slot-sport').id).toBe(DEFAULT_THEME_PACK)
  })

  it('registers and unregisters future active theme packs dynamically', () => {
    registerThemePack({
      id: 'custom-emerald',
      nameFa: 'زمردی',
      nameEn: 'Emerald',
      tokens: {
        light: { '--bg': '#ecfdf5' },
        dark: { '--bg': '#022c22' },
      },
    })
    expect(getThemePack('custom-emerald').nameEn).toBe('Emerald')
    expect(resolveThemePackId({ themePack: 'custom-emerald' })).toBe('custom-emerald')

    const el = mockElement()
    applyThemePack(el, 'custom-emerald', 'light')
    expect(el.dataset.themePack).toBe('custom-emerald')
    expect(el.style.getPropertyValue('--bg')).toBe('#ecfdf5')

    applyThemePack(el, DEFAULT_THEME_PACK, 'light')
    expect(el.dataset.themePack).toBe(DEFAULT_THEME_PACK)
    expect(el.style.getPropertyValue('--bg')).toBe('')
    expect(el._props.size).toBe(0)

    expect(unregisterThemePack('custom-emerald')).toBe(true)
    expect(unregisterThemePack(DEFAULT_THEME_PACK)).toBe(false)
  })

  it('normalizes and applies extensible theme options onto dataset attributes', () => {
    expect(resolveThemeOptions({})).toEqual(DEFAULT_THEME_OPTIONS)
    expect(resolveThemeOptions({ themeOptions: { radius: 'bad', density: 'compact', surface: 'solid', reducedMotion: true } })).toEqual({
      radius: 'default',
      density: 'compact',
      surface: 'solid',
      reducedMotion: true,
    })

    const el = mockElement()
    applyThemePack(el, DEFAULT_THEME_PACK, 'dark', {
      radius: 'rounded',
      density: 'spacious',
      surface: 'minimal',
      reducedMotion: true,
    })
    expect(el.dataset.uiRadius).toBe('rounded')
    expect(el.dataset.uiDensity).toBe('spacious')
    expect(el.dataset.uiSurface).toBe('minimal')
    expect(el.dataset.reducedMotion).toBe('true')
  })

  it('sanitizes invalid themePack and themeOptions values safely', () => {
    const cleaned = sanitizeThemePack({ themePack: 'INVALID!!', themeOptions: { radius: 'huge' } })
    expect(cleaned.themePack).toBe(DEFAULT_THEME_PACK)
    expect(cleaned.themeOptions).toEqual(DEFAULT_THEME_OPTIONS)
  })
})
