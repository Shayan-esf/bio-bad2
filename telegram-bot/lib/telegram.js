// A thin Telegram Bot API client. Injected everywhere it is used, so the tests never touch the
// network: `createTelegram({ token, fetch })` with a fake `fetch` is all a unit test needs.
//
// Telegram's own limits shape the design: about one message per second per chat, and roughly
// thirty per second overall. Every helper here therefore makes one call and does not retry on a
// 429 — retrying a failed send is the cron's job, where the ledger already knows what was sent.

const API = 'https://api.telegram.org'

export class TelegramError extends Error {
  constructor(method, status, description, retryAfter) {
    super(`telegram ${method} failed (${status}): ${description || 'unknown error'}`)
    this.name = 'TelegramError'
    this.method = method
    this.status = status
    this.retryAfter = retryAfter
  }
}

/**
 * @param {{ token: string, fetch?: typeof fetch, timeoutMs?: number }} options
 */
export function createTelegram({ token, fetch: fetchImpl = globalThis.fetch, timeoutMs = 8000 } = {}) {
  if (!token) throw new Error('createTelegram: token required')

  async function call(method, payload) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const res = await fetchImpl(`${API}/bot${token}/${method}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      })
      let body = null
      try { body = await res.json() } catch { /* a non-JSON error body is still an error */ }
      if (!res.ok || !body?.ok) {
        throw new TelegramError(method, res.status, body?.description, body?.parameters?.retry_after)
      }
      return body.result
    } finally {
      clearTimeout(timer)
    }
  }

  return {
    /** Send plain text with an optional keyboard. `keyboard` is the object Telegram expects. */
    sendMessage: (chatId, text, keyboard) => call('sendMessage', {
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      ...(keyboard ? { reply_markup: keyboard } : {})
    }),

    /** Replace a message's keyboard, so a tapped button cannot be tapped twice. */
    editMessageReplyMarkup: (chatId, messageId, keyboard) => call('editMessageReplyMarkup', {
      chat_id: chatId,
      message_id: messageId,
      ...(keyboard ? { reply_markup: keyboard } : {})
    }),

    answerCallbackQuery: (callbackQueryId, text) => call('answerCallbackQuery', {
      callback_query_id: callbackQueryId,
      ...(text ? { text } : {})
    }),

    setWebhook: (url, { secretToken, allowedUpdates } = {}) => call('setWebhook', {
      url,
      ...(secretToken ? { secret_token: secretToken } : {}),
      ...(allowedUpdates ? { allowed_updates: allowedUpdates } : {}),
      drop_pending_updates: true
    }),

    deleteWebhook: () => call('deleteWebhook', { drop_pending_updates: true }),

    getWebhookInfo: () => call('getWebhookInfo', {}),

    setMyCommands: commands => call('setMyCommands', { commands }),

    dispatch: call
  }
}

/** The commands shown in Telegram's own menu button. */
export const BOT_COMMANDS = [
  { command: 'start', description: 'شروع و اتصال حساب' },
  { command: 'menu', description: 'منوی اصلی' },
  { command: 'admin', description: 'پنل مدیریت (مدیران باشگاه)' },
  { command: 'unlink', description: 'قطع اتصال حساب' },
  { command: 'help', description: 'راهنما' }
]