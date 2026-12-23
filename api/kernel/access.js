/* Shared authorization helpers for cross-user coaching & athlete data access. */

/**
 * Collects all coach IDs owned by the authenticated `user` from `db.coaches` and `user`.
 * @param {object} db
 * @param {object} user
 * @returns {Set<string>}
 */
export function ownedCoachIdsFor(db, user) {
  const ids = new Set();
  if (!user) return ids;
  if (user.coachId) ids.add(String(user.coachId));
  if (user.id) ids.add(String(user.id));
  for (const coach of db?.coaches || []) {
    if (!coach) continue;
    const owns =
      (user.coachId && String(coach.id) === String(user.coachId)) ||
      (coach.userId && String(coach.userId) === String(user.id)) ||
      (user.phone && coach.phone && String(coach.phone) === String(user.phone));
    if (owns && coach.id) ids.add(String(coach.id));
  }
  return ids;
}

/**
 * Returns true iff `user` is an admin or a coach explicitly assigned to `targetUid`
 * (via `db.trainees` or an approved/active `db.coachRequests` record).
 * Fails closed when `db` is missing or no matching assignment exists.
 * @param {object} db
 * @param {object} user
 * @param {string} targetUid
 * @returns {boolean}
 */
export function canCoachManageAthlete(db, user, targetUid) {
  if (!user || !targetUid) return false;
  if (user.admin === true || user.role === 'admin') return true;
  const isCoach = Boolean(user.role === 'coach' || user.role === 'trainer' || user.isCoach || user.coachId);
  if (!isCoach || !db) return false;

  const target = String(targetUid);
  const coachIds = ownedCoachIdsFor(db, user);
  if (coachIds.size === 0) return false;

  for (const trainee of db.trainees || []) {
    if (!trainee) continue;
    const matchesTarget = String(trainee.id || '') === target || String(trainee.userId || '') === target;
    if (matchesTarget && trainee.coachId && coachIds.has(String(trainee.coachId))) return true;
  }

  for (const reqItem of db.coachRequests || []) {
    if (!reqItem) continue;
    const active = reqItem.status === 'approved' || reqItem.status === 'active' || reqItem.status === 'accepted';
    if (active && String(reqItem.userId || '') === target && reqItem.coachId && coachIds.has(String(reqItem.coachId))) {
      return true;
    }
  }

  return false;
}

/**
 * Returns true iff `user` is `targetUid` themselves, an admin, or an assigned coach of `targetUid`.
 * @param {object} db
 * @param {object} user
 * @param {string} targetUid
 * @returns {boolean}
 */
export function canAccessAthlete(db, user, targetUid) {
  if (!user || !targetUid) return false;
  if (String(user.id) === String(targetUid)) return true;
  return canCoachManageAthlete(db, user, targetUid);
}
