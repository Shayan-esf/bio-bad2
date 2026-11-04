// The admin surface of the bot, separate from the athlete conversation: `/admin`, the analytics
// report, the remarketing switches, and `/grant` / `/revoke` for the owner.
//
// Every entry point re-checks admin identity against the store rather than trusting the callback —
// a button left in an old chat is a request from whoever still has it.

import { normalizePhone } from './phone.js'
import { localParts } from './schedule.js'
import {
  adminWelcome, notAnAdmin, analyticsReport, adminsList, remarketingScreen,
  ruleToggled, parseAdminCallback, grantedAdmin, grantUsage, grantNotFound, ownerOnly,
  backToAdminKeyboard
} from './admin-messages.js'

/**
 * @param {{ store: object }} deps
 */
export function createAdmin({ store }) {
  const isOwner = athlete => athlete?.is_admin && athlete.admin_role === 'owner'

  /**
   * @param {{ chatId: number, athlete: object|null }} input
   * @returns {Promise<object|null>} the menu, or null when the caller is not an admin
   */
  async function openPanel({ chatId, athlete }) {
    const admin = athlete?.is_admin ? athlete : await store.adminByChat(chatId)
    if (!admin) return notAnAdmin()
    return adminWelcome(admin.name)
  }

  /** A callback from one of the admin buttons. Returns null when it is not an admin callback. */
  async function handleCallback({ chatId, data }) {
    const parsed = parseAdminCallback(data)
    if (!parsed) return null
    const admin = await store.adminByChat(chatId)
    if (!admin) return notAnAdmin()

    switch (parsed.kind) {
      case 'menu':
        return adminWelcome(admin.name)

      case 'analytics': {
        const tz = admin.tz || 'Asia/Tehran'
        const today = localParts(new Date(), tz).iso
        const stats = await store.analytics({ activeDays: 7 })
        return analyticsReport(stats, today)
      }

      case 'remarketing': {
        const rules = await store.allRemarketingRules()
        return remarketingScreen(rules)
      }

      case 'admins': {
        const rows = await store.admins()
        return adminsList(rows)
      }

      case 'toggleRule': {
        const rules = await store.allRemarketingRules()
        const rule = rules.find(r => r.rule_id === parsed.ruleId)
        if (!rule) return remarketingScreen(rules)
        const updated = await store.setRemarketingEnabled(rule.rule_id, !rule.enabled)
        return ruleToggled(updated || { ...rule, enabled: !rule.enabled })
      }

      default:
        return backToAdminKeyboard()
    }
  }

  /**
   * `/grant <phone>` and `/revoke <phone>`. Owner only: a manager may read the report but may not
   * hand out the ability to read it.
   */
  async function handleGrant({ chatId, text }) {
    const admin = await store.adminByChat(chatId)
    if (!admin) return notAnAdmin()
    if (!isOwner(admin)) return ownerOnly()

    // '/grant 09121234567' splits to ['/grant', '09121234567'] — the verb carries its slash.
    const [command, raw] = String(text || '').trim().split(/\s+/)
    if (!raw) return grantUsage()
    const phone = normalizePhone(raw)
    if (!phone) return grantUsage()

    const on = command === '/grant'
    const updated = await store.setAdmin(phone, on, 'manager')
    if (!updated) return grantNotFound(phone)
    return grantedAdmin(updated.name, phone)
  }

  return { openPanel, handleCallback, handleGrant, isOwner }
}