import { test } from 'node:test'
import assert from 'node:assert/strict'
import { runRemarketing, isDue, renderRule, toRow, fetchRules, siteUrl, RETARGET_WINDOW_MIN } from '../lib/cron/remarketing.js'
import { fakeStore, fakeTelegram } from './fakes.js'

// 2026-10-10T03:30:00Z is 07:00 in Tehran (UTC+03:30, no DST since 2022).
const AT_7 = new Date('2026-10-10T03:30:00Z')

const ATHLETE = {
  uid: 'u1', phone: '09121234567', name: 'علی', gym_id: 'g1', telegram_chat_id: 100,
  tz: 'Asia/Tehran', opted_in: true, coach_name: 'شایان', gym_name: 'اکسیژن'
}

const snapshot = (over = {}) => ({
  uid: 'u1', today_iso: '2026-10-10', today_routine_name: 'پوش',
  updated_at: AT_7.toISOString(),
  membership: {
    gymName: 'اکسیژن', tier: 'plus', totalSessions: 12, remainingSessions: 5,
    isUnlimited: false, endDate: '2026-12-01', daysRemaining: 40,
    isExpired: false, isExpiringSoon: false
  },
  ...over
})

const rule = over => ({
  rule_id: 'workout_today_morning', enabled: true, bot_enabled: true, category: 'workout',
  trigger_hour: 7, threshold_days: null, title_fa: 'برنامه تمرینی امروز',
  desc_fa: 'نوبت اجرای جلسه «{routineName}» فرا رسیده است.',
  action_label: 'مشاهده برنامه', action_type: 'route', route: '/plan', discount_code: null,
  ...over
})

const setup = (seed = {}) => ({
  store: fakeStore({ athletes: [ATHLETE], snapshots: [snapshot()], ...seed }),
  telegram: fakeTelegram()
})

const noFetch = async () => ({ ok: false, status: 0, json: async () => ({}) })

/* ---------------------------------------------------------------- rendering ----------- */

test('the placeholders in the app copy are filled from the snapshot', () => {
  const m = renderRule(rule(), ATHLETE, snapshot(), '2026-10-10')
  assert.match(m.text, /پوش/)
  assert.doesNotMatch(m.text, /\{routineName\}/)
})

test('an absent routine leaves no literal placeholder behind', () => {
  const m = renderRule(rule(), ATHLETE, snapshot({ today_routine_name: null }), '2026-10-10')
  assert.doesNotMatch(m.text, /\{routineName\}|undefined/)
})

test('the discount placeholder is filled when the rule carries a code', () => {
  const m = renderRule(rule({ desc_fa: 'کد {discountCode}', discount_code: 'BIO-PLUS-30' }), ATHLETE, snapshot(), '2026-10-10')
  assert.match(m.text, /BIO-PLUS-30/)
})

test('an action button points at the site, and a nonsense route falls back to the root', () => {
  assert.equal(siteUrl('/plan', 'https://bio.test/'), 'https://bio.test/plan')
  assert.equal(siteUrl('not-a-route', 'https://bio.test/'), 'https://bio.test/')
  assert.equal(siteUrl(null, 'https://bio.test/'), 'https://bio.test/')
})

test('no action label means no button, not a dead one', () => {
  const m = renderRule(rule({ action_label: null }), ATHLETE, snapshot(), '2026-10-10')
  assert.deepEqual(m.keyboard.inline_keyboard, [])
})

/* ---------------------------------------------------------------- isDue --------------- */

test('an hourly rule is due inside its window and not before it', () => {
  assert.equal(isDue(rule(), ATHLETE, snapshot(), AT_7), true)
  // 06:00 Tehran — an hour early.
  assert.equal(isDue(rule(), ATHLETE, snapshot(), new Date('2026-10-10T02:30:00Z')), false)
  // 09:00 Tehran — past the 45-minute window.
  assert.equal(isDue(rule(), ATHLETE, snapshot(), new Date('2026-10-10T05:30:00Z')), false)
})

test('an hourly rule with no plan today does not fire', () => {
  assert.equal(isDue(rule(), ATHLETE, snapshot({ today_routine_name: null }), AT_7), false)
})

test('a rule switched off in the bot or in the app is never due', () => {
  assert.equal(isDue(rule({ bot_enabled: false }), ATHLETE, snapshot(), AT_7), false)
  assert.equal(isDue(rule({ enabled: false }), ATHLETE, snapshot(), AT_7), false)
})

test('an unlinked athlete is never due anything', () => {
  assert.equal(isDue(rule(), { ...ATHLETE, telegram_chat_id: null }, snapshot(), AT_7), false)
})

test('the inactivity rule fires only once the athlete has actually been idle', () => {
  const inactive = rule({
    rule_id: 'inactivity_reengagement', trigger_hour: null, threshold_days: 3, category: 'workout',
    title_fa: 'دلتنگ تمرینت شدیم!', desc_fa: '{days} روز از آخرین تمرین گذشته.'
  })
  const recent = snapshot({ updated_at: AT_7.toISOString() })
  assert.equal(isDue(inactive, ATHLETE, recent, AT_7), false)

  const stale = snapshot({ updated_at: new Date('2026-10-05T03:30:00Z').toISOString() })
  assert.equal(isDue(inactive, ATHLETE, stale, AT_7), true)
})

test('a no-snapshot athlete is treated as idle, not skipped', () => {
  const inactive = rule({ rule_id: 'inactivity_reengagement', trigger_hour: null, threshold_days: 3 })
  assert.equal(isDue(inactive, ATHLETE, null, AT_7), true)
})

test('the subscription rule fires on exactly its threshold day, and not on an expired pass', () => {
  const sub = rule({
    rule_id: 'sub_expiring_soon', trigger_hour: null, threshold_days: 4, category: 'remarketing',
    title_fa: 'انقضای اشتراک', desc_fa: 'فقط {days} روز تا پایان اشتراک؛ کد {discountCode}.',
    discount_code: 'BIO-PLUS-30'
  })
  assert.equal(isDue(sub, ATHLETE, snapshot({ membership: { ...snapshot().membership, daysRemaining: 4 } }), AT_7), true)
  assert.equal(isDue(sub, ATHLETE, snapshot({ membership: { ...snapshot().membership, daysRemaining: 5 } }), AT_7), false)
  assert.equal(isDue(sub, ATHLETE, snapshot({ membership: { ...snapshot().membership, daysRemaining: 4, isExpired: true } }), AT_7), false)
  assert.equal(isDue(sub, ATHLETE, null, AT_7), false)
})

test('a health threshold rule is skipped rather than sent blind', () => {
  const weigh = rule({ rule_id: 'weight_overdue', trigger_hour: null, threshold_days: 5, category: 'health' })
  assert.equal(isDue(weigh, ATHLETE, snapshot(), AT_7), false)
})

test('the milestone rule needs a plan and a finite pass', () => {
  const paywall = rule({ rule_id: 'free_tier_paywall', trigger_hour: null, threshold_days: null, threshold_workouts: 3, category: 'remarketing' })
  assert.equal(isDue(paywall, ATHLETE, snapshot(), AT_7), true)
  assert.equal(isDue(paywall, ATHLETE, snapshot({ membership: { isUnlimited: true } }), AT_7), false)
  assert.equal(isDue(paywall, ATHLETE, snapshot({ today_routine_name: null }), AT_7), false)
})

test('a rule with no trigger of any kind is never due', () => {
  assert.equal(isDue(rule({ trigger_hour: null }), ATHLETE, snapshot(), AT_7), false)
})

test('RETARGET_WINDOW_MIN covers a missed cron tick', () => {
  assert.ok(RETARGET_WINDOW_MIN >= 15)
})

/* ---------------------------------------------------------------- run ------------------ */

test('a due rule sends once, and a second run the same day sends nothing', async () => {
  const { store, telegram } = setup({ remarketing: [rule()] })
  const first = await runRemarketing({ store, telegram, appUrl: 'https://app.test/', fetchImpl: noFetch, now: AT_7 })
  assert.equal(first.sent, 1)
  assert.match(telegram.texts()[0], /پوش/)

  const second = await runRemarketing({ store, telegram, appUrl: 'https://app.test/', fetchImpl: noFetch, now: AT_7 })
  assert.equal(second.sent, 0)
  assert.equal(telegram.sent().length, 1)
})

test('one failing athlete does not stop the others', async () => {
  const store = fakeStore({
    athletes: [ATHLETE, { ...ATHLETE, uid: 'u2', phone: '09120000000', telegram_chat_id: 200 }],
    snapshots: [snapshot(), snapshot({ uid: 'u2' })],
    remarketing: [rule()]
  })
  const telegram = fakeTelegram()
  const real = telegram.sendMessage.bind(telegram)
  telegram.sendMessage = async (chatId, ...rest) => {
    if (chatId === 100) throw new Error('blocked by user')
    return real(chatId, ...rest)
  }
  const summary = await runRemarketing({ store, telegram, appUrl: 'https://app.test/', fetchImpl: noFetch, now: AT_7 })
  assert.equal(summary.failed, 1)
  assert.equal(summary.sent, 1)
})

test('the app being down does not stop the rules already mirrored', async () => {
  const { store, telegram } = setup({ remarketing: [rule()] })
  const summary = await runRemarketing({
    store, telegram, appUrl: 'https://app.test/',
    fetchImpl: async () => { throw new Error('ECONNREFUSED') },
    now: AT_7
  })
  assert.equal(summary.fetched, 0)
  assert.equal(summary.sent, 1)
})

test('rules are mirrored from the app before anything is sent', async () => {
  const { store, telegram } = setup()
  const remote = [{
    id: 'workout_today_morning', enabled: true, category: 'workout', triggerHour: 7,
    titleFa: 'برنامه تمرینی امروز', descFa: 'جلسه «{routineName}»', actionLabelFa: 'مشاهده', route: '/plan'
  }]
  const summary = await runRemarketing({
    store, telegram, appUrl: 'https://app.test/',
    fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ rules: remote }) }),
    now: AT_7
  })
  assert.equal(summary.fetched, 1)
  assert.equal(summary.sent, 1)
  assert.equal(store.state.remarketing[0].rule_id, 'workout_today_morning')
})

test('no athletes at all is a no-op, not an error', async () => {
  const { store, telegram } = setup({ athletes: [], remarketing: [rule()] })
  const summary = await runRemarketing({ store, telegram, appUrl: 'https://app.test/', fetchImpl: noFetch, now: AT_7 })
  assert.equal(summary.sent, 0)
  assert.equal(summary.rules, 1)
})

test('a malformed app response yields no rules and no crash', async () => {
  assert.deepEqual(await fetchRules('https://app.test/', async () => ({ ok: true, json: async () => ({ rules: 'nope' }) })), [])
  assert.deepEqual(await fetchRules('https://app.test/', async () => ({ ok: false, status: 500, json: async () => ({}) })), [])
  assert.deepEqual(await fetchRules('not a url', async () => ({ ok: true, json: async () => ({}) })), [])
})

test('toRow maps the app rule shape onto the mirror', () => {
  const row = toRow({
    id: 'x', enabled: true, category: 'remarketing', tone: 'amber', triggerHour: 7,
    thresholdDays: 4, titleFa: 't', descFa: 'd', actionLabelFa: 'a', actionType: 'route',
    route: '/r', discountCode: 'C'
  })
  assert.equal(row.rule_id, 'x')
  assert.equal(row.trigger_hour, 7)
  assert.equal(row.threshold_days, 4)
  assert.equal(row.discount_code, 'C')
  assert.equal(row.bot_enabled, undefined, 'the owner switch is not the app poll business')
})