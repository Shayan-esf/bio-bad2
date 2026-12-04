/* Coach: boot recovery, notifications, scheduled reviews. The Coach's own startup, moved out of
   server.js; the entry point only says "start" once the store and the push sender exist. */
import * as coachJobs from '../jobs.js';
import { startCadence } from '../cadence.js';
import { startWarmup } from '../warmup.js';

export function startCoach({ db, sendPush, userNow }) {
  // A job that was running when the process died is not coming back; say so rather than leaving
  // a spinner that never resolves.
  coachJobs.recoverOnBoot();
  // A ready proposal is the one Coach event worth a notification. Failures and "nothing to
  // change" stay silent on purpose (FR-38/E4).
  coachJobs.setProposalHook((uid, pending) => {
    const n = (pending?.changes || []).length;
    if (!n) return;
    sendPush(uid, {
      title: 'Your Coach has been reading',
      body: n === 1 ? '1 suggestion after this week' : `${n} suggestions after this week`,
      fa: { title: 'پیشنهاد تازه برای برنامه تمرین', body: 'مربی بیوپاد پیشنهاد تازه‌ای برای برنامه‌ات دارد.' },
      tag: 'coach-proposal', url: '#/coach'
    });
  });
  startCadence({ users: () => db.users, userNow });
  startWarmup();
}
