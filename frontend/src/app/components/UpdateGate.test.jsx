import { describe, expect, it } from 'vitest'
import { updateStatus } from './UpdateGate.jsx'

describe('update deadline', () => {
  const release = { version: '999.0.0', releasedAt: '2026-12-12T12:00:00Z', downloadUrl: 'https://example.com/app.apk' }
  it('warns before 72 hours and requires an update at the deadline', () => {
    expect(updateStatus(release, Date.parse('2026-12-12T12:00:00Z'))).toMatchObject({ mandatory: false, days: 3 })
    expect(updateStatus(release, Date.parse('2026-12-15T11:59:59Z'))).toMatchObject({ mandatory: false, days: 1 })
    expect(updateStatus(release, Date.parse('2026-12-15T12:00:00Z'))).toMatchObject({ mandatory: true })
  })
  it('ignores current releases and invalid policies', () => {
    expect(updateStatus({ ...release, version: __APP_VERSION__ })).toBeNull()
    expect(updateStatus({ ...release, downloadUrl: 'http://example.com' })).toBeNull()
    expect(updateStatus({ ...release, releasedAt: 'invalid' })).toBeNull()
  })
})
