// The bot's normalizePhone must agree with the app's, or an athlete who exists is told they do not.
// Every case here is run through BOTH copies: the app's (imported straight from the monorepo — a
// test may reach across, the deployed bot may not) and the bot's own.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizePhone as botNormalize, isIranianMobile } from '../lib/phone.js'
import { normalizePhone as appNormalize } from '../../api/password.js'

const CASES = [
  ['09121234567', '09121234567'],
  ['۰۹۱۲۱۲۳۴۵۶۷', '09121234567'],          // Persian digits
  ['٠٩١٢١٢٣٤٥٦٧', '09121234567'],          // Arabic-Indic digits
  ['+989121234567', '09121234567'],
  ['00989121234567', '09121234567'],
  ['989121234567', '09121234567'],
  ['9121234567', '09121234567'],
  ['0912 123 4567', '09121234567'],
  ['0912-123-4567', '09121234567'],
  ['(0912) 1234567', '09121234567'],
  ['  09121234567  ', '09121234567'],
  ['+1 415 555 2671', '+14155552671'],       // a foreign number the app also accepts
  ['', null],
  ['   ', null],
  ['abc', null],
  ['0912', null],
  ['12345', null],
  [null, null],
  [undefined, null],
  [9121234567, null]                         // not a string
]

test('the bot copy normalizes exactly like the app', () => {
  for (const [input, expected] of CASES) {
    assert.equal(botNormalize(input), expected, `bot: ${JSON.stringify(input)}`)
    assert.equal(appNormalize(input), expected, `app: ${JSON.stringify(input)}`)
  }
})

test('the two copies never disagree on a case', () => {
  for (const [input] of CASES) {
    assert.equal(
      botNormalize(input),
      appNormalize(input),
      `disagreement on ${JSON.stringify(input)}: bot=${botNormalize(input)} app=${appNormalize(input)}`
    )
  }
})

test('non-string input is not a phone number', () => {
  for (const v of [null, undefined, 9121234567, {}, [], true]) {
    assert.equal(botNormalize(v), null)
  }
})

test('isIranianMobile only accepts the canonical mobile shape', () => {
  assert.equal(isIranianMobile('09121234567'), true)
  assert.equal(isIranianMobile('+14155552671'), false)
  assert.equal(isIranianMobile('0912123456'), false)
  assert.equal(isIranianMobile(null), false)
})