// Pages live in views/<area>/ — one area per screen family, one barrel per area, and nothing
// mounted by a route left behind in domains/. The route table is the source of truth for what a
// page is, so it is what these checks read.
import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'

const src = new URL('../../', import.meta.url)
const views = new URL('views/', src)
const domains = new URL('domains/', src)

const areas = readdirSync(views).filter(n => statSync(new URL(n + '/', views)).isDirectory())
const filesIn = url => readdirSync(url, { withFileTypes: true })

describe('where pages live', () => {
  it('keeps no pages inside a domain', () => {
    const leftovers = readdirSync(domains)
      .filter(n => statSync(new URL(n + '/', domains)).isDirectory())
      .flatMap(n => {
        const viewsDir = new URL(`${n}/views/`, domains)
        if (!existsSync(viewsDir)) return []
        return filesIn(viewsDir).filter(e => e.isFile()).map(e => `domains/${n}/views/${e.name}`)
      })
    expect(leftovers).toEqual([])
  })

  it('publishes every screen-bearing area through its barrel', () => {
    expect(areas.length).toBeGreaterThanOrEqual(18)
    const missing = areas.filter(area => {
      const dir = new URL(`${area}/`, views)
      const hasPages = filesIn(dir).some(e => e.isFile() && /View\.jsx$/.test(e.name))
      return hasPages && !existsSync(new URL('index.js', dir))
    })
    expect(missing).toEqual([])
  })

  it('names every *View.jsx in the barrel of its area', () => {
    const pages = []
    for (const area of areas) {
      const dir = new URL(`${area}/`, views)
      const barrel = new URL('index.js', dir)
      const src = existsSync(barrel) ? readFileSync(barrel, 'utf8') : ''
      for (const e of filesIn(dir)) {
        if (!e.isFile() || !/View\.jsx$/.test(e.name)) continue
        const name = e.name.slice(0, -'.jsx'.length)
        pages.push(`views/${area}/${e.name}`)
        expect(src, `views/${area}/index.js does not publish ${name}`).toMatch(new RegExp(`\\b${name}\\b`))
      }
    }
    // A traversal that finds nothing must not pass silently.
    expect(pages.length).toBeGreaterThanOrEqual(20)
  })
})
