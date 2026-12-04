/* A profile's own settings: who I am, the password, the address, passkeys and one-time device
   links. Moved out of server.js unchanged; everything these handlers close over arrives in the
   dependency bag the entry point passes in, so server.js stays the composition root. */

import { hashPassword, passwordProblem, normalizeEmail, maskEmail } from '../../password.js';
import {
  addPasskeyRecord, renamePasskeyRecord, removePasskeyRecord, passkeyRemovalRefused, MAX_PASSKEYS
} from '../../passkeys-store.js';
import { createDeviceLink, dropDeviceLinks } from '../../device-link.js';
import { ensureCoachAccountProfile } from '../coach/account-profile.js';

export function accountRoutes({
  db, json, readBody, readSession, sessionOf, sessionVersion, makeSession, sessionCookie,
  publicUser, SESSION_DAYS, PASSWORD_LOGIN,
  hasPassword, setPassword, nameTaken, emailTaken, EMAIL_ERRORS, acctKey,
  ACCOUNT_FAILS, ADDR_FAILS, addressPaused, strikeAddress, tooMany, saveDb, audit,
  passkeyCount, passkeyState, LIMIT, notSignedIn, moreOptions, newPasskey,
  putChallenge, takeChallenge, passwordWayIn, proveOwner, text, policyError
}) {
  // Taking the address away: the profile then signs in by its name only. Asks the same proof as
  // setting one; a profile without an address gets 200 with none asked.
  async function removeEmail(req, res, user, body) {
    if (!user.email) return json(res, 200, { ok: true, email: null });
    const proof = await proveOwner(req, res, user, body, 'email-remove');
    if (!proof) return;
    if (readSession(req) !== user) return json(res, 401, { error: 'not signed in' });
    delete user.email;
    saveDb();
    audit(req, 'auth.email.remove', { user, msg: proof });
    json(res, 200, { ok: true, email: null });
  }

  const me = {
    // A paired phone's token was minted once, at pairing, and nothing ever renewed it: after
    // SESSION_DAYS the server refused a phone that had been in use every day. The phone asks this
    // on every start, so once its token is past half its life the answer carries a new one
    // (`token`), which the phone saves in place of the old. makeSession() writes the account's
    // current session version into it, so "sign out everywhere" ends a renewed token exactly as it
    // ended the old one — and a revoked token never gets this far. A browser's cookie is left
    // alone: signing in renews it, as before.
    'GET /api/me': async (req, res) => {
      const s = sessionOf(req);
      if (!s) return json(res, 401, { error: 'not signed in' });
      const { user } = s;
      if (!s.isGhost && (user.role === 'coach' || user.role === 'trainer') &&
          ensureCoachAccountProfile(db, user)) saveDb();
      const renew = s.bearer && s.exp - Date.now() < SESSION_DAYS * 86400000 / 2;
      json(res, 200, {
        user: publicUser(user),
        isGhost: !!s.isGhost,
        ghostAdmin: s.isGhost ? { id: s.ghostAdmin.id, name: s.ghostAdmin.name, role: s.ghostAdmin.adminRole } : null,
        ghostReason: s.ghostReason || null,
        ...(renew && !s.isGhost ? { token: makeSession(user) } : {})
      });
    }
  };

  // With PASSWORD_LOGIN off these are absent, exactly as they were when they lived in
  // passwordRoutes: /api/config says nothing and each one is a plain 404.
  const passwordAccountRoutes = {
    // What Settings shows: whether a password is set, and whether it could be removed.
    'GET /api/account/password': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      json(res, 200, {
        set: hasPassword(user), setAt: user.pw?.set || null, passkeys: passkeyCount(user),
        name: user.name, nameTaken: nameTaken(user.name, user.id),
        // Only the owner's own session is ever handed their address.
        email: user.email || null
      });
    },

    // Set or change. Proof first: the current password when there is one, or a passkey assertion
    // made for this request (which is also how a forgotten password is replaced by its owner).
    'POST /api/account/password': async (req, res) => {
      const s = sessionOf(req);
      if (!s) return json(res, 401, { error: 'not signed in' });
      const { user } = s;
      const body = await readBody(req);
      const problem = passwordProblem(body.next, user.name);
      if (problem) return policyError(res, problem);
      const taken = () => json(res, 409, { error: 'another profile already signs in with this name', code: 'name-taken' });
      if (nameTaken(user.name, user.id)) return taken();
      const proof = await proveOwner(req, res, user, body, 'password');
      if (!proof) return;
      const h = await hashPassword(body.next);
      // Everything above awaited: an admin reset, a disable or "sign out everywhere" may have ended
      // this session in the meantime, and a password set now would outlive that.
      if (sessionOf(req)?.user !== user) return json(res, 401, { error: 'not signed in' });
      if (nameTaken(user.name, user.id)) return taken();
      const first = !hasPassword(user);
      setPassword(user, h);
      // Whatever pause wrong guesses put on this account was about a password that no longer exists.
      ACCOUNT_FAILS.clear(acctKey(user));
      saveDb();
      audit(req, first ? 'auth.password.set' : 'auth.password.change', { user, msg: proof });
      // This session carries on under the new version: a new cookie, or a new token for a phone.
      if (s.bearer) return json(res, 200, { ok: true, token: makeSession(user) });
      json(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(user) });
    },

    // Never the last way in: a profile with no passkey keeps its password, because nothing else
    // could sign it in again. Same proof as setting one (proveOwner) — the password itself, or a
    // passkey assertion made for this request — asked only once the removal could go ahead, so a
    // refusal the profile's state already decides spends no passkey prompt and no password check.
    // Existing sessions are left alone; "sign out everywhere" ends them.
    'DELETE /api/account/password': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      const body = await readBody(req);
      const lastWayIn = () => json(res, 409, { error: 'the password is the only way into this profile', code: 'last-way-in' });
      if (!hasPassword(user)) return json(res, 200, { ok: true });
      if (!passkeyCount(user)) return lastWayIn();
      const proof = await proveOwner(req, res, user, body, 'password-remove');
      if (!proof) return;
      // Everything above awaited: the session may have ended, and the profile's last passkey may
      // have been removed by a request that ran alongside this one.
      if (readSession(req) !== user) return json(res, 401, { error: 'not signed in' });
      if (proof === 'passkey') saveDb();   // the confirming passkey's counter and last use
      if (!hasPassword(user)) return json(res, 200, { ok: true });
      if (!passkeyCount(user)) return lastWayIn();
      delete user.pw;
      saveDb();
      audit(req, 'auth.password.remove', { user });
      json(res, 200, { ok: true });
    },

    // Set, change (`email`) or remove (`email` empty or null, or DELETE) the address this profile
    // may sign in with. The same proof as a password (proveOwner): an address that points at the
    // account is part of how someone gets in, and a copied session must not choose it. An address
    // already in use is refused only after the proof, and counts against the caller's address and
    // account, so asking whether an address is in use costs a passkey prompt or a password check
    // and runs out after a few tries (see "e-mail as a sign-in name" above).
    'POST /api/account/email': async (req, res) => {
      const s = sessionOf(req);
      if (!s) return json(res, 401, { error: 'not signed in' });
      const { user } = s;
      const body = await readBody(req);
      if (body.email == null || (typeof body.email === 'string' && body.email.trim() === '')) return removeEmail(req, res, user, body);
      const email = normalizeEmail(body.email);
      if (!email) return json(res, 400, EMAIL_ERRORS.invalid);
      if (email === user.email) return json(res, 200, { ok: true, email });
      const acct = 'email|' + acctKey(user);
      const paused = () => {
        const wait = ADDR_FAILS.retryAfter(acct);
        if (wait) tooMany(res, wait);
        return wait > 0 || addressPaused(req, res, 'email');
      };
      if (paused()) return;
      const proof = await proveOwner(req, res, user, body, 'email');
      if (!proof) return;
      if (sessionOf(req)?.user !== user) return json(res, 401, { error: 'not signed in' });
      if (paused()) return;
      if (emailTaken(email, user.id)) {
        if (proof === 'passkey') saveDb();   // the confirming passkey's counter and last use
        strikeAddress(req, 'email');
        ADDR_FAILS.fail(acct);
        audit(req, 'auth.email.fail', { ok: false, user, msg: 'email-taken' });
        return json(res, 409, EMAIL_ERRORS.taken);
      }
      const first = !user.email;
      user.email = email;
      saveDb();
      audit(req, first ? 'auth.email.set' : 'auth.email.change', { user, msg: proof + ' · ' + maskEmail(email) });
      json(res, 200, { ok: true, email });
    },
    'DELETE /api/account/email': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      removeEmail(req, res, user, await readBody(req));
    },

  };

  // A passkey is a way in either way, so these are always there.
  const passkeyAccountRoutes = {
    'GET /api/account/passkeys': async (req, res) => {
      const user = readSession(req);
      if (!user) return notSignedIn(res);
      json(res, 200, passkeyState(user));
    },

    // Adding one from Settings, step one: the proof, then the options. The proof is spent here; the
    // challenge that comes back is good for five minutes, for this profile, under this session
    // version — "sign out everywhere" in between ends the ceremony with everything else.
    'POST /api/account/passkeys/options': async (req, res) => {
      const user = readSession(req);
      if (!user) return notSignedIn(res);
      const body = await readBody(req);
      if (passkeyCount(user) >= MAX_PASSKEYS) return json(res, 409, LIMIT);
      const proof = await proveOwner(req, res, user, body, 'passkey-add');
      if (!proof) return;
      // Awaited: a sign-out everywhere, a disable or an admin reset may have ended this session.
      if (readSession(req) !== user) return notSignedIn(res);
      if (proof === 'passkey') saveDb();   // the confirming passkey's counter and last use
      const options = await moreOptions(user);
      const cid = putChallenge({ challenge: options.challenge, uid: user.id, kind: 'add', sv: sessionVersion(user), proof });
      json(res, 200, { cid, options });
    },

    'POST /api/account/passkeys/verify': async (req, res) => {
      const user = readSession(req);
      if (!user) return notSignedIn(res);
      const body = await readBody(req);
      const c = takeChallenge(text(body.cid));
      if (!c || c.kind !== 'add' || c.uid !== user.id) {
        audit(req, 'auth.passkey.fail', { ok: false, user, msg: 'challenge-expired' });
        return json(res, 400, { error: 'challenge expired, try again', code: 'challenge-expired' });
      }
      const cred = await newPasskey(req, res, c, body, 'auth.passkey.fail', user);
      if (!cred) return;
      if (readSession(req) !== user || sessionVersion(user) !== c.sv) return notSignedIn(res);
      const added = addPasskeyRecord(db, user.id, cred);
      if (added.error) {
        audit(req, 'auth.passkey.fail', { ok: false, user, msg: added.code });
        return json(res, 409, { error: added.error, code: added.code });
      }
      saveDb();
      audit(req, 'auth.passkey.add', { user, msg: c.proof });
      json(res, 200, { ok: true, ...passkeyState(user) });
    },

    'POST /api/account/passkeys/rename': async (req, res) => {
      const user = readSession(req);
      if (!user) return notSignedIn(res);
      const body = await readBody(req);
      const r = renamePasskeyRecord(db, user.id, text(body.id), body.name);
      if (r.error) return json(res, 404, { error: r.error, code: r.code });
      saveDb();
      json(res, 200, { ok: true, ...passkeyState(user) });
    },

    // `?id=` — the credential id from the list; the body carries the same proof adding one takes
    // (proveOwner), asked only once the removal could go ahead, so a refusal the list already
    // decides spends no passkey prompt and no password check. The last one is never removed
    // (removePasskeyRecord), checked again after the proof, since a request running alongside may
    // have removed another passkey or the password meanwhile. An unused device code goes with it: a
    // passkey is removed because it is lost or not trusted, and a code made with it just before — by
    // whoever holds it — would otherwise add a fresh one right after.
    'DELETE /api/account/passkeys': async (req, res) => {
      const user = readSession(req);
      if (!user) return notSignedIn(res);
      const id = new URL(req.url, 'http://x').searchParams.get('id') || '';
      const body = await readBody(req);
      const refuse = r => json(res, r.code === 'last-way-in' ? 409 : 404, { error: r.error, code: r.code });
      const refused = passkeyRemovalRefused(db, user.id, id, passwordWayIn(user) ? 1 : 0);
      if (refused) return refuse(refused);
      const proof = await proveOwner(req, res, user, body, 'passkey-remove');
      if (!proof) return;
      if (readSession(req) !== user) return notSignedIn(res);
      if (proof === 'passkey') saveDb();   // the confirming passkey's counter and last use
      const r = removePasskeyRecord(db, user.id, id, passwordWayIn(user) ? 1 : 0);
      if (r.error) return refuse(r);
      dropDeviceLinks(db, user.id);
      saveDb();
      audit(req, 'auth.passkey.remove', { user, msg: r.row.name || null });
      json(res, 200, { ok: true, ...passkeyState(user) });
    },

    // Makes the code another device redeems below. Same proof as adding a passkey here, because the
    // code is how a passkey gets added there.
    'POST /api/account/device-link': async (req, res) => {
      const user = readSession(req);
      if (!user) return notSignedIn(res);
      const body = await readBody(req);
      if (passkeyCount(user) >= MAX_PASSKEYS) return json(res, 409, LIMIT);
      const proof = await proveOwner(req, res, user, body, 'device-link');
      if (!proof) return;
      if (readSession(req) !== user) return notSignedIn(res);
      const { code, link } = createDeviceLink(db, user.id);
      saveDb();
      audit(req, 'auth.link.create', { user, msg: proof });
      json(res, 200, { code, expires: link.exp });
    }
  };

  return { ...me, ...(PASSWORD_LOGIN ? passwordAccountRoutes : {}), ...passkeyAccountRoutes };
}
