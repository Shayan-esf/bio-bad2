import { describe, it, expect } from 'vitest'
import { addonById } from './addons-data.js'

describe('glp1 addon catalogue registration', () => {
  it('registers glp1_companion with pro access in nutrition group', () => {
    const addon = addonById('glp1_companion')
    expect(addon).not.toBeNull()
    expect(addon.access).toBe('pro')
    expect(addon.route).toBe('/glp1')
    expect(addon.name).toContain('GLP-1')
  })
})
