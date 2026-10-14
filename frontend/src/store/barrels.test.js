// @vitest-environment happy-dom
// store/ publishes one barrel per folder — the public API of each. Files inside a folder
// import each other directly and never through a barrel (that is what keeps the barrels
// free of cycles), so nothing else holds them to their exports: this does. Importing them
// pulls the real stores in, which is the point — a rename here is a breaking change for
// every importer.
import { describe, expect, it } from 'vitest'

import * as core from './core/index.js'
import * as ui from './ui/index.js'

const barrels = { core, ui }

// What the code outside store/ actually reaches for, name by name. A rename here is a
// breaking change for every importer, so it has to be a deliberate one.
const WANTED = {
  core: ['useStore', 'DEF', 'freshState', 'restartedState', 'restoredStateFor', 'hasData'],
  ui: ['useUI', 'REST_KEY', 'restoreRest', 'WORK_KEY', 'restoreWork'],
}

describe('the store barrels', () => {
  for (const [name, wanted] of Object.entries(WANTED)) {
    it(`${name}/ publishes what the app reaches for`, () => {
      for (const key of wanted) {
        expect(barrels[name][key], `${name}/index.js is missing \`${key}\``).toBeDefined()
      }
    })
  }

  it('never re-exports a default, so no module can accidentally bind the wrong one', () => {
    for (const [name, mod] of Object.entries(barrels)) {
      expect(mod.default, `${name}/index.js has a default export`).toBeUndefined()
    }
  })
})
