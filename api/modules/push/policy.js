export const DAY = 86400000;
export const PROMOTION_INTERVAL = 7 * DAY;

export function normalizePushPreferences(input = {}) {
  const time = (value, fallback) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value || '') ? value : fallback;
  let tz = 'UTC';
  if (typeof input.tz === 'string' && input.tz.length <= 64) {
    try { new Intl.DateTimeFormat('en', { timeZone: input.tz }); tz = input.tz; } catch { /* use UTC */ }
  }
  return {
    service: input.service !== false,
    medication: input.medication === true,
    announcements: input.announcements !== false,
    offers: input.offers === true,
    return: input.return === true,
    quiet: input.quiet !== false,
    from: time(input.from, '22:00'),
    to: time(input.to, '07:00'),
    tz,
    fa: input.fa === true,
  };
}

export function quietAt(prefs, now = new Date()) {
  if (!prefs.quiet || prefs.from === prefs.to) return false;
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: prefs.tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(now);
  return prefs.from < prefs.to ? time >= prefs.from && time < prefs.to : time >= prefs.from || time < prefs.to;
}

export function announcementPushCategory(category, priority) {
  if (category === 'promo') return 'offers';
  return priority === 'urgent' && ['alert', 'maintenance'].includes(category) ? 'announcements' : null;
}

export function announcementMatches(db, audience, user, state) {
  if (!audience || audience === 'all') return true;
  if (!user) return false;
  const tier = state?.subscription?.tier || user.tier || 'basic';
  const coach = (db.coaches || []).some(c => (c.userId && c.userId === user.id) || (user.coachId && c.id === user.coachId));
  if (audience === 'athletes') return !coach && !user.admin;
  if (audience === 'coaches') return coach;
  if (audience === 'premium') return ['plus', 'premium'].includes(tier);
  if (audience === 'free') return ['basic', 'free'].includes(tier);
  return false;
}
