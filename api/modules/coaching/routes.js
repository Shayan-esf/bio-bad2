/* Finding a coach: the public roster, one coach's page, and a member's request to work with one.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function coachingRoutes({
  crypto, db, json, publicCoach, readBody,
  saveDb, sessionOf, text
}) {
  return {
    'GET /api/coaches': async (req, res) => {
      const list = (db.coaches || [])
        .filter(c => c.status !== 'suspended' && c.status !== 'pending' && c.showInDedicatedSheet !== false)
        .map(publicCoach);
      json(res, 200, { coaches: list });
    },

    'GET /api/coaches/{id}': async (req, res) => {
      const coach = (db.coaches || []).find(c => c.id === req.coachId);
      if (!coach || coach.status === 'suspended' || coach.status === 'pending' || coach.showInDedicatedSheet === false) {
        return json(res, 404, { error: 'Coach not found' });
      }
      json(res, 200, { coach: publicCoach(coach) });
    },

    'GET /api/coaches/my-request': async (req, res) => {
      const user = sessionOf(req)?.user;
      const url = new URL(req.url, 'http://localhost');
      const requestedUserId = url.searchParams.get('userId') || user?.id;
      db.coachRequests = db.coachRequests || [];

      // Find latest request by this user
      const userRequest = db.coachRequests
        .filter(r => !r.dismissed && ((requestedUserId && r.userId === requestedUserId) || (user?.phone && r.userPhone === user.phone)))
        .slice(-1)[0] || null;

      json(res, 200, { request: userRequest });
    },

    'POST /api/coaches/select': async (req, res) => {
      const body = await readBody(req);
      const { coachId } = body;
      const coach = (db.coaches || []).find(c => c.id === coachId);
      if (!coach) return json(res, 404, { error: 'Coach not found' });
      const user = sessionOf(req)?.user;
      if (user && db.users) {
        const u = db.users.find(x => x.id === user.id);
        if (u) {
          u.dedicatedCoachId = coach.id;
          u.dedicatedCoachName = coach.name;
          saveDb();
        }
      }
      json(res, 200, { ok: true, coachId: coach.id, coachName: coach.name });
    },

    'POST /api/coaches/request': async (req, res) => {
      const body = await readBody(req);
      const {
        coachId, note, goal, packageId, packageTitle, price,
        userId, userName, userPhone, fitnessLevel, daysPerWeek, injuries, biometrics
      } = body;
      const coach = (db.coaches || []).find(c => c.id === coachId);
      if (!coach) return json(res, 404, { error: 'Coach not found' });
      const sessionUser = sessionOf(req)?.user;
      db.coachRequests = db.coachRequests || [];
      const requestRecord = {
        id: 'cr_' + crypto.randomBytes(4).toString('hex'),
        coachId,
        coachName: coach.name,
        coachSpecialty: coach.specialty,
        coachPhotoUrl: coach.photoUrl || coach.avatarUrl || '',
        userId: userId || sessionUser?.id || 'guest_' + crypto.randomBytes(3).toString('hex'),
        userName: userName || sessionUser?.name || 'کاربر بیو پاد',
        userPhone: userPhone || sessionUser?.phone || '',
        packageId: packageId || 'monthly_plan',
        packageTitle: packageTitle || 'پکیج ماهانه برنامه تمرینی و تغذیه',
        price: Number(price) || coach.monthlyPackagePrice || 1200000,
        note: text(note || ''),
        goal: text(goal || ''),
        fitnessLevel: fitnessLevel || 'متوسط',
        daysPerWeek: Number(daysPerWeek) || 4,
        injuries: text(injuries || ''),
        biometrics: biometrics || null,
        createdAt: new Date().toISOString(),
        status: 'pending',
      };
      db.coachRequests.push(requestRecord);
      saveDb();
      json(res, 200, { ok: true, request: requestRecord });
    },

    'POST /api/coaches/cancel-request': async (req, res) => {
      const body = await readBody(req);
      const { requestId } = body;
      db.coachRequests = db.coachRequests || [];
      const reqItem = db.coachRequests.find(r => r.id === requestId);
      if (!reqItem) return json(res, 404, { error: 'Request not found' });
      reqItem.status = 'canceled';
      reqItem.canceledAt = new Date().toISOString();
      saveDb();
      json(res, 200, { ok: true });
    },

    'POST /api/coaches/dismiss-request': async (req, res) => {
      const body = await readBody(req);
      const { requestId } = body;
      db.coachRequests = db.coachRequests || [];
      const reqItem = db.coachRequests.find(r => r.id === requestId);
      if (reqItem) {
        reqItem.dismissed = true;
        saveDb();
      }
      json(res, 200, { ok: true });
    },

  };
}
