// A toast that wraps (the Coach's refusal of an http:// address runs to four lines) drew as a
// circle about 170 by 230 CSS px over the list and the button under it: its corners were a pill's
// 99px on a box that tall, and the box only ever got half the screen's width to wrap in (Android
// QA, v1.3.9). One line still has to read as a pill.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../styles/index.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
// index.css is written one declaration per line with spaces after the colons, and the copy inside
// the @supports block is indented. Anchor the top-level rule and match a whitespace-collapsed
// copy of its body, so the pins below read the contract rather than the formatting.
const rule = css.match(/^#toast\s*\{([^}]*)\}/m)[1].replace(/\s+/g, '')
const px = v => {
  const token = v.match(/^var\((--[\w-]+)\)$/)
  const value = token ? css.match(new RegExp(`${token[1]}:\\s*([^;]+);`))[1].trim() : v
  return parseFloat(value)
}

describe('the toast', () => {
  it('rounds its corners like a pill on one line, not like a circle on four', () => {
    const radius = px(rule.match(/border-radius:([^;]+);/)[1].trim())
    const pad = parseFloat(rule.match(/padding:(\d+)px/)[1])
    const size = parseFloat(rule.match(/font-size:(\d+)px/)[1])
    const oneLine = 2 * pad + size * 1.29   // body line-height
    const fourLines = 2 * pad + 4 * size * 1.29
    expect(radius).toBeGreaterThanOrEqual(oneLine / 2)   // one line: fully rounded ends
    // the circle this test exists for: a radius at or past half the wrapped box's height makes a
    // four-line toast a stadium. The radius is --r-xl (28px), so the bound is the box, not the
    // single line — a pill on one line, a rounded box on four.
    expect(radius).toBeLessThanOrEqual(fourLines / 2)
  })

  // left:50% leaves a box without a width half the screen to wrap in: the same message stood as
  // a column about 206 CSS px wide and as tall.
  it('wraps a long message across the screen, not in half of it', () => {
    expect(rule).toMatch(/left:50%/)
    expect(rule).toMatch(/width:max-content;max-width:88vw/)
  })
})
