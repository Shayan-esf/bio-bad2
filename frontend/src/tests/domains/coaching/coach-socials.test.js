// Regression: wa.me links built with replace(/\D/g, '') dropped Persian/Arabic-Indic digits,
// leaving an empty https://wa.me/ target for the common fa-digit phone numbers.
import { describe, expect, it } from 'vitest'
import { getCoachSocialsList } from '../../../domains/coaching/features/profile/sections/coach-socials.js'

describe('getCoachSocialsList WhatsApp', () => {
  it('builds the link and raw handle from Persian digits', () => {
    const wa = getCoachSocialsList({ whatsapp: '۰۹۱۲۳۴۵۶۷۸۹' }).find(s => s.key === 'whatsapp')
    expect(wa.href).toBe('https://wa.me/09123456789')
    expect(wa.rawHandle).toBe('09123456789')
  })

  it('builds the link from Arabic-Indic digits', () => {
    const wa = getCoachSocialsList({ whatsapp: '٠٩١٢٣٤٥٦٧٨٩' }).find(s => s.key === 'whatsapp')
    expect(wa.href).toBe('https://wa.me/09123456789')
  })

  it('keeps ASCII numbers with separators working', () => {
    const wa = getCoachSocialsList({ whatsapp: '+98 912 345 6789' }).find(s => s.key === 'whatsapp')
    expect(wa.href).toBe('https://wa.me/989123456789')
  })
})