import { userNow, minutesLate } from './schedule.js';
import { dayReminderPush, nudgePush } from '../../push-messages.js';
import { effectiveRoutineId } from '../../queue.js';
import { excusedOn, nudgeFor, nudgeWindowOpen, toneOf } from '../../nudge.js';
import { envNumber } from '../../kernel/config.js';
import { log } from '../../kernel/log.js';
import { DAY, PROMOTION_INTERVAL, announcementMatches } from './policy.js';

/**
 * Background interval schedulers for the push engine:
 *   1. Daily workout reminder & missed-workout nudge tick
 *   2. Android membership-expiry & return-to-app tick
 *   3. Admin push campaign dispatch queue
 */
export function startPushSchedulers({ db, livePresence, readMembership, readStateCached, saveDb, sendFcm, sendPush }) {
  const REMINDER_WINDOW_MIN = 15;
  const REMINDER_TICK_MS = Math.max(50, envNumber('REMINDER_TICK_MS', 10000));

  function nudgeTick(user, S, now) {
    if (!S.reminder.nudge || user.lastNudge === now.date) return false;
    if (!nudgeWindowOpen(S.reminder.time, now.hhmm)) return false;
    if (livePresence(user.id)) return false;
    const rid = nudgeFor(S, now.date);
    if (!rid) return false;
    const routine = (S.routines || []).find(r => r?.id === rid);
    log.log('nudge firing', user.id, rid);
    user.lastNudge = now.date;
    sendPush(user.id, nudgePush(S.lang, toneOf(S.reminder), routine, now.date));
    return true;
  }

  setInterval(() => {
    const subscribed = new Set();
    for (const s of db.subs) if (s.platform !== 'android') subscribed.add(s.userId);
    let marked = false;
    for (const user of db.users) {
      if (!subscribed.has(user.id)) continue;
      try {
        const S = readStateCached(user.id);
        if (!S?.reminder?.on) continue;
        const now = userNow(S.reminder.tz || 'UTC');
        if (!now) continue;
        if (nudgeTick(user, S, now)) marked = true;
        const late = minutesLate(S.reminder.time, now);
        if (!(late >= 0 && late <= REMINDER_WINDOW_MIN)) continue;
        if (user.lastReminder === now.date) continue;
        if ((S.workouts || []).some(w => w?.d === now.date)) continue;
        if (excusedOn(S, now.date)) continue;
        const rid = effectiveRoutineId(S, now.date);
        if (!rid) continue;
        const routine = (S.routines || []).find(r => r?.id === rid);
        log.log('reminder firing', user.id, rid);
        user.lastReminder = now.date;
        marked = true;
        sendPush(user.id, dayReminderPush(S.lang, routine));
      } catch (e) {
        log.error('reminder tick', user.id, e);
      }
    }
    if (marked) { try { saveDb(); } catch (e) { log.error('reminder tick: could not save db.json', e.message); } }
  }, REMINDER_TICK_MS).unref();

  const membershipChecked = new Map();
  function membershipTick(user, tz, now) {
    const local = userNow(tz);
    if (!local || local.hhmm < '09:00' || local.hhmm >= '12:00' ||
        membershipChecked.get(user.id) === local.date) return;
    membershipChecked.set(user.id, local.date);
    const membership = readMembership(user.id)?.membership;
    const end = membership?.endDate;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(end || '') || user.pushSent?.membershipEnd === end) return;
    const days = (Date.parse(end) - Date.parse(local.date)) / DAY;
    if (!(days >= 0 && days <= 3)) return;
    sendPush(user.id, {
      title: 'Gym membership renewal',
      body: days ? 'Your gym pass expires within three days.' : 'Your gym pass expires today.',
      fa: { title: 'تمدید عضویت باشگاه', body: days ? 'تا پایان اعتبار عضویت باشگاه سه روز یا کمتر باقی مانده.' : 'اعتبار عضویت باشگاه امروز به پایان می‌رسد.' },
      category: 'service', tag: 'membership-expiry', membershipEnd: end,
      nativeOnly: true, url: '#/membership', expiresAt: now + 60 * 60 * 1000,
    }).then(result => {
      if (!result.eligible) membershipChecked.delete(user.id);
    }).catch(e => log.error('membership push', user.id, e.message));
  }

  if (sendFcm) setInterval(() => {
    const now = Date.now();
    const users = new Map(db.users.map(user => [user.id, user]));
    const devices = new Map();
    for (const sub of db.subs) {
      if (sub.platform !== 'android' || sub.sessionExpires <= now) continue;
      const current = devices.get(sub.userId);
      if (!current || sub.activeAt > current.activeAt) devices.set(sub.userId, sub);
    }
    for (const [uid, sub] of devices) {
      const user = users.get(uid);
      if (!user || user.disabled) continue;
      if (sub.prefs?.service) {
        try { membershipTick(user, sub.prefs.tz, now); }
        catch (e) { log.error('membership reminder tick', uid, e.message); }
      }
      const lastSeen = user?.lastSeen;
      if (!lastSeen || now - lastSeen < PROMOTION_INTERVAL || now - lastSeen > 30 * DAY ||
          (user.pushSent?.returnEpisode || 0) >= lastSeen || livePresence(uid)) continue;
      if (!sub.prefs?.return) continue;
      let planned = false;
      try {
        const date = userNow(sub.prefs.tz)?.date;
        planned = Boolean(date && effectiveRoutineId(readStateCached(uid) || {}, date));
      } catch (error) {
        log.error('Push return plan', error.message);
      }
      sendPush(uid, {
        title: 'Pick up with BioPad',
        body: planned ? 'Your training plan is ready. Open it to continue.' : 'Open Today to see your next steps.',
        fa: { title: 'دوباره با بیوپاد شروع کن', body: planned ? 'از صفحه برنامه تمرینی ادامه بده.' : 'صفحه امروز و قدم بعدی‌ات را ببین.' },
        tag: 'return-to-biopad', category: 'return', nativeOnly: true, url: planned ? '#/plan' : '#/home', episode: lastSeen,
      }).catch(e => log.error('return push', uid, e.message));
    }
  }, 15 * 60 * 1000).unref();

  let checkingCampaigns = false;
  setInterval(async () => {
    if (checkingCampaigns || !db.pushCampaigns) return;
    checkingCampaigns = true;
    try {
      const now = Date.now();
      for (const [id, job] of Object.entries(db.pushCampaigns)) {
        const row = (db.announcements || []).find(item => item.id === id);
        if (!row || !row.active || now >= job.expires) {
          if (row) row.pushState = 'finished';
          delete db.pushCampaigns[id];
          saveDb();
          continue;
        }
        if (job.scheduled > now) continue;
        const batch = job.pending.slice(0, 16);
        const results = await Promise.allSettled(batch.map(async uid => {
          const user = db.users.find(u => u.id === uid);
          if (!user || !announcementMatches(db, row.targetAudience, user,
            row.targetAudience === 'all' ? null : readStateCached(uid))) return null;
          return sendPush(uid, {
            title: row.title, body: row.content.slice(0, 140), tag: 'announcement-' + id,
            category: job.category, url: '#/notifications', expiresAt: job.expires,
          });
        }));
        if (db.pushCampaigns[id] !== job) continue;
        const deferred = batch.filter((uid, index) => results[index].value?.quiet);
        job.pending = [...job.pending.slice(batch.length), ...deferred];
        if (job.pending.length === deferred.length) job.scheduled = now + 60000;
        row.pushAccepted = (row.pushAccepted || 0) + results.filter(r => r.value?.accepted > 0).length;
        if (!job.pending.length) {
          row.pushState = 'finished';
          delete db.pushCampaigns[id];
        }
        saveDb();
      }
    } catch (error) {
      log.error('Push campaign queue', error.message);
    } finally { checkingCampaigns = false; }
  }, 10000).unref();
}
