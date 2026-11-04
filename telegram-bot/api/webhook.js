// POST /api/webhook — the only endpoint Telegram talks to.
//
// Two rules decide the shape of this file:
//   1. Verify the secret header before parsing anything. Telegram sets
//      X-Telegram-Bot-Api-Secret-Token to the string passed to setWebhook; anything else is a
//      stranger and gets a 401 with no detail.
//   2. Always answer 2xx, even when the handler fails. Telegram retries a non-2xx update forever,
//      and a retry cannot succeed where the first attempt did not — it just multiplies the failure
//      and eventually disables the webhook. A logged 200 is the honest answer.

import { createRuntime, json, bodyOf } from '../lib/runtime.js'
import { webhookAuthorized } from '../lib/config.js'
import { pace } from '../lib/rate-limit.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'POST only' })

  let runtime
  try {
    runtime = createRuntime()
  } catch (error) {
    // A misconfigured deploy answers 500 so the operator notices, rather than 401 which reads as
    // "the caller is wrong".
    console.error('webhook: configuration error', error.message)
    return json(res, 500, { error: 'not configured' })
  }

  if (!webhookAuthorized(req, runtime.config)) return json(res, 401, { error: 'unauthorized' })

  let update
  try {
    update = await bodyOf(req)
  } catch {
    return json(res, 400, { error: 'invalid body' })
  }
  if (!update || typeof update !== 'object') return json(res, 400, { error: 'invalid body' })

  // Telegram retries carry the same update_id. Claiming it first means a duplicate is a no-op,
  // and a claim failure (any database problem) must not swallow the update: log and continue.
  const updateId = Number(update.update_id)
  if (Number.isFinite(updateId)) {
    try {
      const fresh = await runtime.store.claimUpdate(updateId)
      if (!fresh) return json(res, 200, { ok: true, duplicate: true })
    } catch (error) {
      console.error('webhook: could not claim update', updateId, error.message)
    }
  }

  const send = async (chatId, message) => {
    await pace(chatId)
    return runtime.telegram.sendMessage(chatId, message.text, message.keyboard)
  }
  const answer = async (callbackQueryId, text) => {
    if (!callbackQueryId) return undefined
    return runtime.telegram.answerCallbackQuery(callbackQueryId, text)
  }

  try {
    await runtime.handler.handle(update, { send, answer })
  } catch (error) {
    console.error('webhook: handler failed', updateId, error.message)
    // Best effort: tell the athlete something went wrong instead of going silent.
    const chatId = update?.message?.chat?.id || update?.callback_query?.message?.chat?.id
    if (chatId) {
      try {
        await send(chatId, { text: '⚠️ خطایی رخ داد. لطفاً دوباره تلاش کنید.', keyboard: undefined })
      } catch { /* the original error is already logged; this is cosmetic */ }
    }
  }

  return json(res, 200, { ok: true })
}