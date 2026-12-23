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
  updates: 'processed_updates',
  remarketing: 'remarketing_rules'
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

    /** A linked athlete who is also an admin. The bot's only source of admin identity. */
    async adminByChat(chatId) {
      const row = await this.athleteByChat(chatId)
      return row?.is_admin ? row : null
    },

    /** Promote or demote. Only the owner calls this, and only for an athlete that exists. */
    async setAdmin(phone, on = true, role = 'manager') {
      const { data, error } = await db.from(TABLES.athletes)
        .update({ is_admin: on, admin_role: on ? role : null })
        .eq('phone', phone)
        .select('uid, name, phone, is_admin, admin_role')
      fail('setAdmin', error)
      return Array.isArray(data) && data.length ? data[0] : null
    },

    /** Every admin, so a report can be sent to all of them. */
    async admins() {
      const { data, error } = await db.from(TABLES.athletes)
        .select('uid, name, phone, telegram_chat_id, admin_role, tz')
        .eq('is_admin', true)
        .not('telegram_chat_id', 'is', null)
      fail('admins', error)
      return data || []
    },

    /* ------------------------------------------------------------ analytics --------- */

    /** Paginate through PostgREST ranges so reports over 1,000 rows are never silently truncated (P03). */
    async _fetchAllPages(label, buildQuery, pageSize = 1000, maxPages = 100) {
      const rows = []
      for (let page = 0; page < maxPages; page++) {
        const from = page * pageSize
        const to = from + pageSize - 1
        const query = buildQuery()
        const res = typeof query.range === 'function' ? await query.range(from, to) : await query
        fail(label, res.error)
        const batch = res.data || []
        rows.push(...batch)
        if (typeof query.range !== 'function' || batch.length < pageSize) break
      }
      return rows
    },

    /** Minimal PII-free projection for aggregate analytics (S02: excludes phone, name, admin_role). */
    async analyticsAthletes() {
      return this._fetchAllPages('analyticsAthletes', () =>
        db.from(TABLES.athletes)
          .select('uid, gym_name, coach_name, telegram_chat_id, is_admin, unlinked_at')
          .order('uid', { ascending: true })
      )
    },

    /** Minimal projection for snapshot analytics (S02 + P03). */
    async analyticsSnapshots() {
      return this._fetchAllPages('analyticsSnapshots', () =>
        db.from(TABLES.snapshot)
          .select('uid, membership, updated_at')
          .order('uid', { ascending: true })
      )
    },

    /** Headline numbers for the owner's report: totals, tiers, activity, coaches, gyms. */
    async analytics({ activeDays = 7 } = {}) {
      const [athletes, snapshots] = await Promise.all([
        this.analyticsAthletes(),
        this.analyticsSnapshots(),
      ])
      const byUid = new Map(snapshots.map(s => [s.uid, s]))
      const cutoff = new Date(Date.now() - activeDays * 86400000).toISOString()

      const total = athletes.length
      let linked = 0
      let admins = 0
      let withMembership = 0
      let expired = 0
      let expiringSoon = 0
      let unlimited = 0
      let linkedWithCoach = 0
      const tiers = {}
      const gyms = {}
      const coaches = {}
      let active = 0

      for (const a of athletes) {
        if (a.telegram_chat_id) {
          linked++
          if (!a.unlinked_at && a.coach_name) linkedWithCoach++
        }
        if (a.is_admin) admins++
        if (a.gym_name) gyms[a.gym_name] = (gyms[a.gym_name] || 0) + 1
        if (a.coach_name) coaches[a.coach_name] = (coaches[a.coach_name] || 0) + 1

        const m = byUid.get(a.uid)?.membership
        if (m) {
          withMembership++
          if (m.isUnlimited) unlimited++
          if (m.isExpired) expired++
          else if (m.isExpiringSoon) expiringSoon++
          const tier = m.tier || 'standard'
          tiers[tier] = (tiers[tier] || 0) + 1
        }
        const updated = byUid.get(a.uid)?.updated_at
        if (updated && String(updated) >= cutoff) active++
      }

      return {
        total,
        linked,
        unlinked: total - linked,
        admins,
        withMembership,
        withoutMembership: total - withMembership,
        expired,
        expiringSoon,
        unlimited,
        activeInWindow: active,
        inactiveInWindow: total - active,
        activeDays,
        tiers,
        gyms,
        coaches,
        coachCount: linkedWithCoach
      }
    },

    async allAthletes() {
      const { data, error } = await db.from(TABLES.athletes)
        .select('uid, phone, name, gym_id, gym_name, coach_name, telegram_chat_id, is_admin, admin_role, created_at')
      fail('allAthletes', error)
      return data || []
    },

    async allSnapshots() {
      const { data, error } = await db.from(TABLES.snapshot).select('uid, membership, updated_at, today_routine_name')
      fail('allSnapshots', error)
      return data || []
    },

    /* ------------------------------------------------------------ remarketing -------- */

    /** The rules that should actually send: on in the app AND not switched off in the bot. */
    async remarketingRules() {
      const { data, error } = await db.from(TABLES.remarketing).select('*').order('rule_id')
      fail('remarketingRules', error)
      return (data || []).filter(r => r.enabled !== false && r.bot_enabled !== false)
    },

    async allRemarketingRules() {
      const { data, error } = await db.from(TABLES.remarketing).select('*').order('rule_id')
      fail('allRemarketingRules', error)
      return data || []
    },

    async upsertRemarketingRules(rows) {
      if (!Array.isArray(rows) || !rows.length) return
      // `enabled` only. `bot_enabled` is the owner's switch and a poll from the app must not move it.
      const clean = rows.map(r => ({
        rule_id: r.rule_id,
        enabled: r.enabled !== false,
        category: r.category,
        tone: r.tone,
        trigger_hour: r.trigger_hour,
        threshold_days: r.threshold_days,
        title_fa: r.title_fa,
        desc_fa: r.desc_fa,
        action_label: r.action_label,
        action_type: r.action_type,
        route: r.route,
        discount_code: r.discount_code,
        updated_at: new Date().toISOString()
      }))
      const { error } = await db.from(TABLES.remarketing).upsert(clean, {
        onConflict: 'rule_id',
        // Leave the column alone on a row that already exists.
        ignoreDuplicates: false
      })
      fail('upsertRemarketingRules', error)
    },

    /** The owner's switch. Writes `bot_enabled`, which the poll never touches. */
    async setRemarketingEnabled(ruleId, enabled) {
      const { data, error } = await db.from(TABLES.remarketing)
        .update({ bot_enabled: enabled, updated_at: new Date().toISOString() })
        .eq('rule_id', ruleId)
        .select('*')
      fail('setRemarketingEnabled', error)
      return Array.isArray(data) && data.length ? data[0] : null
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