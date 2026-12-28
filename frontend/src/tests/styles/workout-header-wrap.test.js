import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const css = readFileSync(resolve(process.cwd(), 'src/views/workout/ActiveWorkout.css'), 'utf8')

describe('the workout header', () => {
  it('lets the title wrap and gives the clock and set count their own wrapping row', () => {
    const title = css.match(/\.whdr-name\s*\{([^}]*)\}/)?.[1]
    const status = css.match(/\.whdr-session-time\s*\{([^}]*)\}/)?.[1]
    expect(title).toMatch(/line-clamp:\s*2/)
    expect(status).toMatch(/flex-wrap:\s*wrap/)
    expect(status).not.toMatch(/overflow:\s*hidden/)
  })
})
