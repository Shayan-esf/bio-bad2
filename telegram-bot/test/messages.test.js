import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as M from '../lib/messages.js'
import { parseCallback, CALLBACKS, mainMenuKeyboard, prefsKeyboard } from '../lib/keyboards.js'

const NOW = new Date('2026-10-10T15:00:00Z') // 18:30 Tehran, Saturday

/* ------------------------------------------------------------ gates --------------- */

test('a stranger is asked for their phone, with the contact button', () => {
  const m = M.askForPhone()
  assert.match(m.text, /شماره موبایل/)
  assert.equal(m.keyboard.keyboard[0][0].request_contact, true)
})

test('an unregistered number gets the site link, never a dead end', () => {
  const m = M.notRegistered()
  assert.match(m.text, /ثبت نشده/)
  assert.equal(m.keyboard.inline_keyboard[0][0].url, 'https://bio.delbandcare.com:9443/')
})

test('welcome greets by name when there is one', () => {
  assert.match(M.welcome('علی').text, /علی/)
  assert.match(M.welcome('').text, /خوش آمدید/)
  assert.equal(M.welcome('علی').keyboard.inline_keyboard.length, 4)
})

test('already-linked is not an error', () => {
  assert.match(M.alreadyLinked('سارا').text, /قبلاً متصل/)
})

/* ------------------------------------------------------------ today --------------- */

test('no snapshot yet says so instead of showing an empty card', () => {
  const m = M.todayPlan(null, NOW)
  assert.match(m.text, /در حال آماده‌سازی/)
})

test("today's plan shows the routine name and the Jalali date", () => {
  const m = M.todayPlan({
    today_iso: '2026-10-10',
    today_routine_name: 'پوش — سینه و سرشانه',
    today_routine_emoji: '💪',
    today_is_rest: false,
    updated_at: '2026-10-10T14:00:00Z'
  }, NOW)
  assert.match(m.text, /پوش — سینه و سرشانه/)
  assert.match(m.text, /شنبه، ۱۸ مهر ۱۴۰۵/)
  assert.doesNotMatch(m.text, /آخرین به‌روزرسانی/)
})

test('a rest day reads as recovery, not as missing data', () => {
  const m = M.todayPlan({
    today_iso: '2026-10-10', today_is_rest: true, updated_at: '2026-10-10T14:00:00Z'
  }, NOW)
  assert.match(m.text, /روز استراحت/)
  assert.doesNotMatch(m.text, /در حال آماده‌سازی/)
})

test('a snapshot older than six hours is flagged as stale', () => {
  const m = M.todayPlan({
    today_iso: '2026-10-10', today_routine_name: 'پا', updated_at: '2026-10-10T06:00:00Z'
  }, NOW)
  assert.match(m.text, /آخرین به‌روزرسانی/)
})

/* ------------------------------------------------------------ membership ---------- */

test('an athlete with no membership is told how to get one', () => {
  assert.match(M.membershipCard(null).text, /اشتراکی برای حساب شما ثبت نشده/)
})

test('a normal membership card shows gym, plan, remaining and end date', () => {
  const m = M.membershipCard({
    gymName: 'باشگاه اکسیژن پرو',
    planName: 'اشتراک ۱۲ جلسه‌ای',
    totalSessions: 12,
    remainingSessions: 7,
    isUnlimited: false,
    endDate: '2026-11-01',
    daysRemaining: 22,
    isExpired: false,
    isExpiringSoon: false
  })
  assert.match(m.text, /باشگاه اکسیژن پرو/)
  assert.match(m.text, /۷ از ۱۲/)
  assert.match(m.text, /۱۰ آبان/)
  assert.match(m.text, /۲۲ روز/)
})

test('an unlimited membership shows the infinity mark, not a count', () => {
  const m = M.membershipCard({
    gymName: 'باشگاه', isUnlimited: true, totalSessions: 0, remainingSessions: null,
    endDate: '2026-11-01', daysRemaining: 5, isExpired: false, isExpiringSoon: false
  })
  assert.match(m.text, /نامحدود/)
  assert.doesNotMatch(m.text, /NaN/)
})

test('an expiring membership carries a warning line', () => {
  const m = M.membershipCard({
    gymName: 'باشگاه', totalSessions: 12, remainingSessions: 2, endDate: '2026-10-12',
    daysRemaining: 2, isExpired: false, isExpiringSoon: true
  })
  assert.match(m.text, /⚠️/)
  assert.match(m.text, /۲ روز/)
})

test('an expired membership says expired', () => {
  const m = M.membershipCard({
    gymName: 'باشگاه', totalSessions: 12, remainingSessions: 0, endDate: '2026-10-01',
    daysRemaining: 0, isExpired: true, isExpiringSoon: false
  })
  assert.match(m.text, /منقضی/)
})

test('no membership card ever renders a raw NaN', () => {
  for (const bad of [
    { gymName: 'x', totalSessions: null, remainingSessions: null, daysRemaining: null },
    { gymName: 'x', totalSessions: undefined, remainingSessions: undefined }
  ]) {
    assert.doesNotMatch(M.membershipCard(bad).text, /NaN|undefined|null/)
  }
})

/* ------------------------------------------------------------ classes ------------- */

test('no classes today is a plain sentence', () => {
  assert.match(M.classesToday([], '2026-10-10').text, /کلاسی برای شما ثبت نشده/)
})

test('classes render time, title, coach and room', () => {
  const m = M.classesToday([
    { title: 'کراس‌فیت', startTime: '18:30', coachName: 'علی امینی', room: 'سالن ۱' }
  ], '2026-10-10')
  assert.match(m.text, /۱۸:۳۰/)
  assert.match(m.text, /کراس‌فیت/)
  assert.match(m.text, /علی امینی/)
  assert.match(m.text, /سالن ۱/)
})

test('a class reminder names the minutes left', () => {
  const m = M.classReminder({ title: 'پیلاتس', startTime: '19:30', coachName: 'سارا' }, 45)
  assert.match(m.text, /پیلاتس/)
  assert.match(m.text, /۴۵ دقیقه/)
})

/* ------------------------------------------------------------ announcements ------- */

test('no announcements is not an error', () => {
  assert.match(M.announcementsList([]).text, /اطلاعیه‌ای وجود ندارد/)
})

test('a long announcement body is truncated', () => {
  const long = 'ا'.repeat(2000)
  const m = M.announcementBroadcast({ title: 'خبر', body: long })
  assert.ok(m.text.length < 800, `text was ${m.text.length} chars`)
  assert.match(m.text, /…/)
})

test('an announcement with a CTA gets a button, one without still gets the menu', () => {
  const withCta = M.announcementsList([{ title: 't', body: 'b', ctaText: 'بیشتر', ctaUrl: 'https://x' }])
  assert.ok(withCta.keyboard.inline_keyboard.some(row => row.some(b => b.url === 'https://x')))
  const none = M.announcementsList([{ title: 't', body: 'b' }])
  assert.ok(none.keyboard.inline_keyboard.length >= 2)
})

/* ------------------------------------------------------------ reminders ----------- */

test('expiry warning and final notice differ in tone', () => {
  assert.match(M.expiryNotice({ gymName: 'باشگاه', daysRemaining: 3, endDate: '2026-10-13' }).text, /۳ روز/)
  assert.match(M.expiryNotice({ gymName: 'باشگاه', expired: true }).text, /منقضی/)
})

test('prefs screen reflects the stored flags', () => {
  const k = prefsKeyboard({ workout: false, klass: true, expiry: true })
  assert.match(k.inline_keyboard[0][0].text, /⬜️/)
  assert.match(k.inline_keyboard[1][0].text, /✅/)
})

/* ------------------------------------------------------------ callbacks ----------- */

test('every callback a keyboard emits is parseable', () => {
  const buttons = mainMenuKeyboard().inline_keyboard.flat()
  for (const b of buttons) {
    if (!b.callback_data) continue
    assert.ok(parseCallback(b.callback_data), `unparsed: ${b.callback_data}`)
  }
})

test('unknown or foreign callback data is null, never a guess', () => {
  for (const v of ['', 'nope', 'v2:today', 'v1:unknown', null, undefined]) {
    assert.equal(parseCallback(v), null)
  }
})

test('a toggle callback names the column it flips', () => {
  assert.deepEqual(parseCallback('v1:tw'), { kind: 'toggle', field: 'reminder_workout' })
  assert.deepEqual(parseCallback(CALLBACKS.sub), { kind: 'sub' })
})