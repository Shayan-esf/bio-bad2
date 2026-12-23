export function isAdminUser(user) {
  return user?.admin === true;
}

export function isCoachOwner(user, coach) {
  if (!user || !coach) return false;
  return Boolean(
    user.coachId === coach.id ||
    coach.userId === user.id ||
    (user.phone && coach.phone && coach.phone === user.phone)
  );
}

export function requireAuth(req, res, readSession, json) {
  const user = readSession(req);
  if (!user) {
    json(res, 401, { ok: false, error: 'not signed in' });
    return null;
  }
  return user;
}

export function findUserCoaches(db, user) {
  return (db.coaches || []).filter(c => isCoachOwner(user, c));
}

export function ownedCoachIds(db, user) {
  return new Set(findUserCoaches(db, user).map(c => c.id));
}

export function requireCoachAccess(req, res, { db, json, readSession }, coachId) {
  const user = requireAuth(req, res, readSession, json);
  if (!user) return null;
  const isAdmin = isAdminUser(user);
  if (!coachId) return { user, coach: null, isAdmin };
  const coach = (db.coaches || []).find(c => c.id === coachId);
  if (!coach) {
    json(res, 404, { ok: false, error: 'Coach not found' });
    return null;
  }
  if (!isAdmin && !isCoachOwner(user, coach)) {
    json(res, 403, { ok: false, error: 'not your coach panel' });
    return null;
  }
  return { user, coach, isAdmin };
}
