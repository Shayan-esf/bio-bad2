// An assigned coach needs an account-owned profile even before directory publication.
export function ensureCoachAccountProfile(db, user) {
  const coaches = db.coaches || (db.coaches = []);
  const coach = coaches.find(c => c.userId === user.id) ||
    coaches.find(c => c.id === user.coachId && !c.userId) ||
    coaches.find(c => c.id === `c_${user.id}` && !c.userId);
  if (coach) {
    if (coach.userId === user.id && user.coachId === coach.id) return false;
    coach.userId = user.id;
    user.coachId = coach.id;
    return true;
  }

  const baseId = `c_${user.id}`;
  let id = baseId;
  let suffix = 1;
  while (coaches.some(c => c.id === id)) id = `${baseId}_${suffix++}`;
  coaches.push({
    id,
    userId: user.id,
    name: user.name,
    phone: user.phone || '',
    email: user.email || '',
    status: 'pending',
    showInDedicatedSheet: false,
    createdAt: new Date().toISOString(),
  });
  user.coachId = id;
  return true;
}
