import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHandler } from '../lib/handler.js'
import { createAuth } from '../lib/auth.js'
import { createAdmin } from '../lib/admin.js'
import { fakeStore, recorder } from './fakes.js'

const LINKED = {
  uid: 'u1', phone: '09121234567', name: 'علی', gym_id: 'g1',
  telegram_chat_id: 100, tz: 'Asia/Tehran',
  reminder_workout: true, reminder_class: true, reminder_expiry: true
}

const SNAPSHOT = {
  uid: 'u1',
  today_iso: '2026-10-10',
  today_routine_name: 'پوش',
  today_routine_emoji: '💪',
  today_is_rest: false,
  week_ahead: [],
  membership: {
    gymName: 'باشگاه اکسیژن پرو', planName: '۱۲ جلسه‌ای', totalSessions: 12,
    remainingSessions: 5, isUnlimited: false, endDate: '2026-11-01',
    daysRemaining: 22, isExpired: false, isExpiringSoon: false
  },
  updated_at: new Date().toISOString()
}

function setup(seed = {}) {
  const store = fakeStore({ athletes: [LINKED], snapshots: [SNAPSHOT], ...seed })
  const auth = createAuth({ store })
  const admin = createAdmin({ store })
  const handler = createHandler({ store, auth, admin })
  const rec = recorder()
  return { store, auth, admin, handler, ...rec }
}

/** A handler with no admin surface at all, as a deployment without it would be wired. */
function setupNoAdmin(seed = {}) {
  const store = fakeStore({ athletes: [LINKED], snapshots: [SNAPSHOT], ...seed })
  const auth = createAuth({ store })
  const handler = createHandler({ store, auth })
  return { store, auth, handler, ...recorder() }
}

const message = (text, chatId = 100) => ({ update_id: 1, message: { message_id: 1, chat: { id: chatId }, from: { id: chatId }, text } })
const callback = (data, chatId = 100) => ({
  update_id: 2,
  callback_query: { id: 'cb1', from: { id: chatId }, data, message: { message_id: 9, chat: { id: chatId } } }
})

test('/start from a stranger asks for the phone', async () => {
  const { handler, send, answer, texts } = setup()
  await handler.handle(message('/start', 999), { send, answer })
  assert.match(texts()[0], /شماره موبایل/)
})

test('/start from a linked athlete shows the menu', async () => {
  const { handler, send, answer, texts } = setup()
  await handler.handle(message('/start'), { send, answer })
  assert.match(texts()[0], /علی/)
})

test('/start@ThisBot is the same command', async () => {
  const { handler, send, answer, texts } = setup()
  await handler.handle(message('/start@delband_bot'), { send, answer })
  assert.match(texts()[0], /علی/)
})

test('a random message from a linked athlete returns the menu, never silence', async () => {
  const { handler, send, answer, texts } = setup()
  await handler.handle(message('سلام'), { send, answer })
  assert.equal(texts().length, 1)
  assert.match(texts()[0], /یکی از گزینه‌ها/)
})

test('a typed phone number is not accepted as proof of ownership', async () => {
  const { handler, send, answer, texts } = setup()
  await handler.handle(message('09121234567', 999), { send, answer })
  assert.match(texts()[0], /شماره موبایل/) // still asking for the button
})

test('/help and /unlink answer', async () => {
  const { handler, send, answer, texts } = setup()
  await handler.handle(message('/help'), { send, answer })
  await handler.handle(message('/unlink'), { send, answer })
  assert.match(texts()[0], /دکمه‌های زیر/)
  assert.match(texts()[1], /قطع شد/)
})

test('the today callback renders the routine', async () => {
  const { handler, send, answer, texts } = setup()
  await handler.handle(callback('v1:today'), { send, answer })
  assert.match(texts()[0], /پوش/)
})

test('the subscription callback renders the membership card', async () => {
  const { handler, send, answer, texts } = setup()
  await handler.handle(callback('v1:sub'), { send, answer })
  assert.match(texts()[0], /۵ از ۱۲/)
})

test('the announcements callback renders what the store holds', async () => {
  const { handler, send, answer, texts } = setup({
    announcements: [{ source_id: 'a1', title: 'تعطیلی سالن', body: 'شنبه تعطیل است.', published_at: '2026-10-01' }]
  })
  await handler.handle(callback('v1:ann'), { send, answer })
  assert.match(texts()[0], /تعطیلی سالن/)
})

test('the classes callback lists today and sorts by start time', async () => {
  const today = new Date().toISOString().slice(0, 10)
  const { handler, send, answer, texts } = setup({
    classes: [
      { id: 'c2', gym_id: 'g1', title: 'دیرتر', start_hhmm: '19:30', schedule: [{ iso: today }] },
      { id: 'c1', gym_id: 'g1', title: 'زودتر', start_hhmm: '10:00', schedule: [{ iso: today }] }
    ]
  })
  await handler.handle(callback('v1:classes'), { send, answer })
  const text = texts()[0]
  assert.ok(text.indexOf('زودتر') < text.indexOf('دیرتر'))
})

test("classes from another gym are not shown", async () => {
  const today = new Date().toISOString().slice(0, 10)
  const { handler, send, answer, texts } = setup({
    classes: [{ id: 'c9', gym_id: 'other', title: 'باشگاه دیگر', start_hhmm: '10:00', schedule: [{ iso: today }] }]
  })
  await handler.handle(callback('v1:classes'), { send, answer })
  assert.doesNotMatch(texts()[0], /باشگاه دیگر/)
})

test('a toggle flips the flag and redraws the screen', async () => {
  const { handler, store, send, answer, out } = setup()
  await handler.handle(callback('v1:tw'), { send, answer })
  assert.equal((await store.athleteByPhone('09121234567')).reminder_workout, false)
  // The state is shown on the keyboard, not in the body text: the closed box is the off flag.
  const prefs = out.find(m => m.keyboard?.inline_keyboard?.[0]?.[0]?.callback_data === 'v1:tw')
  assert.match(prefs.keyboard.inline_keyboard[0][0].text, /⬜️/)
})

test('every callback is answered so no button spins forever', async () => {
  const { handler, send, answer, out } = setup()
  await handler.handle(callback('v1:today'), { send, answer })
  assert.ok(out.some(m => m.answered === 'cb1'))
})

test('a callback from a stranger is answered, then asks for the phone', async () => {
  const { handler, send, answer, texts } = setup()
  await handler.handle(callback('v1:today', 999), { send, answer })
  assert.match(texts()[0], /شماره موبایل/)
})

test('unknown callback data does not throw and does not reply', async () => {
  const { handler, send, answer, texts } = setup()
  await handler.handle(callback('v9:nonsense'), { send, answer })
  assert.equal(texts().length, 0)
})

test('an unexpected update shape is ignored, not thrown on', async () => {
  const { handler, send, answer } = setup()
  await handler.handle({ update_id: 5 }, { send, answer })
  await handler.handle({ update_id: 6, edited_message: {} }, { send, answer })
  await handler.handle(null, { send, answer })
})

test('a contact message links and welcomes', async () => {
  const { handler, send, answer, texts } = setup({
    athletes: [{ ...LINKED, telegram_chat_id: null }]
  })
  await handler.handle({
    update_id: 7,
    message: { message_id: 1, chat: { id: 100 }, from: { id: 100 }, contact: { user_id: 100, phone_number: '09121234567' } }
  }, { send, answer })
  assert.match(texts()[0], /خوش آمدید|قبلاً متصل/)
})

test('an athlete with no snapshot still gets a plain answer', async () => {
  const { handler, send, answer, texts } = setup({ snapshots: [] })
  await handler.handle(callback('v1:today'), { send, answer })
  assert.match(texts()[0], /در حال آماده‌سازی/)
  await handler.handle(callback('v1:sub'), { send, answer })
  assert.match(texts()[1], /اشتراکی برای حساب شما ثبت نشده/)
})

/* ------------------------------------------------------------ admin surface --------- */

const OWNER = { ...LINKED, is_admin: true, admin_role: 'owner', phone: '09333007274' }

test('/admin opens the panel for an admin', async () => {
  const { handler, send, answer, texts } = setup({ athletes: [OWNER] })
  await handler.handle(message('/admin'), { send, answer })
  assert.match(texts()[0], /پنل مدیریت/)
})

test('/admin refuses a plain athlete, who still gets their own menu', async () => {
  const { handler, send, answer, texts } = setup()
  await handler.handle(message('/admin'), { send, answer })
  assert.doesNotMatch(texts()[0], /پنل مدیریت/)
})

test('an admin callback is routed to the admin surface, not the athlete menu', async () => {
  const { handler, send, answer, texts } = setup({ athletes: [OWNER] })
  await handler.handle(callback('a1:analytics'), { send, answer })
  assert.match(texts()[0], /کل کاربران/)
})

test('an admin callback from a non-admin shows no report', async () => {
  const { handler, send, answer, texts } = setup()
  await handler.handle(callback('a1:analytics'), { send, answer })
  assert.doesNotMatch(texts()[0], /کل کاربران/)
})

test('the athlete buttons still work for an admin', async () => {
  const { handler, send, answer, texts } = setup({ athletes: [OWNER] })
  await handler.handle(callback('v1:today'), { send, answer })
  assert.match(texts()[0], /پوش/)
})

test('/grant is reachable from the handler, owner only', async () => {
  const { handler, store, send, answer, texts } = setup({
    athletes: [OWNER, { ...LINKED, uid: 'u2', phone: '09129999999', telegram_chat_id: 200 }]
  })
  await handler.handle(message('/grant 09129999999'), { send, answer })
  assert.match(texts()[0], /اضافه شد/)
  assert.equal(store.state.athletes.find(a => a.phone === '09129999999').is_admin, true)
})

test('a deployment with no admin surface treats /admin as any other message', async () => {
  const { handler, send, answer, texts } = setupNoAdmin()
  await handler.handle(message('/admin'), { send, answer })
  assert.doesNotMatch(texts()[0], /پنل مدیریت/)
  assert.equal(texts().length, 1)
})