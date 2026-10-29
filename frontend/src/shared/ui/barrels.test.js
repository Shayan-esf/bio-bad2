// @vitest-environment happy-dom
// shared/ui publishes three barrels: the primitives, the charts and the QR widgets. Files inside
// each folder import each other directly and never through a barrel (that is what keeps the
// barrels free of cycles), so nothing else holds them to their exports: this does.
import { describe, expect, it } from 'vitest'

import * as ui from './index.js'
import * as charts from './charts/index.js'
import * as qr from './qr/index.js'

const barrels = { ui, charts, qr }

// What the screens actually reach for, module by module. A rename here is a breaking change for
// every importer, so it has to be a deliberate one.
const WANTED = {
  ui: [
    'Icon', 'ICON_NAMES', 'Button', 'Row', 'Section', 'Switch', 'Segmented', 'SelectRow',
    'MultiSelectRow', 'TextField', 'TextArea', 'SearchField', 'NumberField', 'Stepper', 'Slider',
    'Check', 'bindUI', 'numWidthCh', 'SLIDER_GRAB_PX',
    'Elapsed', 'DurationWheel', 'durationSheet', 'WHEEL_ITEM', 'SETTLE_MS',
    'SwipeRow', 'SwipeCards', 'cardAxis', 'cardCommits',
  ],
  charts: ['LineChart', 'Heatmap', 'BodyMap', 'BodyMapLegend'],
  qr: ['QrCanvas', 'CameraScan'],
}

describe('the shared ui barrels', () => {
  for (const [name, wanted] of Object.entries(WANTED)) {
    it(`${name}/ publishes what the screens import`, () => {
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
