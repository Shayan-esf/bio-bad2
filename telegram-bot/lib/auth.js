// Linking a chat to an athlete by phone. Pure decision logic over an injected store, so every
// branch — unknown number, already linked, taken by someone else, forward of a contact card that
// is not the sender's — can be tested without Telegram or Supabase.
//
// The phone can only come from Telegram's contact button, and only the sender may share their own
// number: `contact.user_id` is what proves the card is theirs. A forwarded card carries someone
// else's `user_id`, so the check below is what stops athlete A claiming athlete B's membership.

import { normalizePhone } from './phone.js'
import * as M from './messages.js'

/**
 * @param {{ store: object }} deps
 * @returns {{ handleContact: Function, athleteFor: Function, unlink: Function }}
 */
export function createAuth({ store }) {
  /**
   * @param {{ chatId: number, fromId: number, contact: object }} input
   * @returns {Promise<{ kind: string, athlete?: object, message: object }>}
   */
  async function handleContact({ chatId, fromId, contact }) {
    // The card must be the sender's own. A forwarded card is a different user_id.
    if (Number(contact?.user_id) !== Number(fromId)) {
      return { kind: 'foreign-contact', message: M.askForPhone() }
    }
    const phone = normalizePhone(contact?.phone_number)
    if (!phone) return { kind: 'bad-phone', message: M.notRegistered() }

    // Already linked on this chat? Then the number is beside the point.
    const linked = await store.athleteByChat(chatId)
    if (linked) return { kind: 'already-linked', athlete: linked, message: M.alreadyLinked(linked.name) }

    const athlete = await store.athleteByPhone(phone)
    if (!athlete) return { kind: 'unknown-phone', message: M.notRegistered() }

    if (athlete.telegram_chat_id && Number(athlete.telegram_chat_id) !== Number(chatId)) {
      return { kind: 'taken', athlete, message: M.phoneBelongsToAnother() }
    }
    if (Number(athlete.telegram_chat_id) === Number(chatId)) {
      return { kind: 'already-linked', athlete, message: M.alreadyLinked(athlete.name) }
    }

    const claimed = await store.linkChat(athlete.uid, chatId)
    if (!claimed) {
      // Someone linked this chat between the read and the write — treat as taken, not as success.
      return { kind: 'taken', athlete, message: M.phoneBelongsToAnother() }
    }
    return { kind: 'linked', athlete: { ...athlete, telegram_chat_id: chatId }, message: M.welcome(athlete.name) }
  }

  /** The athlete this chat speaks for, or null. Every menu action starts here. */
  async function athleteFor(chatId) {
    return store.athleteByChat(chatId)
  }

  /** `/unlink` — the athlete's own escape hatch. */
  async function unlink(chatId) {
    const athlete = await store.athleteByChat(chatId)
    if (!athlete) return { kind: 'not-linked', message: M.askForPhone() }
    await store.unlinkChat(athlete.uid)
    return { kind: 'unlinked', message: M.unlinked() }
  }

  return { handleContact, athleteFor, unlink }
}