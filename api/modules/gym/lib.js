/* Gym: the normalisation the gym routes and the admin gym tabs share, and the manager's own
   gym lookup. Moved out of server.js unchanged; the entry point hands the result to both. */

export function createGymHelpers({
  db, isAdmin, json, readSession, localAdmin, record
}) {
  /* ---------- gym record normalisation ---------- */
  // 0 is a real value for a gym (a negotiable monthly fee, an empty hall, no coaches), so a
  // missing field has to be told apart from a zero one: `Number(x) || existing` could not.
  function gymNum(value, existing, fallback, { min = 0, max = 1e9, int = false, round = 0 } = {}) {
    if (value === undefined || value === null || value === '') return existing ?? fallback;
    const n = Number(value);
    if (!Number.isFinite(n)) return existing ?? fallback;
    const clamped = Math.min(max, Math.max(min, n));
    const rounded = round ? Math.round(clamped * 10 ** round) / 10 ** round : clamped;
    return int ? Math.round(rounded) : rounded;
  }

  const GYM_PROMO_IDS = ['program', 'adaptive', 'partners'];
  const gymText = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

  const SESSION_GENDERS = new Set(['women', 'men', 'general']);
  function sessionGender(raw, title) {
    if (SESSION_GENDERS.has(raw)) return raw;
    if (/بانو|زن|خانم|دختر/.test(title)) return 'women';
    if (/آقا|مرد|پسر/.test(title)) return 'men';
    return 'general';
  }

  // Sessions carry their schedule metadata (gender, weekdays, note, private) and keep seed
  // timing fields when the admin only edits the title.
  function gymSessions(body, existing) {
    if (!Array.isArray(body)) return existing || [];
    const known = new Map((existing || []).filter(s => s && s.id).map(s => [s.id, s]));
    return body.slice(0, 12).map(s => {
      if (!s || typeof s !== 'object') return null;
      const id = typeof s.id === 'string' && s.id ? s.id : '';
      const title = gymText(s.title ?? s.label, 60);
      const time = gymText(s.time, 60);
      if (!title && !time) return null;
      const prior = (id && known.get(id)) || {};
      const days = Array.isArray(s.days)
        ? [...new Set(s.days.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b)
        : (Array.isArray(prior.days) ? prior.days : []);
      const isPrivate = s.private !== undefined || s.isPrivate !== undefined
        ? Boolean(s.private ?? s.isPrivate)
        : Boolean(prior.private);
      const out = {
        ...prior,
        ...(id ? { id } : {}),
        title,
        time,
        gender: sessionGender(s.gender, title || prior.title || prior.label || ''),
        days,
        note: gymText(s.note ?? prior.note ?? '', 120),
      };
      if (isPrivate) out.private = true;
      else delete out.private;
      return out;
    }).filter(Boolean);
  }

  function gymCoaches(body, existing) {
    if (!Array.isArray(body)) return existing || [];
    const seen = new Set();
    const out = [];
    for (const raw of body) {
      const name = gymText(raw, 80);
      if (!name || seen.has(name)) continue;
      seen.add(name);
      out.push(name);
      if (out.length >= 20) break;
    }
    return out;
  }

  // The gradient and icon belong to the slide position, not to the CMS: only copy is stored.
  function gymPromos(body, existing) {
    if (!Array.isArray(body)) return existing || [];
    const known = new Map((existing || []).filter(p => p && p.id).map(p => [p.id, p]));
    return GYM_PROMO_IDS.map(id => {
      const incoming = body.find(p => p && p.id === id);
      if (!incoming) return known.get(id) || null;
      return {
        id,
        tag: gymText(incoming.tag, 80),
        title: gymText(incoming.title, 80),
        desc: gymText(incoming.desc, 240),
      };
    }).filter(Boolean);
  }

  const publicSampleGym = g => (g ? {
    id: g.id,
    name: g.name,
    city: g.city || '',
    district: g.district || '',
    address: g.address || '',
    phone: g.phone || g.mobile || '',
    membershipFeeMonthly: Math.max(0, Number(g.membershipFeeMonthly) || 0),
    vipPackagePrice: Math.max(0, Number(g.vipPackagePrice) || 0),
    coverImage: g.coverImage || '',
    logoUrl: g.logoUrl || '',
  } : null);

  function resolveGymForManager(req, res, gymIdOverride = null) {
    // The session first, then the machine the API itself runs on — both answered by
    // kernel/sessions.js, because a `Host: localhost` header is written by the caller and says
    // nothing about where the request came from.
    const user = readSession(req) || localAdmin(req);
    if (!user) {
      json(res, 401, { error: 'لطفاً ابتدا وارد حساب کاربری خود شوید' });
      return null;
    }
    db.gyms = db.gyms || [];
    // An admin may name the gym they are acting for, in the query or the body:
    if (isAdmin(user) && gymIdOverride) {
      const target = db.gyms.find(g => g.id === gymIdOverride);
      if (target) return { gym: target, user, isAdminActing: true };
    }
    // Otherwise find gym matching managerUserId, managerPhone, or managerEmail:
    let gym = db.gyms.find(g =>
      (g.managerUserId && g.managerUserId === user.id) ||
      (user.phone && g.managerPhone && user.phone === g.managerPhone) ||
      (user.email && g.managerEmail && user.email.toLowerCase() === g.managerEmail.toLowerCase())
    );
    // An admin with no gym linked to their profile manages the first one in the list.
    if (!gym && isAdmin(user)) {
      gym = db.gyms[0] || null;
    }
    if (!gym) {
      json(res, 403, { error: 'شما به عنوان مدیر هیچ مجموعه‌ای ثبت نشده‌اید' });
      return null;
    }
    return { gym, user, isAdminActing: isAdmin(user) };
  }

  return {
    gymNum, GYM_PROMO_IDS, gymText, SESSION_GENDERS, sessionGender,
    gymSessions, gymCoaches, gymPromos, publicSampleGym, resolveGymForManager
  };
}
