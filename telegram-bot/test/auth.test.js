import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createAuth } from '../lib/auth.js'
import { fakeStore } from './fakes.js'

const ATHLETE = { uid: 'u1', phone: '09121234567', name: 'علی', gym_id: 'g1', telegram_chat_id: null }

test('an unknown phone is refused, with the site link', async () => {
  const auth = createAuth({ store: fakeStore({ athletes: [ATHLETE] }) })
  const r = await auth.handleContact({ chatId: 100, fromId: 100, contact: { user_id: 100, phone_number: '+989120000000' } })
  assert.equal(r.kind, 'unknown-phone')
  assert.match(r.message.text, /ثبت نشده/)
})

test('a matching phone links the chat and welcomes the athlete', async () => {
  const store = fakeStore({ athletes: [ATHLETE] })
  const auth = createAuth({ store })
  const r = await auth.handleContact({ chatId: 100, fromId: 100, contact: { user_id: 100, phone_number: '+989121234567' } })
  assert.equal(r.kind, 'linked')
  assert.match(r.message.text, /علی/)
  assert.equal((await store.athleteByChat(100)).uid, 'u1')
})

test('the Persian spelling of the same number also links', async () => {
  const store = fakeStore({ athletes: [ATHLETE] })
  const auth = createAuth({ store })
  const r = await auth.handleContact({ chatId: 100, fromId: 100, contact: { user_id: 100, phone_number: '۰۹۱۲۱۲۳۴۵۶۷' } })
  assert.equal(r.kind, 'linked')
})

test('a chat cannot take a phone another chat already holds', async () => {
  const store = fakeStore({ athletes: [{ ...ATHLETE, telegram_chat_id: 999 }] })
  const auth = createAuth({ store })
  const r = await auth.handleContact({ chatId: 100, fromId: 100, contact: { user_id: 100, phone_number: '09121234567' } })
  assert.equal(r.kind, 'taken')
  assert.equal((await store.athleteByPhone('09121234567')).telegram_chat_id, 999)
})

test('re-sharing your own number is not an error', async () => {
  const store = fakeStore({ athletes: [{ ...ATHLETE, telegram_chat_id: 100 }] })
  const auth = createAuth({ store })
  const r = await auth.handleContact({ chatId: 100, fromId: 100, contact: { user_id: 100, phone_number: '09121234567' } })
  assert.equal(r.kind, 'already-linked')
})

test('a forwarded contact card is refused: the card must be the sender own', async () => {
  const store = fakeStore({ athletes: [ATHLETE] })
  const auth = createAuth({ store })
  const r = await auth.handleContact({ chatId: 100, fromId: 100, contact: { user_id: 777, phone_number: '09121234567' } })
  assert.equal(r.kind, 'foreign-contact')
  assert.equal((await store.athleteByPhone('09121234567')).telegram_chat_id, null)
})

test('a contact with no usable number is refused, not linked', async () => {
  const store = fakeStore({ athletes: [ATHLETE] })
  const auth = createAuth({ store })
  for (const phone_number of ['', 'abc', undefined, null]) {
    const r = await auth.handleContact({ chatId: 100, fromId: 100, contact: { user_id: 100, phone_number } })
    assert.equal(r.kind, 'bad-phone', JSON.stringify(phone_number))
  }
})

test('linking is atomic: a concurrent claim by another chat loses', async () => {
  const store = fakeStore({ athletes: [ATHLETE] })
  const auth = createAuth({ store })
  const [first, second] = await Promise.all([
    auth.handleContact({ chatId: 100, fromId: 100, contact: { user_id: 100, phone_number: '09121234567' } }),
    auth.handleContact({ chatId: 200, fromId: 200, contact: { user_id: 200, phone_number: '09121234567' } })
  ])
  const kinds = [first.kind, second.kind].sort()
  assert.deepEqual(kinds, ['linked', 'taken'])
})

test('unlink releases the chat so the athlete can re-link', async () => {
  const store = fakeStore({ athletes: [{ ...ATHLETE, telegram_chat_id: 100 }] })
  const auth = createAuth({ store })
  const r = await auth.unlink(100)
  assert.equal(r.kind, 'unlinked')
  assert.equal(await store.athleteByChat(100), null)
})

test('unlinking when not linked asks for the phone instead of erroring', async () => {
  const auth = createAuth({ store: fakeStore({ athletes: [ATHLETE] }) })
  const r = await auth.unlink(4242)
  assert.equal(r.kind, 'not-linked')
})

test('athleteFor is null for a stranger', async () => {
  const auth = createAuth({ store: fakeStore({ athletes: [ATHLETE] }) })
  assert.equal(await auth.athleteFor(999), null)
})