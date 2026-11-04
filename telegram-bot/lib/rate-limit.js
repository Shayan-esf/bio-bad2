// Per-chat pacing. Telegram allows about one message per second to a single chat and roughly
// thirty per second overall; a broadcast to three hundred athletes that ignores both gets answered
// with 429s and loses messages. In a serverless runtime a module-level map only spans one
// invocation, which is exactly the scope that matters here: one cron pass, one webhook call.
//
// This is not a security control. It exists so a fan-out is spread out, not so abuse is stopped.

const lastSentAt = new Map()

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

/**
 * Waits until `chatId` may be messaged again, then records the attempt.
 * @param {number|string} chatId
 * @param {{ minIntervalMs?: number }} [options]
 */
export async function pace(chatId, { minIntervalMs = 1000 } = {}) {
  const key = String(chatId)
  const last = lastSentAt.get(key) || 0
  const wait = last + minIntervalMs - Date.now()
  if (wait > 0) await sleep(wait)
  lastSentAt.set(key, Date.now())
}

/** Forget a chat's history — used by tests so a run does not sleep. */
export const resetPacing = () => lastSentAt.clear()

/**
 * Runs `fn` over `items` in order, in chunks of `size`, pausing `pauseMs` between chunks.
 * Sequential on purpose: Telegram's per-chat limit is the binding constraint and the fan-out is
 * small (one gym, a few hundred athletes at most).
 *
 * @template T, R
 * @param {T[]} items
 * @param {(item: T, index: number) => Promise<R>} fn
 * @param {{ size?: number, pauseMs?: number }} [options]
 * @returns {Promise<Array<{ ok: boolean, value?: R, error?: Error }>>}
 */
export async function pacedFanOut(items, fn, { size = 25, pauseMs = 900 } = {}) {
  const results = []
  for (let i = 0; i < items.length; i++) {
    try {
      results.push({ ok: true, value: await fn(items[i], i) })
    } catch (error) {
      results.push({ ok: false, error })
    }
    if ((i + 1) % size === 0 && i + 1 < items.length) await sleep(pauseMs)
  }
  return results
}