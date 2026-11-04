// Everything the owner sees: the analytics report, the admin menu, and the remarketing switches.
// Pure builders like lib/messages.js — data in, `{ text, keyboard }` out, snapshot-tested.

import { toPersianDigits, formatJalaliLong, formatJalaliShort } from './persian.js'
import { APP_URL } from './keyboards.js'

/* ---------------------------------------------------------------- keyboards --------------- */

const ADMIN_CB = {
  analytics: 'a1:analytics',
  remarketing: 'a1:remarketing',
  admins: 'a1:admins',
  refresh: 'a1:refresh',
  menu: 'a1:menu'
}

/** The report the owner opened the bot for. Separate from the athlete menu, on purpose. */
export const adminMenuKeyboard = () => ({
  inline_keyboard: [
    [{ text: '📊 گزارش تحلیلی کامل', callback_data: ADMIN_CB.analytics }],
    [{ text: '🎯 ریتارگتینگ و ریمارکتینگ', callback_data: ADMIN_CB.remarketing }],
    [{ text: '👤 مدیران باشگاه', callback_data: ADMIN_CB.admins }],
    [{ text: '🌐 پنل مدیریت سایت', url: APP_URL }],
    [{ text: '‹ منوی کاربری', callback_data: 'v1:menu' }]
  ]
})

/** One row per rule, the mark showing whether it is currently sending. */
export const remarketingKeyboard = rules => ({
  inline_keyboard: [
    ...(rules || []).map(r => ([{
      // "off" when either the app or the owner switched it off — the mark says whether it sends.
      text: `${sends(r) ? '✅' : '⬜️'} ${r.title_fa || r.rule_id}`,
      callback_data: `a1:rt:${r.rule_id}`
    }])),
    [{ text: '‹ پنل مدیریت', callback_data: ADMIN_CB.menu }]
  ]
})

/** A rule sends only when the app has it on AND the owner has not switched it off here. */
const sends = rule => rule?.enabled !== false && rule?.bot_enabled !== false

export const backToAdminKeyboard = () => ({
  inline_keyboard: [[{ text: '‹ پنل مدیریت', callback_data: ADMIN_CB.menu }]]
})

export const ADMIN_CALLBACKS = ADMIN_CB

/** What an admin callback means, so the handler is a lookup rather than a chain of ifs. */
export function parseAdminCallback(data) {
  const s = String(data || '')
  if (!s.startsWith('a1:')) return null
  switch (s) {
    case ADMIN_CB.analytics: return { kind: 'analytics' }
    case ADMIN_CB.remarketing: return { kind: 'remarketing' }
    case ADMIN_CB.admins: return { kind: 'admins' }
    case ADMIN_CB.refresh: return { kind: 'refresh' }
    case ADMIN_CB.menu: return { kind: 'menu' }
    default:
      if (s.startsWith('a1:rt:')) return { kind: 'toggleRule', ruleId: s.slice('a1:rt:'.length) }
      return null
  }
}

/* ---------------------------------------------------------------- analytics ------------- */

const pct = (part, total) => {
  if (!total) return '۰٪'
  return `${toPersianDigits(Math.round((part / total) * 100))}٪`
}

const bar = (part, total, width = 8) => {
  if (!total) return '▱'.repeat(width)
  const filled = Math.round((part / total) * width)
  return '▰'.repeat(Math.max(0, Math.min(width, filled))) + '▱'.repeat(Math.max(0, width - filled))
}

/**
 * The owner's report. Everything comes from `store.analytics()`; nothing here reads a clock or a
 * database, so the numbers in a test are the numbers in the message.
 *
 * @param {object} a  the object from store.analytics()
 * @param {string} todayIso
 */
export function analyticsReport(a, todayIso) {
  if (!a) {
    return { text: 'دو دیتایی برای گزارش موجود نیست.', keyboard: backToAdminKeyboard() }
  }
  const lines = [
    `📊 گزارش تحلیلی باشگاه`,
    `📅 ${formatJalaliLong(todayIso)}`,
    '',
    `👥 کل کاربران: ${toPersianDigits(a.total)}`,
    `📱 متصل به تلگرام: ${toPersianDigits(a.linked)} (${pct(a.linked, a.total)})`,
    `🔗 متصل‌نشده: ${toPersianDigits(a.unlinked)}`,
    '',
    `🎫 دارای اشتراک: ${toPersianDigits(a.withMembership)} (${pct(a.withMembership, a.total)})`,
    `⛔️ اشتراک منقضی: ${toPersianDigits(a.expired)}`,
    `⚠️ در آستانه انقضا: ${toPersianDigits(a.expiringSoon)}`,
    `♾ اشتراک نامحدود: ${toPersianDigits(a.unlimited)}`,
    '',
    `🔥 فعال در ${toPersianDigits(a.activeDays)} روز اخیر: ${toPersianDigits(a.activeInWindow)} (${pct(a.activeInWindow, a.total)})`,
    ` ${bar(a.activeInWindow, a.total)}`,
    `💤 غیرفعال در همین بازه: ${toPersianDigits(a.inactiveInWindow)}`,
    '',
    `🏋️ مربیان فعال: ${toPersianDigits(a.coachCount)}`,
    `👑 مدیران: ${toPersianDigits(a.admins)}`
  ]

  const tierLines = Object.entries(a.tiers || {})
    .sort((x, y) => y[1] - x[1])
    .map(([tier, n]) => `  • ${tierName(tier)}: ${toPersianDigits(n)}`)
  if (tierLines.length) lines.push('', '💠 ترکیب اشتراک‌ها:', ...tierLines)

  const gymLines = Object.entries(a.gyms || {})
    .sort((x, y) => y[1] - x[1])
    .slice(0, 6)
    .map(([name, n]) => `  • ${name}: ${toPersianDigits(n)}`)
  if (gymLines.length) lines.push('', '🏢 کاربران به تفکیک باشگاه:', ...gymLines)

  return { text: lines.join('\n'), keyboard: backToAdminKeyboard() }
}

const tierName = tier => ({
  basic: 'پایه',
  free: 'رایگان',
  plus: 'پلاس',
  premium: 'پرمیوم',
  vip: 'VIP',
  gold: 'طلایی',
  silver: 'نقره‌ای',
  standard: 'استاندارد'
}[String(tier || '').toLowerCase()] || String(tier || 'نامشخص'))

/* ---------------------------------------------------------------- admins ---------------- */

export function adminsList(rows) {
  if (!rows || !rows.length) {
    return { text: 'مدیری ثبت نشده است.', keyboard: backToAdminKeyboard() }
  }
  const lines = rows.map(r => {
    const role = r.admin_role === 'owner' ? 'مالک' : 'مدیر'
    return `• ${r.name || r.phone} — ${role}${r.telegram_chat_id ? ' ✅ متصل' : ' ⬜️ متصل‌نشده'}`
  })
  return {
    text: `👤 مدیران باشگاه (${toPersianDigits(rows.length)}):\n\n${lines.join('\n')}\n\nبرای افزودن مدیر، شماره او را با دستور /grant بفرستید.`,
    keyboard: backToAdminKeyboard()
  }
}

/* ---------------------------------------------------------------- remarketing ----------- */

export function remarketingScreen(rules) {
  if (!rules || !rules.length) {
    return {
      text: 'قانونی برای ریتارگتینگ ثبت نشده است.\nقوانین از پنل مدیریت سایت خوانده می‌شوند.',
      keyboard: backToAdminKeyboard()
    }
  }
  const on = rules.filter(sends).length
  return {
    text: `🎯 ریتارگتینگ و ریمارکتینگ\n\n${toPersianDigits(on)} از ${toPersianDigits(rules.length)} قانون فعال است.\nبرای روشن/خاموش کردن ارسال تلگرام، روی هر مورد بزنید.\n\nنکته: قوانین از پنل مدیریت سایت خوانده می‌شوند. خاموش کردن اینجا فقط ارسال تلگرام آن قانون را متوقف می‌کند؛ نسخه سایت مستقل است.`,
    keyboard: remarketingKeyboard(rules)
  }
}

/** The confirmation after a switch is flipped. */
export function ruleToggled(rule) {
  return {
    text: `${sends(rule) ? '✅ روشن شد' : '⬜️ خاموش شد'}: ${rule?.title_fa || rule?.rule_id || ''}`,
    keyboard: backToAdminKeyboard()
  }
}

/* ---------------------------------------------------------------- access ---------------- */

export const adminWelcome = name => ({
  text: `👑 سلام${name ? ` ${name}` : ''}!\nبه پنل مدیریت تلگرام خوش آمدید.`,
  keyboard: adminMenuKeyboard()
})

export const notAnAdmin = () => ({
  text: 'این بخش فقط برای مدیران باشگاه است.',
  keyboard: null
})

export const grantedAdmin = (name, phone) => ({
  text: `✅ ${name || phone} به مدیران اضافه شد.`,
  keyboard: backToAdminKeyboard()
})

export const grantUsage = () => ({
  text: 'استفاده: /grant 09121234567\nیا برای حذف مدیریت: /revoke 09121234567',
  keyboard: backToAdminKeyboard()
})

export const grantNotFound = phone => ({
  text: `شماره ${toPersianDigits(phone)} در باشگاه ثبت نشده است.\nکاربر باید ابتدا در سایت ثبت‌نام کند.`,
  keyboard: backToAdminKeyboard()
})

export const ownerOnly = () => ({
  text: 'این دستور فقط برای مالک باشگاه است.',
  keyboard: backToAdminKeyboard()
})

export { formatJalaliShort }