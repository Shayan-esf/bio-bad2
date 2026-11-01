/* Credentials: the helpers behind the two ways in that a password or a passkey opens — who
   holds a name, an e-mail or a phone, how a sign-in body resolves to an account, how a password is
   checked against the throttle, and the step-up proof a lasting change asks for. Moved out of
   server.js unchanged. */
import { verifyAuthenticationResponse } from '@simplewebauthn/server';
import { dropDeviceLinks } from '../../../device-link.js';
import { MAX_LENGTH, MIN_LENGTH, nameKey, normalizePhone, passwordLength, verifyPassword } from '../../../password.js';

export function createCredentials({
  ACCOUNT_FAILS, ADDR_FAILS, FIRST_USER_ADMIN, ORIGIN, PASSWORD_LOGIN, RP_ID,
  audit, b64uToBuf, db, json, limitAddress,
  pairings, sessionVersion, takeChallenge, text, tooMany
}) {
  /* ---------- password sign-in (#118) ---------- */
  // Optional, per instance (PASSWORD_LOGIN) and per profile: nobody has a password until they set
  // one. Passkeys stay the default and the recommended way in. What a password needs that a
  // passkey does not — hashing, a policy, the throttle above, a reset an admin can hand out — lives
  // in password.js and rate-limit.js; the routes are here because they share the session, invite
  // and audit machinery of the passkey routes.
  //
  // The name someone signs in with is their profile name, compared the way nameKey() folds it.
  // Profile names were never unique, so the rule is narrower than that: no two profiles *with a
  // password* may share a name. Setting one is refused while the name is taken that way, which is
  // also re-checked after every await, where another request could have taken it meanwhile.
  //
  // An unused reset code holds its profile's name too. The reset has already removed the old
  // password, and a name another profile took in the meantime would make the code impossible to
  // redeem — there is no rename — and leave that profile locked out. Sign-in itself only ever
  // looks at profiles that have a password (passwordHolder).
  const hasPassword = u => !!(u && u.pw && typeof u.pw.h === 'string');
  // A password that counts for anything: one the instance still lets people sign in with. With
  // PASSWORD_LOGIN off, a password kept from when it was on neither signs in nor proves anything
  // (proveOwner), and does not keep a profile's last passkey in place.
  const passwordWayIn = u => PASSWORD_LOGIN && hasPassword(u);
  const passwordHolder = k => db.users.find(u => hasPassword(u) && nameKey(u.name) === k) || null;
  const holdsName = u => hasPassword(u) || !!(u.pwReset && u.pwReset.exp > Date.now());
  // An e-mail is a second name to sign in with (see "e-mail as a sign-in name" below), so a name
  // is also taken by another profile's e-mail — only ever relevant for a name with an "@" in it.
  const nameTaken = (name, exceptId) => {
    const k = nameKey(name);
    return db.users.some(u => u.id !== exceptId && ((holdsName(u) && nameKey(u.name) === k) || u.email === k));
  };

  /* ---------- e-mail as a sign-in name ----------
     Optional, per profile, and only while PASSWORD_LOGIN is on: an address someone may type at the
     password sign-in instead of their profile name. Nothing is ever sent to it — no verification,
     no reset mail; resets stay the admin's one-time code — so the address is never proven to be
     theirs, and it does not need to be: it is only an identifier that points at an account, and the
     password is still what opens it. Stored as `u.email`, folded by normalizeEmail() (password.js).

     It is unique across every profile, and no profile's address may be another password-holding
     profile's name (nameTaken above says the same the other way round), so an identifier never
     points at two accounts. That uniqueness is the one thing an address reveals: setting one that
     is in use answers 409. The route could be made to hide it — accept the address silently and
     leave it pointing nowhere — but then someone who typed their own address on a second profile
     would be told it was saved and find it did not sign in, which is worse. So it answers, and the
     answer is made expensive instead: in Settings only a signed-in owner can ask (session +
     proveOwner, a passkey prompt or a checked password per try), an address already in use counts
     against the caller's address and account (20 free, then 30 s doubling to 15 min), and profile
     creation with a password and an address counts the same way against the caller's address.
     Signup needs no session, so it is the cheaper place to ask: it answers only after hashing the
     new password and, on an invite-only instance, only to someone holding a valid invite code
     (a refusal does not use it up); an open instance answers anyone. What that leaves is what the name-taken answer already gives
     away for names — "some profile here uses this", never which one — at a few tries an hour.

     Sign-in takes it in the same field as the name (loginTarget): an identifier with an "@" is
     looked up as an address first, then as a name, so a profile name that happens to contain an
     "@" still signs in. Wrong passwords count against the account the identifier resolves to, so
     switching between name and address does not reset the pause. The full address is never
     written to the audit log or the console (maskEmail), is not part of /api/me, the Coach, the
     MCP bridge or anything shared, and only its owner (GET /api/account/password) and an admin
     (the user list) ever see it. */
  const emailHolder = e => db.users.find(u => hasPassword(u) && u.email === e) || null;
  const emailTaken = (e, exceptId) => db.users.some(u => u.id !== exceptId && (u.email === e || (holdsName(u) && nameKey(u.name) === e)));
  const phoneHolder = p => {
    const norm = normalizePhone(p);
    return norm ? db.users.find(u => (hasPassword(u) || holdsName(u)) && u.phone && normalizePhone(u.phone) === norm) || null : null;
  };
  const phoneTaken = (p, exceptId) => {
    const norm = normalizePhone(p);
    return norm ? db.users.some(u => u.id !== exceptId && u.phone && normalizePhone(u.phone) === norm) : false;
  };
  const EMAIL_ERRORS = {
    invalid: { error: 'that is not an e-mail address', code: 'email-invalid' },
    taken: { error: 'another profile already uses this e-mail address', code: 'email-taken' }
  };
  // Who a sign-in body names: `identifier` (what the app sends), `name` (what it sent before, and
  // what older clients still send — an address typed there works too) or `email` (only an address).
  // `key` is what wrong passwords are counted against: the account when there is one, otherwise the
  // identifier as folded, so an unknown one is paused exactly like a known one.
  function loginTarget(body) {
    const onlyEmail = body.identifier === undefined && body.name === undefined;
    const raw = text(body.identifier ?? body.name ?? body.email).slice(0, 300);
    const k = nameKey(raw);
    if (!k) return null;
    const normPhone = normalizePhone(raw);
    const resolve = () => (k.includes('@') ? emailHolder(k) : null)
      || (normPhone ? phoneHolder(normPhone) : null)
      || (onlyEmail ? null : passwordHolder(k));
    const user = resolve();
    return { k, user, resolve, email: k.includes('@'), phone: !!normPhone, key: user ? acctKey(user) : 'id:' + k };
  }
  const acctKey = u => 'acct:' + u.id;
  const passkeyCount = u => db.creds.filter(c => c.userId === u.id).length;
  const POLICY_ERRORS = {
    'too-short': `the password needs at least ${MIN_LENGTH} characters`,
    'too-long': `the password can have at most ${MAX_LENGTH} characters`,
    'too-common': 'this password is too easy to guess'
  };
  const policyError = (res, problem) => json(res, 400, { error: POLICY_ERRORS[problem], code: problem });
  const WRONG = { error: 'wrong name or password', code: 'bad-credentials' };

  // Checked synchronously right before db.users.push, with no await in between, so two
  // registrations racing each other cannot both see an empty instance.
  function claimFirstAdmin(req, user) {
    if (!FIRST_USER_ADMIN || db.users.length !== 0) return;
    user.admin = true;
    audit(req, 'admin.first-user', { user });
  }

  // A new password ends every other session of the account, the way "sign out everywhere" does,
  // pending pairing codes and device links included; the caller's own is re-issued by the route.
  // Always a new record, never an edit of the old one: a check still running against the old one
  // tells the two apart by that (see POST /api/login/password).
  function setPassword(user, h) {
    user.pw = { h, set: new Date().toISOString() };
    delete user.pwReset;
    user.sv = sessionVersion(user) + 1;
    for (const [k, v] of pairings) if (v.uid === user.id) pairings.delete(k);
    dropDeviceLinks(db, user.id);
  }

  // A passkey assertion made just now by the signed-in account itself — how someone who has no
  // password yet proves it is them before setting one. A session alone is not enough for that:
  // it may be a cookie someone walked off with, and a password would turn it into a way in that
  // outlives "sign out everywhere". Same ceremony as /api/login/verify, and the credential has
  // to belong to this account.
  async function passkeyStepUp(user, body) {
    const c = takeChallenge(body.cid);
    const cred = c?.kind === 'login' && db.creds.find(x => x.id === body.credential?.id && x.userId === user.id);
    if (!cred) return false;
    try {
      const v = await verifyAuthenticationResponse({
        response: body.credential, expectedChallenge: c.challenge, expectedOrigin: ORIGIN, expectedRPID: RP_ID,
        requireUserVerification: false,
        credential: { id: cred.id, publicKey: b64uToBuf(cred.publicKey), counter: cred.counter, transports: cred.transports }
      });
      if (!v.verified) return false;
      cred.counter = v.authenticationInfo.newCounter;
      cred.lastUsed = new Date().toISOString();
      return true;
    } catch { return false; }
  }

  // One password check against the account key `k` (loginTarget), counted as a failure for it and for the caller's
  // address before it runs, so that checks sent side by side cannot all start under the same
  // allowance (see the throttle above). Answers 429 itself and returns null when either is paused.
  // The caller settles it once: failed() for a wrong password, ok() for a right one, void() when the
  // answer says nothing against the password — the queue was full, the account is disabled, or the
  // password changed while it was being checked.
  function passwordAttempt(req, res, k) {
    const addr = 'password|' + limitAddress(req);
    const wait = ACCOUNT_FAILS.retryAfter(k) || ADDR_FAILS.retryAfter(addr);
    if (wait) { tooMany(res, wait); return null; }
    const byName = ACCOUNT_FAILS.attempt(k);
    const byAddr = ADDR_FAILS.attempt(addr);
    const settle = () => { byName.undo(); byAddr.undo(); };
    return {
      // Every slot and the queue behind them taken (BusyError) is not a wrong password.
      async verify(pw, stored) {
        // Longer than any password that can be set: wrong, without hashing a megabyte to find out.
        try { return passwordLength(pw) <= MAX_LENGTH && await verifyPassword(pw, stored); }
        catch (e) { settle(); throw e; }
      },
      // The audit line names the account only when there is one — what someone typed into the
      // name field is sometimes their password. `ev`/`act` are for a password that was not a
      // sign-in at all: the current one, proving a change (proveOwner) is logged as that change.
      failed(user, msg, unknown = 'unknown-name', { ev = 'auth.password.fail', act } = {}) {
        audit(req, ev, user ? { ok: false, user, msg, act } : { ok: false, msg: unknown, act });
        if (byName.lock) audit(req, 'auth.password.locked', user ? { ok: false, user } : { ok: false, msg: unknown });
        if (byAddr.lock) audit(req, 'auth.throttled', { ok: false, msg: 'password' });
      },
      // A right password starts the name over; the address keeps whatever else it has run up.
      ok() { ACCOUNT_FAILS.clear(k); byAddr.undo(); },
      void: settle
    };
  }

  // Proof that whoever holds this session is the account's owner right now, for the changes that
  // add or take away a lasting way in — setting a password, adding a passkey, making a device link,
  // removing a passkey or the password. A session on its own is not enough for those: it may be a
  // cookie someone walked off with. An addition would outlive "sign out everywhere"; a removal
  // would let whoever holds the cookie choose which of the owner's ways in is left — an old
  // security key rather than the phone the owner carries — or take away the password that signs
  // them in where passkeys do not work.
  //
  // Either a passkey assertion made for this request (`cid` from /api/login/options, `credential`
  // signed by one of this account's passkeys), or the current password — only while the instance
  // offers password sign-in. With PASSWORD_LOGIN off, a password kept from when it was on is a
  // secret nothing else checks any more, possibly an old or reused one, so it proves nothing either:
  // a stolen cookie and a guessed password must not add a passkey on an instance that switched
  // passwords off. A profile that only ever had a password is moved onto a passkey while the flag
  // is still on (docs/SELF_HOSTING.md). Answers the refusal itself and returns null, or says which
  // proof it was ('passkey' | 'password'). Wrong passwords count toward the sign-in pause.
  // `act` names the change being confirmed ('email', 'password-set', 'passkey-remove', …): a failed
  // proof is logged as `auth.proof.fail` for that change, not as a failed sign-in — the owner was
  // signed in all along, and "Password sign-in failed" sent an admin looking for the wrong thing.
  async function proveOwner(req, res, user, body, act) {
    if (body.credential) {
      if (await passkeyStepUp(user, body)) return 'passkey';
      audit(req, 'auth.proof.fail', { ok: false, user, msg: 'step-up-failed', act });
      json(res, 403, { error: 'the passkey could not be verified', code: 'passkey' });
      return null;
    }
    if (!passwordWayIn(user)) {
      json(res, 403, { error: 'confirm with your passkey first', code: 'passkey-required' });
      return null;
    }
    const current = typeof body.current === 'string' ? body.current : '';
    const wrongCurrent = () => { json(res, 403, { error: 'your current password is not right', code: 'current-wrong' }); return null; };
    if (!current) {
      json(res, 403, { error: 'enter your current password', code: 'current-required' });
      return null;
    }
    const check = passwordAttempt(req, res, acctKey(user));
    if (!check) return null;
    const rec = user.pw;
    if (!(await check.verify(current, rec.h))) {
      check.failed(user, 'bad-current', undefined, { ev: 'auth.proof.fail', act });
      return wrongCurrent();
    }
    // Changed or removed while it was being checked: it is no longer the current password.
    if (user.pw !== rec) { check.void(); return wrongCurrent(); }
    check.ok();
    return 'password';
  }

  return {
    acctKey, claimFirstAdmin, EMAIL_ERRORS, emailHolder, emailTaken, hasPassword,
    holdsName, loginTarget, nameTaken, passwordAttempt, passwordHolder,
    passwordWayIn, passkeyCount, phoneHolder, phoneTaken, POLICY_ERRORS,
    policyError, proveOwner, passkeyStepUp, setPassword, WRONG
  };
}
