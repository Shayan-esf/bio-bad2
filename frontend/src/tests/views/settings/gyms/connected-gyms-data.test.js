import { describe, it, expect } from 'vitest'
import { DEFAULT_HERO, PROMOS, mergeHero, mergePromos } from '../../../../views/settings/gyms/connected-gyms-data.js'

describe('mergeHero', () => {
  it('returns the shipped copy when nothing is stored', () => {
    const hero = mergeHero(null)
    expect(hero.enabled).toBe(true)
    expect(hero.title).toBe(DEFAULT_HERO.title)
    expect(hero.subtitle).toBe(DEFAULT_HERO.subtitle)
    expect(hero.footerNote).toBe('')
  })

  it('keeps a stored title and a disabled header', () => {
    const hero = mergeHero({ enabled: false, title: 'تیتر جدید', footerNote: 'پانوشت' })
    expect(hero.enabled).toBe(false)
    expect(hero.title).toBe('تیتر جدید')
    expect(hero.footerNote).toBe('پانوشت')
    expect(hero.subtitle).toBe(DEFAULT_HERO.subtitle)
  })

  it('treats blank copy as missing', () => {
    const hero = mergeHero({ title: '   ', subtitle: '' })
    expect(hero.title).toBe(DEFAULT_HERO.title)
    expect(hero.subtitle).toBe(DEFAULT_HERO.subtitle)
  })
})

describe('mergePromos', () => {
  it('returns all three slides when nothing is stored', () => {
    const promos = mergePromos(null)
    expect(promos).toHaveLength(PROMOS.length)
    expect(promos.map(p => p.id)).toEqual(PROMOS.map(p => p.id))
  })

  it('overlays stored copy and keeps the fixed design fields', () => {
    const promos = mergePromos([{ id: 'program', tag: 'تگ', title: 'تیتر', desc: 'توضیح' }])
    const program = promos.find(p => p.id === 'program')
    expect(program.title).toBe('تیتر')
    expect(program.tag).toBe('تگ')
    expect(program.desc).toBe('توضیح')
    expect(program.grad).toBe(PROMOS[0].grad)
    expect(program.icon).toBe(PROMOS[0].icon)
    expect(promos.find(p => p.id === 'adaptive').title).toBe(PROMOS[1].title)
  })

  it('ignores unknown ids and falls back for blank text', () => {
    const promos = mergePromos([
      { id: 'unknown', title: 'نادیده' },
      { id: 'partners', title: '  ', desc: 'متن' },
    ])
    expect(promos).toHaveLength(PROMOS.length)
    const partners = promos.find(p => p.id === 'partners')
    expect(partners.title).toBe(PROMOS[2].title)
    expect(partners.desc).toBe('متن')
  })
})
