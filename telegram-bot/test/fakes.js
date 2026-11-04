// An in-memory stand-in for lib/supabase.js's store, with the same method names and the same
// semantics that matter: unique-claim behaviour, and "already there" answers instead of throws.
// Kept in one place so auth/handler/cron tests all exercise the same model.

export function fakeStore(seed = {}) {
  const state = {
    athletes: (seed.athletes || []).map(a => ({ tz: 'Asia/Tehran', opted_in: true, ...a })),
    snapshots: seed.snapshots || [],
    classes: seed.classes || [],
    announcements: seed.announcements || [],
    remarketing: seed.remarketing || [],
    sent: new Set(),
    updates: new Set()
  }

  const store = {
    state,

    async athleteByPhone(phone) {
      return state.athletes.find(a => a.phone === phone) || null
    },

    async athleteByChat(chatId) {
      return state.athletes.find(a => Number(a.telegram_chat_id) === Number(chatId) && !a.unlinked_at) || null
    },

    async adminByChat(chatId) {
      const row = await store.athleteByChat(chatId)
      return row?.is_admin ? row : null
    },

    async setAdmin(phone, on = true, role = 'manager') {
      const row = state.athletes.find(a => a.phone === phone)
      if (!row) return null
      row.is_admin = on
      row.admin_role = on ? role : null
      return { uid: row.uid, name: row.name, phone: row.phone, is_admin: row.is_admin, admin_role: row.admin_role }
    },

    async admins() {
      return state.athletes.filter(a => a.is_admin && a.telegram_chat_id)
        .map(a => ({
          uid: a.uid, name: a.name, phone: a.phone, telegram_chat_id: a.telegram_chat_id,
          admin_role: a.admin_role || 'manager', tz: a.tz
        }))
    },

    async analytics({ activeDays = 7 } = {}) {
      const cutoff = new Date(Date.now() - activeDays * 86400000).toISOString()
      const byUid = new Map(state.snapshots.map(s => [s.uid, s]))
      const tiers = {}
      const gyms = {}
      let linked = 0
      let admins = 0
      let withMembership = 0
      let expired = 0
      let expiringSoon = 0
      let unlimited = 0
      let active = 0

      for (const a of state.athletes) {
        if (a.telegram_chat_id) linked++
        if (a.is_admin) admins++
        if (a.gym_name) gyms[a.gym_name] = (gyms[a.gym_name] || 0) + 1
        const s = byUid.get(a.uid)
        if (s?.membership) {
          withMembership++
          if (s.membership.isUnlimited) unlimited++
          if (s.membership.isExpired) expired++
          else if (s.membership.isExpiringSoon) expiringSoon++
          const t = s.membership.tier || 'standard'
          tiers[t] = (tiers[t] || 0) + 1
        }
        if (s?.updated_at && String(s.updated_at) >= cutoff) active++
      }
      const total = state.athletes.length
      return {
        total, linked, unlinked: total - linked, admins,
        withMembership, withoutMembership: total - withMembership,
        expired, expiringSoon, unlimited,
        activeInWindow: active, inactiveInWindow: total - active, activeDays,
        tiers, gyms, coaches: {}, coachCount: state.athletes.filter(a => a.coach_name).length
      }
    },

    async allAthletes() { return state.athletes },
    async allSnapshots() { return state.snapshots },

    async remarketingRules() {
      return state.remarketing.filter(r => r.enabled !== false && r.bot_enabled !== false)
    },

    async allRemarketingRules() { return state.remarketing },

    async upsertRemarketingRules(rows) {
      for (const row of rows) {
        const at = state.remarketing.findIndex(r => r.rule_id === row.rule_id)
        // `bot_enabled` is the owner's switch: a poll must never move it.
        if (at >= 0) state.remarketing[at] = { ...state.remarketing[at], ...row }
        else state.remarketing.push({ bot_enabled: true, ...row })
      }
    },

    async setRemarketingEnabled(ruleId, enabled) {
      const row = state.remarketing.find(r => r.rule_id === ruleId)
      if (!row) return null
      row.bot_enabled = enabled
      return { ...row }
    },

    async linkChat(uid, chatId) {
      const row = state.athletes.find(a => a.uid === uid)
      if (!row || row.telegram_chat_id != null) return false
      row.telegram_chat_id = chatId
      row.linked_at = new Date().toISOString()
      row.unlinked_at = null
      return true
    },

    async unlinkChat(uid) {
      const row = state.athletes.find(a => a.uid === uid)
      if (row) { row.telegram_chat_id = null; row.unlinked_at = new Date().toISOString() }
    },

    async toggleReminder(uid, field, value) {
      const row = state.athletes.find(a => a.uid === uid)
      if (!row) throw new Error('no such athlete')
      row[field] = value
      return { ...row }
    },

    async snapshotFor(uid) {
      return state.snapshots.find(s => s.uid === uid) || null
    },

    async linkedAthletes() {
      return state.athletes.filter(a => a.telegram_chat_id != null && !a.unlinked_at && a.opted_in !== false)
    },

    async snapshotsFor(uids) {
      return state.snapshots.filter(s => uids.includes(s.uid))
    },

    async classesStarting(iso) {
      return state.classes
        .filter(c => c.status !== 'inactive')
        .filter(c => Array.isArray(c.schedule) && c.schedule.some(s => s?.iso === iso))
    },

    async pendingAnnouncements() {
      return state.announcements.filter(a => !a.broadcast_at)
        .slice()
        .sort((a, b) => String(a.published_at).localeCompare(String(b.published_at)))
    },

    async liveAnnouncements(limit = 5) {
      return state.announcements
        .filter(a => !a.expires_at || Date.parse(a.expires_at) > Date.now())
        .slice(0, limit)
    },

    async upsertAnnouncements(rows) {
      for (const row of rows) {
        const at = state.announcements.findIndex(a => a.source_id === row.source_id)
        if (at >= 0) state.announcements[at] = { ...state.announcements[at], ...row }
        else state.announcements.push({ ...row })
      }
    },

    async markBroadcast(sourceId) {
      const row = state.announcements.find(a => a.source_id === sourceId)
      if (row) row.broadcast_at = new Date().toISOString()
    },

    async claimMessage(chatId, kind, ref) {
      const key = `${chatId}|${kind}|${ref}`
      if (state.sent.has(key)) return false
      state.sent.add(key)
      return true
    },

    async claimUpdate(updateId) {
      if (state.updates.has(updateId)) return false
      state.updates.add(updateId)
      return true
    },

    async pruneLedger() { /* nothing to prune in memory */ },

    async announcementAudience(targetAudience) {
      const rows = await store.linkedAthletes()
      if (!targetAudience || targetAudience === 'all' || targetAudience === 'athletes') return rows
      if (targetAudience === 'coaches') return []
      return rows
    }
  }
  return store
}

/** A Telegram client that records calls instead of making them. */
export function fakeTelegram() {
  const calls = []
  return {
    calls,
    sent: () => calls.filter(c => c.method === 'sendMessage'),
    texts: () => calls.filter(c => c.method === 'sendMessage').map(c => c.payload.text),
    async sendMessage(chatId, text, keyboard) {
      calls.push({ method: 'sendMessage', payload: { chatId, text, keyboard } })
      return { message_id: calls.length }
    },
    async answerCallbackQuery(id, text) {
      calls.push({ method: 'answerCallbackQuery', payload: { id, text } })
      return true
    },
    async setWebhook(url, options) {
      calls.push({ method: 'setWebhook', payload: { url, options } })
      return true
    },
    async getWebhookInfo() { return { url: 'https://example.test/api/webhook' } },
    async setMyCommands(commands) { calls.push({ method: 'setMyCommands', payload: { commands } }) }
  }
}

/** A `send`/`answer` pair in the shape lib/handler.js expects, recording into a list. */
export function recorder() {
  const out = []
  return {
    out,
    send: async (chatId, message) => { out.push({ chatId, ...message }) },
    answer: async (id, text) => { out.push({ answered: id, text }) },
    texts: () => out.filter(m => m.text).map(m => m.text)
  }
}