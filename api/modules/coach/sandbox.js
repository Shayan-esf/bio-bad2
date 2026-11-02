/* Running one Coach job, and the temp directory a spawned provider lives in.
 *
 * jobs.js is the queue: it decides whether a job is allowed, what it counts against, and what
 * the profile remembers when the job ends. This file is the minute the job is actually spent —
 * build the payload, call the provider, and for a runtime that spawns, own the directory it is
 * chdir'd into from mkdtemp to cleanup. It keeps no state of its own: the queue's bookkeeping
 * (its record reads and writes, the abort map a forget pulls, the budget numbers a payload is
 * built with) arrives as `q`, so nothing here can quietly become a second source of truth.
 */

import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import * as cfgStore from './config.js';
import { adapterFor } from './adapters/index.js';
import * as payloadLib from './core/payload.js';
import { runPipeline } from './core/pipeline.js';
import { extractJSON } from './core/parse.js';
import { hashPlan } from './core/plan-hash.js';
import { handleFor } from './handle.js';
import { fetchFor } from './node-fetch.js';
import { unprivilegedIds } from './adapters/spawn.js';
import { cohortForPayload } from './cohort.js';
import { envRaw } from '../../kernel/config.js';

/* ---------- the job directory: handed over, then taken back ---------- */

/* Give the unprivileged `coach` user its job directory without locking this process out of it.
 *
 * The obvious move is chown(jobDir, coach) — and it breaks the spawn outright. libuv chdir()s
 * into cwd BEFORE it drops to the child's uid, so the parent still has to be able to enter the
 * directory it just gave away; mkdtemp creates 0700, and a container started with `drop: [ALL]`
 * has no CAP_DAC_OVERRIDE for root to ignore that with. The child never starts and node reports
 * EACCES, which the Agent SDK renders as "the native binary failed to launch … does not match
 * this system's libc" — a guess, and a misleading one.
 *
 * So the directory stays owned by this process and `coach` reaches it through the group: 0770
 * with the coach gid. The child can write, the parent can still chdir and still clean up
 * afterwards, and nobody else on the container can read it. chmod before chown, while this
 * process is still the owner — CAP_FOWNER is not in the capability set either.
 */
function shareJobDir(jobDir, ids) {
  fs.chmodSync(jobDir, 0o770);
  fs.chownSync(jobDir, process.getuid ? process.getuid() : 0, ids.gid);
}

/* Remove a job directory whose contents belong to somebody else.
 *
 * The child writes as `coach` and its own directories come out 0700/0755 coach-owned — this
 * process cannot unlink inside them without CAP_DAC_OVERRIDE, which is the same capability the
 * handover above is written to avoid needing. Left to `fs.rmSync` it throws EACCES from a
 * `finally`, turning a completed run into a failed one.
 *
 * So the child's user clears its own files, and this process removes the directory it still
 * owns. Best effort throughout: a leaked temp directory is a worse outcome than a failed job
 * only in the sense that it is not one.
 */
function removeJobDir(jobDir, ids) {
  if (ids) {
    try {
      const mine = fs.readdirSync(jobDir).map(n => path.join(jobDir, n));
      // argv array, no shell — the same rule the provider spawn follows, and these paths are
      // this module's own mkdtemp output rather than anything a user chose.
      if (mine.length) spawnSync('/bin/rm', ['-rf', ...mine], { uid: ids.uid, gid: ids.gid, stdio: 'ignore' });
    } catch { /* fall through: the removal below is still worth attempting */ }
  }
  try { fs.rmSync(jobDir, { recursive: true, force: true }); } catch { /* leaked, not fatal */ }
}

/* ---------- one job, run to its answer ---------- */

export async function execute(job, q) {
  q.patchUser(job.uid, { current: { id: job.id, kind: job.kind, state: 'running', startedAt: job.startedAt } });

  const S = q.readState(job.uid);
  if (!S) return q.finish(job, { outcome: 'failed', errorClass: 'nostate' });
  // Checked again here, not only at enqueue: a job can wait behind two others, and consent
  // withdrawn or the Coach switched off in the meantime means no payload leaves for it.
  if (!S.coach?.consent?.agreedAt) return q.finish(job, { outcome: 'failed', errorClass: 'consent' });
  if (!cfgStore.isEnabled()) return q.finish(job, { outcome: 'failed', errorClass: 'off' });

  const cfg = cfgStore.load();
  const adapter = adapterFor(cfg.provider);
  if (!adapter) return q.finish(job, { outcome: 'failed', errorClass: 'off' });

  if (job.kind === 'debrief' && !payloadLib.findWorkout(S, job.workoutId)) {
    return q.finish(job, { outcome: 'failed', errorClass: 'noworkout' });
  }

  const pendingCreate = job.refine ? q.readUser(job.uid).pending : null;
  const payload = payloadLib.build(S, {
    handle: handleFor(job.uid),
    kind: job.kind,
    intake: job.intake,
    note: job.note,
    refine: job.refine,
    previous: pendingCreate?.bundle || null,
    workoutId: job.workoutId,
    // The app says which language it is in. A scheduled review has no app behind it: a profile
    // that never picked a language then gets the instance's DEFAULT_LANG, like its screens do.
    lang: job.lang || (S.langAuto === true ? payloadLib.langTag(envRaw('DEFAULT_LANG')) : null),
    // The room's medians ride along on a review or a debrief when the admin allows it and
    // this person opted in; null otherwise, and the payload then carries no `cohort` at all.
    cohort: (job.kind === 'review' || job.kind === 'debrief') ? cohortForPayload(job.uid) : null
  });
  // The payload is paid for with the instance's key, and it is built from state the client
  // wrote. The builder bounds each field; a payload that is still bigger than any real training
  // history makes is refused here, before a provider is called, rather than sent and billed.
  const size = JSON.stringify(payload).length;
  if (size > payloadLib.MAX_PAYLOAD_CHARS) {
    return q.finish(job, { outcome: 'failed', errorClass: 'toolarge', detail: `payload of ${Math.round(size / 1000)}k characters` });
  }

  // An HTTPS provider has no child process, so no directory for one to live in either.
  const jobDir = adapter.spawns === false ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'coach-'));
  const env = cfgStore.jobEnv(jobDir || os.tmpdir(), cfgStore.credentialFor(job.uid));
  const ctl = new AbortController();
  q.aborts.set(job.uid, ctl);
  try {
    const ids = jobDir && unprivilegedIds();
    if (ids) shareJobDir(jobDir, ids);

    const attempt = await runPipeline({
      adapter, cfg, kind: job.kind, payload, model: cfgStore.modelFor(cfg), timeoutMs: q.TIMEOUT_MS,
      // The HTTP adapters take the fetch and the abort signal they are given; the runtime
      // adapters ignore both.
      invokeOpts: { jobDir, env, fetch: fetchFor(q.TIMEOUT_MS), signal: ctl.signal, maxTokens: cfg.maxOutputTokens }
    });
    if (!attempt.ok) {
      // Cancelled by a forget, not failed by the provider: the log must not blame the job budget.
      const errorClass = ctl.signal.aborted ? 'forgotten' : attempt.errorClass;
      return q.finish(job, { outcome: 'failed', errorClass, detail: attempt.detail || q.whyUnusable(attempt.errors) });
    }
    if (attempt.nochange) {
      return q.finish(job, { outcome: 'nochange', pending: null, detail: null, reading: attempt.reading });
    }
    const pending = {
      id: job.id,
      kind: job.kind,
      createdAt: Date.now(),
      expiresAt: Date.now() + q.PENDING_DAYS * 86400000,
      planHash: hashPlan(payloadLib.canonicalPlan(S)),
      iteration: job.refine ? (pendingCreate?.iteration || 1) + 1 : 1,
      // A debrief names the session it read, so the card can show it after the fact.
      ...(job.kind === 'debrief' ? { workout: payloadLib.workoutMeta(S, job.workoutId) } : {}),
      ...attempt.result
    };
    return q.finish(job, { outcome: 'ready', pending });
  } finally {
    q.aborts.delete(job.uid);
    if (jobDir) removeJobDir(jobDir, unprivilegedIds());
  }
}

/* ---------- the admin's round trip, with nobody's account behind it ---------- */

/** A2's "Test the Coach": the real adapter, a trivial round-trip, no user data anywhere near it. */
export async function testRun() {
  const cfg = cfgStore.load();
  const adapter = adapterFor(cfg.provider);
  if (!adapter) return { ok: false, error: 'no provider configured' };
  const jobDir = adapter.spawns === false ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'coach-test-'));
  try {
    // No user asked for this, so there is no profile whose account is being spent. In instance
    // mode that is the bound profile's credential — the one the round-trip is meant to prove —
    // and in per-profile mode it is nobody's, which is the honest answer: an admin cannot test
    // a credential that belongs to a profile.
    const env = cfgStore.jobEnv(jobDir || os.tmpdir(), cfgStore.credentialFor(cfgStore.boundUidFor(cfg)));
    const ids = jobDir && unprivilegedIds();
    if (ids) shareJobDir(jobDir, ids);
    const check = await adapter.check(cfg, env);
    if (!check.ok) return { ok: false, error: check.error || 'the provider runtime could not be run' };
    const r = await adapter.invoke({
      cfg, jobDir, env, model: cfgStore.modelFor(cfg), timeoutMs: 90000, fetch: fetchFor(90000),
      prompt: 'Reply with exactly this JSON object and nothing else: {"coach_contract":1,"ok":true}'
    });
    if (r.timedOut) return { ok: false, version: check.version, error: 'the provider did not answer in time' };
    if (r.code !== 0) {
      const err = (r.stderr || r.text || '').trim();
      return { ok: false, version: check.version, error: err.slice(0, 300) || 'the provider runtime exited with an error' };
    }
    const parsed = extractJSON(r.text);
    if (parsed.error || !parsed.value?.ok) {
      return { ok: false, version: check.version, error: 'the provider answered, but not in the expected shape' };
    }
    return { ok: true, version: check.version };
  } finally {
    if (jobDir) removeJobDir(jobDir, unprivilegedIds());
  }
}
