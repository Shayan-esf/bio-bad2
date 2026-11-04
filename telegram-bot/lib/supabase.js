// Supabase access for the bot. Service-role key only: never the anon key, which would make every
// table readable by anyone holding the app's public bundle. The client is injected into every
// caller, so no test needs a live project.
//
// This file is deliberately thin — one method per query the bot actually makes. A generic
// `query()` would move the same SQL into six places; each named method can be read as the question
// it answers.

const TABLES = Object.freeze({
  athletes: 'athletes',
  snapshot: 'athlete_snapshot',
  classes: 'classes',
  announcements: 'announcements',
  sent: 'sent_messages',
  updates: 'processed_updates'
})

export { TABLES }

/**
 * @param {{ url: string, serviceKey: string, createClient?: Function }} options
 *   `createClient` is `@supabase/supabase-js`'s factory in production and a fake in tests.
 */
export function createStore({ url, serviceKey, createClient }) {
  if (!url) throw new Error('createStore: url required')
  if (!serviceKey) throw new Error('createStore: serviceKey required')
  const db = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  })

  const fail = (label, error) => {
    if (error) throw new Error(`supabase ${label}: ${error.message}`)
  }

  return {
    /* ------------------------------------------------------------ athletes -------- */

    /** The athlete whose canonical phone is `phone`, or null. */
    async athleteByPhone(phone) {
      const { data, error } = await db.from(TABLES.athletes).select('*').eq('phone', phone).maybeSingle()
      fail('athleteByPhone', error)
      return data || null
    },

    /** The athlete a chat is linked to, or null. */
    async athleteByChat(chatId) {
      const { data, error } = await db.from(TABLES.athletes)
        .select('*').eq('telegram_chat_id', chatId).is('unlinked_at', null).maybeSingle()
      fail('athleteByChat', error)
      return data || null
    },

    /** Link a chat to an athlete, but only while no other chat holds it. Returns false if taken. */
    async linkChat(uid, chatId) {
      const { data, error } = await db.from(TABLES.athletes)
        .update({ telegram_chat_id: chatId, linked_at: new Date().toISOString(), unlinked_at: null })
        .eq('uid', uid)
        .is('telegram_chat_id', null)
        .select('uid')
      fail('linkChat', error)
      return Array.isArray(data) && data.length > 0
    },

    /** Drop the link. Idempotent: unlinking an unlinked athlete is not an error. */
    async unlinkChat(uid) {
      const { error } = await db.from(TABLES.athletes)
        .update({ telegram_chat_id: null, unlinked_at: new Date().toISOString() })
        .eq('uid', uid)
      fail('unlinkChat', error)
    },

    /** Flip one reminder flag. `field` is one of reminder_workout / reminder_class / reminder_expiry. */
    async toggleReminder(uid, field, value) {
      const { data, error } = await db.from(TABLES.athletes)
        .update({ [field]: value })
        .eq('uid', uid)
        .select('*')
        .single()
      fail('toggleReminder', error)
      return data
    },

    /* ------------------------------------------------------------ snapshot -------- */

    /**
     * Upsert the athlete row from a publisher payload. `telegram_chat_id` is deliberately absent
     * from the update: linking is the athlete's own act in Telegram and a data sync must not be
     * able to hijack a chat. A row that does not exist yet is created unlinked.
     */
    async upsertAthlete(row) {
      const { error } = await db.from(TABLES.athletes).upsert({
        uid: row.uid,
        phone: row.phone,
        name: row.name || '',
        gym_id: row.gym_id || null,
        gym_name: row.gym_name || null,
        coach_name: row.coach_name || null
      }, { onConflict: 'uid' })
      fail('upsertAthlete', error)
    },

    async upsertSnapshot(row) {
      const { error } = await db.from(TABLES.snapshot).upsert({
        uid: row.uid,
        today_iso: row.today_iso || null,
        today_routine_id: row.today_routine_id || null,
        today_routine_name: row.today_routine_name || null,
        today_routine_emoji: row.today_routine_emoji || null,
        today_is_rest: row.today_is_rest === true,
        week_ahead: Array.isArray(row.week_ahead) ? row.week_ahead : [],
        membership: row.membership || null,
        updated_at: new Date().toISOString()
      }, { onConflict: 'uid' })
      fail('upsertSnapshot', error)
    },

    async upsertClasses(rows) {
      const clean = rows
        .filter(c => c && c.id && c.gym_id)
        .map(c => ({
          id: String(c.id),
          gym_id: String(c.gym_id),
          title: String(c.title || '').slice(0, 200),
          coach_name: c.coach_name || null,
          room: c.room || null,
          start_hhmm: String(c.start_hhmm || ''),
          schedule: Array.isArray(c.schedule) ? c.schedule : [],
          status: c.status === 'inactive' ? 'inactive' : 'active',
          updated_at: new Date().toISOString()
        }))
      if (!clean.length) return
      const { error } = await db.from(TABLES.classes).upsert(clean, { onConflict: 'id' })
      fail('upsertClasses', error)
    },

    async snapshotFor(uid) {
      const { data, error } = await db.from(TABLES.snapshot).select('*').eq('uid', uid).maybeSingle()
      fail('snapshotFor', error)
      return data || null
    },

    /** Every athlete with a chat, their snapshot, in one query — the reminders cron's read. */
    async linkedAthletes() {
      const { data, error } = await db.from(TABLES.athletes)
        .select('uid, phone, name, gym_id, gym_name, telegram_chat_id, reminder_workout, reminder_class, reminder_expiry, reminder_time, tz')
        .not('telegram_chat_id', 'is', null)
        .is('unlinked_at', null)
        .eq('opted_in', true)
      fail('linkedAthletes', error)
      return data || []
    },

    async snapshotsFor(uids) {
      if (!Array.isArray(uids) || !uids.length) return []
      const { data, error } = await db.from(TABLES.snapshot).select('*').in('uid', uids)
      fail('snapshotsFor', error)
      return data || []
    },

    /* ------------------------------------------------------------ classes --------- */

    /** Classes whose schedule JSON contains a start on `iso`. Filtered here, not in SQL. */
    async classesStarting(iso) {
      const { data, error } = await db.from(TABLES.classes).select('*').eq('status', 'active')
      fail('classesStarting', error)
      return (data || []).filter(c => Array.isArray(c.schedule) && c.schedule.some(s => s?.iso === iso))
    },

    /* ------------------------------------------------------------ announcements --- */

    async pendingAnnouncements() {
      const { data, error } = await db.from(TABLES.announcements)
        .select('*').is('broadcast_at', null).order('published_at', { ascending: true })
      fail('pendingAnnouncements', error)
      return data || []
    },

    async liveAnnouncements(limit = 5) {
      const nowIso = new Date().toISOString()
      const { data, error } = await db.from(TABLES.announcements)
        .select('source_id, title, body, cta_text, cta_url, expires_at')
        .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
        .order('published_at', { ascending: false })
        .limit(limit)
      fail('liveAnnouncements', error)
      return data || []
    },

    async upsertAnnouncements(rows) {
      if (!Array.isArray(rows) || !rows.length) return
      const { error } = await db.from(TABLES.announcements)
        .upsert(rows, { onConflict: 'source_id', ignoreDuplicates: false })
      fail('upsertAnnouncements', error)
    },

    async markBroadcast(sourceId) {
      const { error } = await db.from(TABLES.announcements)
        .update({ broadcast_at: new Date().toISOString() })
        .eq('source_id', sourceId)
      fail('markBroadcast', error)
    },

    /* ------------------------------------------------------------ ledger ---------- */

    /**
     * Claim the right to send one message. True the first time, false once the row exists —
     * which is what makes every cron safe to re-run. Returns false on a unique violation rather
     * than throwing, because "already sent" is the normal second call, not a failure.
     */
    async claimMessage(chatId, kind, ref) {
      const { error } = await db.from(TABLES.sent).insert({ chat_id: chatId, kind, ref })
      if (!error) return true
      if (error.code === '23505') return false
      fail('claimMessage', error)
    },

    /** Record an update id. False when Telegram retried an update already handled. */
    async claimUpdate(updateId) {
      const { error } = await db.from(TABLES.updates).insert({ update_id: updateId })
      if (!error) return true
      if (error.code === '23505') return false
      fail('claimUpdate', error)
    },

    /** Drop old rows. Called from the refresh cron; a no-op when nothing is old enough. */
    async pruneLedger({ days = 90 } = {}) {
      const before = new Date(Date.now() - days * 86400000).toISOString()
      const { error: sentErr } = await db.from(TABLES.sent).delete().lt('sent_at', before)
      fail('prune sent_messages', sentErr)
      const { error: updErr } = await db.from(TABLES.updates).delete().lt('seen_at', before)
      fail('prune processed_updates', updErr)
    },

    /** Every athlete that has a chat and an opt-in, filtered by announcement audience. */
    async announcementAudience(targetAudience) {
      const rows = await this.linkedAthletes()
      if (!targetAudience || targetAudience === 'all') return rows
      // The app's own audience values; 'premium'/'free' need the tier, which the snapshot does not
      // carry, so those two broadcast to everyone linked and the app's copy stays the authority.
      if (targetAudience === 'athletes') return rows
      if (targetAudience === 'coaches') return []
      return rows
    },

    /** Escape hatch used only by the link script, so an operator can fix a bad link. */
    raw: () => db
  }
}