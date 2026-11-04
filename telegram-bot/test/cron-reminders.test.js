import { test } from 'node:test'
import assert from 'node:assert/strict'
import { runReminders, todayFrom, classMinutesAway } from '../lib/cron/reminders.js'
import { fakeStore, fakeTelegram } from './fakes.js'

// 2026-10-10T03:30:00Z is 07:00 in Tehran (UTC+03:30, no DST since 2022).
const AT_7 = new Date('2026-10-10T03:30:00Z')

const ATHLETE = {
  uid: 'u1', phone: '09121234567', name: 'علی', gym_id: 'g1', telegram_chat_id: 100,
  tz: 'Asia/Tehran', opted_in: true,
  reminder_workout: true, reminder_class: true, reminder_expiry: true,
  reminder_time: '07:00'
}

const snapshot = (over = {}) => ({
  uid: 'u1',
  today_iso: '2026-10-10',
  today_routine_name: 'پوش',
  today_routine_emoji: '💪',
  today_is_rest: false,
  week_ahead: [],
  updated_at: AT_7.toISOString(),
  ...over
})

function setup(seed = {}) {
  return {
    store: fakeStore({ athletes: [ATHLETE], snapshots: [snapshot()], ...seed }),
    telegram: null
  }
}

/* ---------------------------------------------------------------- todayFrom --------------- */

test('todayFrom prefers the dated week entry', () => {
  const s = snapshot({
    today_routine_name: 'قدیمی',
    week_ahead: [{ iso: '2026-10-10', name: 'پا', emoji: '🦵' }]
  })
  assert.deepEqual(todayFrom(s, '2026-10-10'), { isRest: false, name: 'پا', emoji: '🦵' })
})

test('a week entry marked rest reads as rest', () => {
  const s = snapshot({ week_ahead: [{ iso: '2026-10-10', rest: true }] })
  assert.equal(todayFrom(s, '2026-10-10').isRest, true)
})

test('a week entry with no routine is a rest day', () => {
  const s = snapshot({ week_ahead: [{ iso: '2026-10-10' }] })
  assert.equal(todayFrom(s, '2026-10-10').isRest, true)
})

test("a snapshot for a different day is not presented as today's plan", () => {
  const s = snapshot({ today_iso: '2026-10-09' })
  assert.equal(todayFrom(s, '2026-10-10'), null)
})

test('no snapshot at all is null, never a crash', () => {
  assert.equal(todayFrom(null, '2026-10-10'), null)
  assert.equal(todayFrom(undefined, '2026-10-10'), null)
})

test('a snapshot with no today_iso falls back to its today_ fields', () => {
  const s = snapshot({ today_iso: null })
  assert.equal(todayFrom(s, '2026-10-10').name, 'پوش')
})

/* ---------------------------------------------------------------- workout ------------- */

test('the morning reminder fires at the athlete own time', async () => {
  const { store } = setup()
  const telegram = fakeTelegram()
  const summary = await runReminders({ store, telegram, now: AT_7 })
  assert.equal(summary.workoutSent, 1)
  assert.match(telegram.texts()[0], /پوش/)
})

test('it does not fire before the chosen time', async () => {
  const { store } = setup()
  const telegram = fakeTelegram()
  const summary = await runReminders({ store, telegram, now: new Date('2026-10-10T03:00:00Z') })
  assert.equal(summary.workoutSent, 0)
})

test('it catches up within the window', async () => {
  const { store } = setup()
  const telegram = fakeTelegram()
  const summary = await runReminders({ store, telegram, now: new Date('2026-10-10T03:55:00Z') })
  assert.equal(summary.workoutSent, 1)
})

test('it does not fire hours late', async () => {
  const { store } = setup()
  const telegram = fakeTelegram()
  const summary = await runReminders({ store, telegram, now: new Date('2026-10-10T09:00:00Z') })
  assert.equal(summary.workoutSent, 0)
})

test('a second run the same day sends nothing: the ledger holds', async () => {
  const { store } = setup()
  const telegram = fakeTelegram()
  await runReminders({ store, telegram, now: AT_7 })
  const second = await runReminders({ store, telegram, now: AT_7 })
  assert.equal(second.workoutSent, 0)
  assert.equal(telegram.sent().length, 1)
})

test('a rest day still gets a message', async () => {
  const { store } = setup({ snapshots: [snapshot({ today_is_rest: true, today_routine_name: '' })] })
  const telegram = fakeTelegram()
  await runReminders({ store, telegram, now: AT_7 })
  assert.match(telegram.texts()[0], /روز استراحت/)
})

test('an athlete who turned the workout reminder off is skipped', async () => {
  const { store } = setup({ athletes: [{ ...ATHLETE, reminder_workout: false }] })
  const telegram = fakeTelegram()
  const summary = await runReminders({ store, telegram, now: AT_7 })
  assert.equal(summary.workoutSent, 0)
})

test('an athlete with no snapshot gets no morning message', async () => {
  const { store } = setup({ snapshots: [] })
  const telegram = fakeTelegram()
  const summary = await runReminders({ store, telegram, now: AT_7 })
  assert.equal(summary.workoutSent, 0)
})

/* ---------------------------------------------------------------- classes ------------ */

test('a class 60 minutes away gets a reminder; one 5 hours away does not', async () => {
  // Now 18:30 Tehran; one class at 19:30 (60 min) and one at 23:00 (270 min).
  const now = new Date('2026-10-10T15:00:00Z')
  const { store } = setup({
    snapshots: [snapshot({ today_iso: '2026-10-10', week_ahead: [] })],
    classes: [
      { id: 'c1', gym_id: 'g1', title: 'نزدیک', start_hhmm: '19:30', schedule: [{ iso: '2026-10-10' }] },
      { id: 'c2', gym_id: 'g1', title: 'دور', start_hhmm: '23:00', schedule: [{ iso: '2026-10-10' }] }
    ]
  })
  const telegram = fakeTelegram()
  const summary = await runReminders({ store, telegram, now })
  assert.equal(summary.classSent, 1)
  assert.match(telegram.texts()[0], /نزدیک/)
})

test('the class reminder repeats only once in its window', async () => {
  const now = new Date('2026-10-10T15:00:00Z')
  const { store } = setup({
    classes: [{ id: 'c1', gym_id: 'g1', title: 'کلاس', start_hhmm: '19:30', schedule: [{ iso: '2026-10-10' }] }]
  })
  const telegram = fakeTelegram()
  await runReminders({ store, telegram, now })
  await runReminders({ store, telegram, now: new Date('2026-10-10T15:05:00Z') })
  assert.equal(telegram.sent().length, 1)
})

test("another gym's class is not this athlete business", async () => {
  const now = new Date('2026-10-10T15:00:00Z')
  const { store } = setup({
    classes: [{ id: 'c1', gym_id: 'other', title: 'کلاس دیگران', start_hhmm: '19:30', schedule: [{ iso: '2026-10-10' }] }]
  })
  const telegram = fakeTelegram()
  const summary = await runReminders({ store, telegram, now })
  assert.equal(summary.classSent, 0)
})

test('classMinutesAway prefers the schedule ISO stamp', () => {
  const now = new Date('2026-10-10T15:00:00Z')
  const row = { schedule: [{ iso: '2026-10-10', startIso: '2026-10-10T16:30:00Z' }] }
  assert.equal(classMinutesAway(now, row, '2026-10-10', '19:30', 'Asia/Tehran'), 90)
})

test('classMinutesAway falls back to parsing start_hhmm', () => {
  const now = new Date('2026-10-10T15:00:00Z')
  assert.equal(classMinutesAway(now, { schedule: [{ iso: '2026-10-10' }] }, '2026-10-10', '19:30', 'Asia/Tehran'), 60)
})

/* ---------------------------------------------------------------- fan-out ------------ */

test('one failing athlete does not stop the rest', async () => {
  const { store } = setup({
    athletes: [ATHLETE, { ...ATHLETE, uid: 'u2', phone: '09120000000', telegram_chat_id: 200 }],
    snapshots: [snapshot(), snapshot({ uid: 'u2' })]
  })
  const telegram = fakeTelegram()
  const realSend = telegram.sendMessage.bind(telegram)
  telegram.sendMessage = async (chatId, ...rest) => {
    if (chatId === 100) throw new Error('blocked by user')
    return realSend(chatId, ...rest)
  }
  const summary = await runReminders({ store, telegram, now: AT_7 })
  assert.equal(summary.failed, 1)
  assert.equal(summary.workoutSent, 1)
})