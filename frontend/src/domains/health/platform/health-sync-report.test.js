import { expect, it } from 'vitest'
import { summarizeHealthSync } from './health-sync-report.js'

it('separates missing samples, permissions, unsupported hardware and read failures', () => {
  const grantedPermissions = ['STEPS', 'SLEEP', 'HEART_RATE', 'VO2_MAX', 'OXYGEN_SATURATION']
    .map(metric => 'android.permission.health.READ_' + metric)
  const report = summarizeHealthSync({ grantedPermissions, skinTemperatureSupported: false }, {
    aggs: { steps: 0, readErrors: [] },
    vit: { readErrors: ['heartRate'], oxygenSaturation: [] },
    history: { readErrors: [], oxygenSaturation: [{ percentage: 97 }] },
  })
  expect(Object.fromEntries(report.map(({ key, result }) => [key, result]))).toMatchObject({
    steps: 'received',
    sleep: 'empty',
    heartRate: 'failed',
    oxygenSaturation: 'received',
    skinTemperature: 'unsupported',
    bloodPressure: 'permission',
  })
})

it('does not label an unverified read as missing Health Connect data', () => {
  const status = { grantedPermissions: ['android.permission.health.READ_OXYGEN_SATURATION'] }
  const result = sources => summarizeHealthSync(status, sources).find(metric => metric.key === 'oxygenSaturation').result
  expect(result({ vit: { readErrors: [] }, history: null })).toBe('failed')
  expect(result({ vit: {}, history: {} })).toBe('unknown')
})
