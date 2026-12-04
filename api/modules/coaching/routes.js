/* Finding a coach: the public roster, one coach's page, and a member's request to work with one.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function coachingRoutes({
  crypto, db, json, publicCoach, readBody,
  saveDb, sessionOf, text
}) {
  return {
    'GET /api/coaches': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const solarOnly = url.searchParams.get('solar') === '1';
      if (url.searchParams.get('mine') === '1') {
        const user = sessionOf(req)?.user;
        if (!user) return json(res, 401, { error: 'not signed in' });
        const coach = (db.coaches || []).find(c => c.userId === user.id ||
          (!c.userId && c.id === user.coachId));
        return json(res, 200, { coaches: coach ? [{ ...publicCoach(coach), userId: user.id }] : [] });
      }
      const list = (db.coaches || [])
        .filter(c => {
          if (c.status === 'suspended' || c.status === 'pending') return false;
          // The solar directory is its own shelf: the admin publishes a coach there explicitly,
          // so its visibility does not depend on the dedicated-coach sheet.
          if (solarOnly) return c.solarEnabled === true && c.solarPublic === true;
          return c.showInDedicatedSheet !== false;
        })
        .map(publicCoach);
      json(res, 200, { coaches: list });
    },

    'GET /api/coaches/{id}': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const solarOnly = url.searchParams.get('solar') === '1';
      const coach = (db.coaches || []).find(c => c.id === req.coachId);
      const hidden = !coach || coach.status === 'suspended' || coach.status === 'pending';
      // A solar card links here with ?solar=1: the admin's solar-publication flag is then the
      // gate, so a coach can appear on the solar shelf without the dedicated sheet.
      const blocked = hidden || (solarOnly
        ? !(coach.solarEnabled === true && coach.solarPublic === true)
        : coach.showInDedicatedSheet === false);
      if (blocked) return json(res, 404, { error: 'Coach not found' });
      json(res, 200, { coach: publicCoach(coach) });
    },

    'GET /api/coaches/my-request': async (req, res) => {
      const user = sessionOf(req)?.user;
      const url = new URL(req.url, 'http://localhost');
      const requestedUserId = url.searchParams.get('userId') || user?.id;
      const solarOnly = url.searchParams.get('service') === 'solar';
      db.coachRequests = db.coachRequests || [];

      // The coaching screens ask for the coach request; the solar page asks for its own. Keeping
      // the two apart means a pending solar package never blocks the coach profile CTA.
      const userRequest = db.coachRequests
        .filter(r => !r.dismissed && ((requestedUserId && r.userId === requestedUserId) || (user?.phone && r.userPhone === user.phone)))
        .filter(r => (solarOnly ? r.serviceType === 'solar' : r.serviceType !== 'solar'))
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
        coachId, note, goal, packageId, packageTitle, price, serviceType,
        userId, userName, userPhone, fitnessLevel, daysPerWeek, injuries, biometrics
      } = body;
      const solarRequest = serviceType === 'solar';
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
        serviceType: solarRequest ? 'solar' : 'coach',
        userId: userId || sessionUser?.id || 'guest_' + crypto.randomBytes(3).toString('hex'),
        userName: userName || sessionUser?.name || 'کاربر بیو پاد',
        userPhone: userPhone || sessionUser?.phone || '',
        packageId: packageId || 'monthly_plan',
        packageTitle: packageTitle || 'پکیج ماهانه برنامه تمرینی و تغذیه',
        price: Number(price) || coach.monthlyPackagePrice || 1200000,
        note: text(note || ''),
        goal: text(goal || ''),
        fitnessLevel: fitnessLevel || (solarRequest ? '' : 'متوسط'),
        daysPerWeek: Number(daysPerWeek) || (solarRequest ? 0 : 4),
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
