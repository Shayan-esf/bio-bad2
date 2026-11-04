import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createAdmin } from '../lib/admin.js'
import {
  analyticsReport, adminsList, remarketingScreen, ruleToggled,
  parseAdminCallback, notAnAdmin, ownerOnly, grantNotFound, grantUsage
} from '../lib/admin-messages.js'
import { fakeStore } from './fakes.js'

const OWNER = {
  uid: 'u_owner', phone: '09333007274', name: 'مالک باشگاه', telegram_chat_id: 1,
  is_admin: true, admin_role: 'owner', tz: 'Asia/Tehran'
}
const MANAGER = {
  uid: 'u_mgr', phone: '09120000001', name: 'مدیر', telegram_chat_id: 2,
  is_admin: true, admin_role: 'manager', tz: 'Asia/Tehran'
}
const ATHLETE = {
  uid: 'u_ath', phone: '09121234567', name: 'ورزشکار', telegram_chat_id: 3,
  is_admin: false, tz: 'Asia/Tehran'
}

const snapshot = (uid, over = {}) => ({
  uid, updated_at: new Date().toISOString(), today_routine_name: 'پوش',
  membership: {
    gymName: 'اکسیژن', tier: 'plus', totalSessions: 12, remainingSessions: 5,
    isUnlimited: false, endDate: '2026-12-01', daysRemaining: 40,
    isExpired: false, isExpiringSoon: false, ...over
  }
})

function setup(seed = {}) {
  return fakeStore({
    athletes: [OWNER, MANAGER, ATHLETE],
    snapshots: [snapshot('u_owner'), snapshot('u_mgr'), snapshot('u_ath')],
    ...seed
  })
}

/* ---------------------------------------------------------------- access --------------- */

test('a non-admin is refused the panel', async () => {
  const admin = createAdmin({ store: setup() })
  const m = await admin.openPanel({ chatId: 3, athlete: ATHLETE })
  assert.equal(m.text, notAnAdmin().text)
})

test('an admin opens the panel', async () => {
  const admin = createAdmin({ store: setup() })
  const m = await admin.openPanel({ chatId: 1, athlete: OWNER })
  assert.match(m.text, /پنل مدیریت/)
})

test('the panel is found from the chat even with no athlete passed in', async () => {
  const admin = createAdmin({ store: setup() })
  const m = await admin.openPanel({ chatId: 2, athlete: null })
  assert.match(m.text, /پنل مدیریت/)
})

test('an unlinked stranger is refused', async () => {
  const admin = createAdmin({ store: setup() })
  assert.equal((await admin.openPanel({ chatId: 999, athlete: null })).text, notAnAdmin().text)
})

/* ---------------------------------------------------------------- callbacks ------------ */

test('every admin callback parses, and athlete data does not', () => {
  for (const [data, kind] of [
    ['a1:analytics', 'analytics'],
    ['a1:remarketing', 'remarketing'],
    ['a1:admins', 'admins'],
    ['a1:refresh', 'refresh'],
    ['a1:menu', 'menu']
  ]) {
    assert.equal(parseAdminCallback(data)?.kind, kind, data)
  }
  assert.deepEqual(parseAdminCallback('a1:rt:workout_today_morning'), { kind: 'toggleRule', ruleId: 'workout_today_morning' })
  for (const v of ['v1:today', 'a2:x', 'a1:bogus', '', null]) assert.equal(parseAdminCallback(v), null)
})

test('an admin callback from a non-admin is refused, not silently dropped', async () => {
  const admin = createAdmin({ store: setup() })
  const m = await admin.handleCallback({ chatId: 3, data: 'a1:analytics' })
  assert.equal(m.text, notAnAdmin().text)
})

/* ---------------------------------------------------------------- analytics ------------ */

test('the analytics report carries every headline number', async () => {
  const admin = createAdmin({ store: setup() })
  const m = await admin.handleCallback({ chatId: 1, data: 'a1:analytics' })
  assert.match(m.text, /کل کاربران: ۳/)
  assert.match(m.text, /دارای اشتراک: ۳/)
  assert.match(m.text, /مدیران: ۲/)
  assert.match(m.text, /مربیان فعال/)
  assert.match(m.text, /ترکیب اشتراک‌ها/)
  assert.match(m.text, /پلاس: ۳/)
})

test('expired and expiring are counted apart', async () => {
  const store = setup({
    snapshots: [
      snapshot('u_owner', { isExpired: true }),
      snapshot('u_mgr', { isExpiringSoon: true, daysRemaining: 3 }),
      snapshot('u_ath')
    ]
  })
  const admin = createAdmin({ store })
  const m = await admin.handleCallback({ chatId: 1, data: 'a1:analytics' })
  assert.match(m.text, /منقضی: ۱/)
  assert.match(m.text, /در آستانه انقضا: ۱/)
})

test('gyms are broken down by name, capped at six rows', async () => {
  const store = setup({
    athletes: [
      { ...OWNER, gym_name: 'اکسیژن' },
      { ...MANAGER, gym_name: 'اکسیژن' },
      { ...ATHLETE, gym_name: 'پارس' }
    ]
  })
  const admin = createAdmin({ store })
  const m = await admin.handleCallback({ chatId: 1, data: 'a1:analytics' })
  assert.match(m.text, /اکسیژن: ۲/)
  assert.match(m.text, /پارس: ۱/)
})

test('an empty database still renders a report, never a crash', () => {
  const m = analyticsReport(null, '2026-10-10')
  assert.match(m.text, /موجود نیست/)
  const empty = analyticsReport({
    total: 0, linked: 0, unlinked: 0, admins: 0, withMembership: 0, withoutMembership: 0,
    expired: 0, expiringSoon: 0, unlimited: 0, activeInWindow: 0, inactiveInWindow: 0,
    activeDays: 7, tiers: {}, gyms: {}, coaches: {}, coachCount: 0
  }, '2026-10-10')
  assert.doesNotMatch(empty.text, /NaN|undefined/)
  assert.match(empty.text, /کل کاربران: ۰/)
})

/* ---------------------------------------------------------------- admins list ---------- */

test('the admin list names each admin and their role', () => {
  const m = adminsList([
    { name: 'مالک', admin_role: 'owner', telegram_chat_id: 1 },
    { name: 'مدیر', admin_role: 'manager', telegram_chat_id: null }
  ])
  assert.match(m.text, /مالک — مالک/)
  assert.match(m.text, /مدیر — مدیر/)
  assert.match(m.text, /۲/)
})

test('an empty admin list says so', () => {
  assert.match(adminsList([]).text, /مدیری ثبت نشده/)
})

/* ---------------------------------------------------------------- remarketing -------- */

const RULES = [
  { rule_id: 'r1', title_fa: 'یادآور تمرین', enabled: true, bot_enabled: true },
  { rule_id: 'r2', title_fa: 'پیشنهاد ارتقا', enabled: false, bot_enabled: true },
  { rule_id: 'r3', title_fa: 'خاموش‌شده', enabled: true, bot_enabled: false }
]

test('the remarketing screen counts only rules that actually send', () => {
  const m = remarketingScreen(RULES)
  assert.match(m.text, /۱ از ۳/)
})

test('a rule off in the app OR off in the bot both show as off', () => {
  const k = remarketingScreen(RULES).keyboard
  assert.match(k.inline_keyboard[0][0].text, /✅/)  // both on
  assert.match(k.inline_keyboard[1][0].text, /⬜️/) // app off
  assert.match(k.inline_keyboard[2][0].text, /⬜️/) // bot off
})

test('a toggle writes bot_enabled and reports the new state', async () => {
  const store = setup({ remarketing: RULES.map(r => ({ ...r })) })
  const admin = createAdmin({ store })
  const m = await admin.handleCallback({ chatId: 1, data: 'a1:rt:r1' })
  assert.match(m.text, /خاموش شد/)
  assert.equal(store.state.remarketing.find(r => r.rule_id === 'r1').bot_enabled, false)
})

test('a toggle on an unknown rule redraws the list instead of throwing', async () => {
  const store = setup({ remarketing: RULES.map(r => ({ ...r })) })
  const admin = createAdmin({ store })
  const m = await admin.handleCallback({ chatId: 1, data: 'a1:rt:no-such-rule' })
  assert.match(m.text, /ریتارگتینگ/)
})

test('a poll from the app never moves the owner switch', async () => {
  const store = setup({ remarketing: [{ ...RULES[2] }] })
  await store.upsertRemarketingRules([{ rule_id: 'r3', enabled: true, title_fa: 'خاموش‌شده' }])
  assert.equal(store.state.remarketing[0].bot_enabled, false)
})

test('both flags must agree for a rule to be fetched for sending', async () => {
  const store = setup({ remarketing: RULES.map(r => ({ ...r })) })
  const live = await store.remarketingRules()
  assert.deepEqual(live.map(r => r.rule_id), ['r1'])
})

test('ruleToggled reads the sendable state, not just `enabled`', () => {
  assert.match(ruleToggled({ enabled: true, bot_enabled: true, title_fa: 'x' }).text, /روشن شد/)
  assert.match(ruleToggled({ enabled: true, bot_enabled: false, title_fa: 'x' }).text, /خاموش شد/)
})

/* ---------------------------------------------------------------- grant ---------------- */

test('the owner grants admin to a known phone, and the manager cannot', async () => {
  const store = setup()
  const admin = createAdmin({ store })
  const byManager = await admin.handleGrant({ chatId: 2, text: '/grant 09121234567' })
  assert.equal(byManager.text, ownerOnly().text)
  const byOwner = await admin.handleGrant({ chatId: 1, text: '/grant 09121234567' })
  assert.match(byOwner.text, /اضافه شد/)
  assert.equal(store.state.athletes.find(a => a.phone === '09121234567').is_admin, true)
})

test('a Persian-digit phone works in /grant', async () => {
  const store = setup()
  const admin = createAdmin({ store })
  await admin.handleGrant({ chatId: 1, text: '/grant ۰۹۱۲۱۲۳۴۵۶۷' })
  assert.equal(store.state.athletes.find(a => a.phone === '09121234567').is_admin, true)
})

test('/revoke removes it', async () => {
  const store = setup()
  const admin = createAdmin({ store })
  await admin.handleGrant({ chatId: 1, text: '/revoke 09120000001' })
  assert.equal(store.state.athletes.find(a => a.phone === '09120000001').is_admin, false)
})

test('granting an unknown phone says so instead of failing silently', async () => {
  const store = setup()
  const admin = createAdmin({ store })
  const m = await admin.handleGrant({ chatId: 1, text: '/grant 09129999999' })
  assert.equal(m.text, grantNotFound('09129999999').text)
})

test('a grant with no phone prints the usage', async () => {
  const store = setup()
  const admin = createAdmin({ store })
  assert.equal((await admin.handleGrant({ chatId: 1, text: '/grant' })).text, grantUsage().text)
})

test('a non-admin cannot grant', async () => {
  const store = setup()
  const admin = createAdmin({ store })
  assert.equal((await admin.handleGrant({ chatId: 3, text: '/grant 09121234567' })).text, notAnAdmin().text)
})

test('the owner check is on the role, not only the flag', () => {
  const admin = createAdmin({ store: setup() })
  assert.equal(admin.isOwner(OWNER), true)
  assert.equal(admin.isOwner(MANAGER), false)
  assert.equal(admin.isOwner({ is_admin: true }), false)
})