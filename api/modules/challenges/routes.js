/* Challenges a member can join, leave, and log a workout into.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function challengeRoutes({
  db, json, readBody, saveDb, sessionOf,
  text
}) {
  return {
    'GET /api/thirty-day-challenges': async (req, res) => {
      const list = (db.thirtyDayChallenges || []).filter(c => c.active !== false);
      json(res, 200, { challenges: list, catalogVersion: db.biopadChallengeCatalogVersion });
    },

    'GET /api/challenges': async (req, res) => {
      const user = sessionOf(req)?.user;
      const url = new URL(req.url, 'http://localhost');
      const userId = user?.id || 'guest';
      const coachId = user?.dedicatedCoachId || url.searchParams.get('coachId');
      db.challenges = db.challenges || [];

      const list = db.challenges.filter(ch => {
        if (ch.isPublic) return true;
        if (ch.creatorType === 'coach') {
          if (coachId && ch.coachId === coachId) return true;
          if (Array.isArray(ch.traineeIds) && (ch.traineeIds.includes(userId) || ch.traineeIds.includes('guest') || ch.traineeIds.length === 0)) return true;
        }
        return false;
      }).map(ch => {
        const myPart = (ch.participants || []).find(p => p.userId === userId) || null;
        return {
          ...ch,
          isJoined: Boolean(myPart),
          myProgress: myPart,
        };
      });

      json(res, 200, { challenges: list });
    },

    'POST /api/challenges/join': async (req, res) => {
      const user = sessionOf(req)?.user;
      if (!user?.id) return json(res, 401, { error: 'not signed in' });
      const body = await readBody(req);
      const { challengeId } = body;
      const userId = user.id;
      const userName = user.name || 'ورزشکار بیوپاد';

      db.challenges = db.challenges || [];
      const challenge = db.challenges.find(c => c.id === challengeId);
      if (!challenge) return json(res, 404, { error: 'Challenge not found' });

      challenge.participants = challenge.participants || [];
      let part = challenge.participants.find(p => p.userId === userId);
      if (!part) {
        part = {
          userId,
          userName,
          progressPct: 0,
          currentVal: 0,
          lastCheckinDate: null,
          completed: false,
          joinedAt: new Date().toISOString(),
          history: [],
        };
        challenge.participants.push(part);
        saveDb();
      }
      json(res, 200, { ok: true, challenge, participant: part });
    },

    'POST /api/challenges/leave': async (req, res) => {
      const user = sessionOf(req)?.user;
      if (!user?.id) return json(res, 401, { error: 'not signed in' });
      const body = await readBody(req);
      const { challengeId } = body;
      const userId = user.id;

      db.challenges = db.challenges || [];
      const challenge = db.challenges.find(c => c.id === challengeId);
      if (!challenge) return json(res, 404, { error: 'Challenge not found' });

      challenge.participants = (challenge.participants || []).filter(p => p.userId !== userId);
      saveDb();
      json(res, 200, { ok: true });
    },

    'POST /api/challenges/log': async (req, res) => {
      const user = sessionOf(req)?.user;
      if (!user?.id) return json(res, 401, { error: 'not signed in' });
      const body = await readBody(req);
      const { challengeId, val, note, mode = 'increment' } = body;
      const userId = user.id;
      const userName = user.name || 'ورزشکار بیوپاد';

      db.challenges = db.challenges || [];
      const challenge = db.challenges.find(c => c.id === challengeId);
      if (!challenge) return json(res, 404, { error: 'Challenge not found' });

      challenge.participants = challenge.participants || [];
      let part = challenge.participants.find(p => p.userId === userId);
      if (!part) {
        part = {
          userId,
          userName,
          progressPct: 0,
          currentVal: 0,
          lastCheckinDate: null,
          completed: false,
          joinedAt: new Date().toISOString(),
          history: [],
        };
        challenge.participants.push(part);
      }

      const numericVal = Number(val) || 1;
      if (mode === 'set') {
        part.currentVal = numericVal;
      } else {
        part.currentVal = (Number(part.currentVal) || 0) + numericVal;
      }

      const target = Number(challenge.targetValue) || 1;
      part.progressPct = Math.min(100, Math.round((part.currentVal / target) * 100));
      if (part.progressPct >= 100) {
        part.completed = true;
      }
      part.lastCheckinDate = new Date().toISOString().slice(0, 10);
      part.history = part.history || [];
      part.history.unshift({
        date: new Date().toISOString(),
        val: numericVal,
        note: text(note || ''),
        resultingVal: part.currentVal,
      });

      saveDb();
      json(res, 200, { ok: true, challenge, participant: part });
    },

  };
}
