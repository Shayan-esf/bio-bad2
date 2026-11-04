// The webhook's decision layer, separate from the HTTP function so the whole conversation can be
// driven with a fake store and a fake Telegram client and asserted on.
//
// One rule above all others: this always answers. A handler that throws poisons the update —
// Telegram retries it forever, and the athlete sees a bot that ignores them. So every branch
// produces a reply, including "I did not understand that".

import { parseCallback } from './keyboards.js'
import * as M from './messages.js'
import { toLatinDigits } from './persian.js'
import { localParts } from './schedule.js'
import { parseAdminCallback } from './admin-messages.js'

/**
 * @param {{ store: object, auth: object, admin?: object }} deps
 */
export function createHandler({ store, auth, admin }) {
  /**
   * @param {object} update — a Telegram Update
   * @returns {Promise<void>}
   */
  async function handle(update, { send, answer }) {
    if (update?.message) return handleMessage(update.message, { send })
    if (update?.callback_query) return handleCallback(update.callback_query, { send, answer })
    // edited_message, channel_post, inline_query, … are acknowledged and dropped by the caller.
  }

  /* ------------------------------------------------------------- messages -------- */

  async function handleMessage(message, { send }) {
    const chatId = message?.chat?.id
    if (!chatId) return
    const fromId = message?.from?.id
    const text = String(message?.text || '').trim()

    if (message?.contact) {
      const result = await auth.handleContact({ chatId, fromId, contact: message.contact })
      return send(chatId, result.message)
    }

    const command = parseCommand(text)
    switch (command) {
      case '/start':
        return send(chatId, await startOrMenu(chatId))
      case '/menu':
        return send(chatId, await startOrMenu(chatId))
      case '/help':
        return send(chatId, M.helpText())
      case '/unlink':
        return send(chatId, (await auth.unlink(chatId)).message)
      case '/admin': {
        // The panel is a separate surface: an athlete who is not an admin gets one refusal line and
        // their own menu back, never a hint of what the panel contains.
        if (!admin) return send(chatId, await fallback(chatId))
        const athlete = await auth.athleteFor(chatId)
        return send(chatId, await admin.openPanel({ chatId, athlete }))
      }
      case '/grant':
      case '/revoke':
        if (!admin) return send(chatId, await fallback(chatId))
        return send(chatId, await admin.handleGrant({ chatId, text }))
      default:
        return send(chatId, await fallback(chatId))
    }
  }

  async function startOrMenu(chatId) {
    const athlete = await auth.athleteFor(chatId)
    if (!athlete) return M.askForPhone()
    return M.mainMenu(athlete.name)
  }

  async function fallback(chatId) {
    // A typed number is never accepted as proof of ownership — only the contact button is.
    const athlete = await auth.athleteFor(chatId)
    if (!athlete) return M.askForPhone()
    return M.mainMenu(athlete.name)
  }

  /* ------------------------------------------------------------- callbacks ------- */

  async function handleCallback(query, { send, answer }) {
    const chatId = query?.message?.chat?.id
    const messageId = query?.message?.message_id
    const fromId = query?.from?.id
    const parsed = parseCallback(query?.data)
    const adminParsed = parseAdminCallback(query?.data)

    // Answer immediately: an unanswered callback leaves a spinner on the button.
    await answer(query?.id)

    if (!chatId) return

    // The admin buttons are a different surface with a different identity check, so they are routed
    // before the athlete menu — an admin tapping a stale admin button must not fall through to
    // "here is your workout".
    if (adminParsed) {
      if (!admin) return
      const message = await admin.handleCallback({ chatId, data: query?.data })
      if (message) return send(chatId, message)
      return
    }

    if (!parsed) return
    const athlete = await auth.athleteFor(chatId)
    if (!athlete) return send(chatId, M.askForPhone())

    switch (parsed.kind) {
      case 'menu':
        return send(chatId, M.mainMenu(athlete.name))

      case 'today': {
        const snapshot = await store.snapshotFor(athlete.uid)
        return send(chatId, M.todayPlan(snapshot))
      }

      case 'sub': {
        const snapshot = await store.snapshotFor(athlete.uid)
        return send(chatId, M.membershipCard(snapshot?.membership || null))
      }

      case 'classes': {
        const today = localParts(new Date(), athlete.tz || 'Asia/Tehran').iso
        const rows = await store.classesStarting(today)
        const mine = rows
          .filter(c => !athlete.gym_id || c.gym_id === athlete.gym_id)
          .map(c => ({
            title: c.title,
            startTime: c.start_hhmm,
            coachName: c.coach_name,
            room: c.room
          }))
          .sort((a, b) => toLatinDigits(a.startTime).localeCompare(toLatinDigits(b.startTime)))
        return send(chatId, M.classesToday(mine, today))
      }

      case 'ann': {
        const rows = await store.liveAnnouncements(5)
        return send(chatId, M.announcementsList(rows.map(a => ({
          title: a.title,
          body: a.body,
          ctaText: a.cta_text,
          ctaUrl: a.cta_url
        }))))
      }

      case 'prefs':
        return send(chatId, M.prefsScreen({
          workout: athlete.reminder_workout !== false,
          klass: athlete.reminder_class !== false,
          expiry: athlete.reminder_expiry !== false
        }))

      case 'toggle': {
        const next = !(athlete[parsed.field] !== false)
        const updated = await store.toggleReminder(athlete.uid, parsed.field, next)
        return send(chatId, M.prefsScreen({
          workout: updated.reminder_workout !== false,
          klass: updated.reminder_class !== false,
          expiry: updated.reminder_expiry !== false
        }))
      }

      default:
        return send(chatId, M.mainMenu(athlete.name))
    }
  }

  return { handle }
}

/** `/start@SomeBot` and ` /start ` are the same command. */
function parseCommand(text) {
  const m = /^\/([A-Za-z_]+)(?:@\w+)?/.exec(String(text || '').trim())
  return m ? `/${m[1].toLowerCase()}` : ''
}