/* The password way in: sign-in, sign-up, and the admin-issued reset. Absent entirely while
   PASSWORD_LOGIN is off, exactly as they were when they lived in passwordRoutes. Moved out of
   server.js unchanged; everything they close over arrives in the dependency bag. */

import crypto from 'node:crypto';
import {
  hashPassword, needsRehash, passwordProblem, nameKey, BusyError,
  makeResetCode, hashResetCode, resetCodeMatches, RESET_TTL_MS,
  normalizeEmail, normalizePhone
} from '../../password.js';
import { dropDeviceLinks } from '../../device-link.js';

export function passwordRoutes({
  db, json, readBody, audit, saveDb, sessionVersion, sessionCookie, makeSession, publicUser, isAdmin, requireAdmin,
  WRONG, passwordAttempt, loginTarget, hasPassword, setPassword, nameTaken, policyError,
  ACCOUNT_FAILS, acctKey, INVITE_ONLY, text, addressPaused, strikeAddress, EMAIL_ERRORS,
  emailTaken, phoneTaken, claimFirstAdmin, pairings, presence, limitAddress
}) {
  const passwordSignIn = async (req, res, mobile = false) => {
      const body = await readBody(req);
      const target = loginTarget(body);
      const pw = typeof body.password === 'string' ? body.password : '';
      if (!target || !pw) return json(res, 400, { error: 'name and password required', code: 'missing' });
      const check = passwordAttempt(req, res, target.key);
      if (!check) return;
      const { user } = target;
      const rec = user?.pw;
      if (!(await check.verify(pw, rec?.h))) {
        check.failed(user, 'bad-password', target.email ? 'unknown-email' : 'unknown-name');
        return json(res, 401, WRONG);
      }
      const still = () => hasPassword(user) && user.pw === rec && target.resolve() === user;
      if (!still()) {
        check.void();
        return json(res, 401, WRONG);
      }
      if (user.disabled) {
        check.void();
        audit(req, 'auth.password.fail', { ok: false, user, msg: 'account-disabled' });
        return json(res, 403, {
          error: 'this account has been disabled',
          code: 'account_disabled',
          disabled: true,
          banned: true,
          reason: user.banReason || '',
          banDate: user.banDate || null,
          bannedBy: user.bannedBy || null,
          userName: user.name
        });
      }
      check.ok();
      if (needsRehash(rec.h)) {
        try {
          const h = await hashPassword(pw);
          if (still()) { rec.h = h; saveDb(); }
        } catch (e) { if (!(e instanceof BusyError)) throw e; }
        if (!still()) return json(res, 401, WRONG);
      }
      audit(req, 'auth.password.ok', { user, ...(mobile ? { msg: 'mobile' } : {}) });
      if (mobile) return json(res, 200, { token: makeSession(user), user: publicUser(user) });
      json(res, 200, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(user) });
  };
  return {
    'POST /api/login/password': (req, res) => passwordSignIn(req, res),
    // A native shell has no access to the web session cookie jar. Authenticate with the same
    // password, then return the regular signed session token for Authorization: Bearer.
    'POST /api/login/password/mobile': (req, res) => passwordSignIn(req, res, true),

    // For browsers that cannot make a passkey at all: plain http on a LAN address, some Firefox
    // setups. Same invite rules as /api/register/*, checked again and burned after the hash.
    'POST /api/register/password': async (req, res) => {
      const body = await readBody(req);
      const name = text(body.name).trim().slice(0, 40);
      if (!name) return json(res, 400, { error: 'name required', code: 'missing' });
      const code = text(body.code).trim().toUpperCase();
      const invite = () => db.invites.find(i => i.code === code && !i.usedBy && !i.revoked);
      if (INVITE_ONLY && addressPaused(req, res, 'signup')) return;
      if (INVITE_ONLY && !invite()) {
        audit(req, 'auth.register.denied', { ok: false, name, msg: 'invite-rejected' });
        strikeAddress(req, 'signup');
        return json(res, 403, { error: 'a valid invite code is required', code: 'invite' });
      }
      const problem = passwordProblem(body.password, name);
      if (problem) return policyError(res, problem);
      const taken = () => json(res, 409, { error: 'another profile already signs in with this name', code: 'name-taken' });
      if (nameTaken(name)) return taken();
      // An e-mail is optional here. One already in use counts against the address, the way it
      // does in Settings: this route needs no session, so it is the cheaper place to ask. Whether
      // it is in use is only answered after the hash and the invite check that follows it, so on
      // an invite-only instance nobody without a valid code learns anything about addresses.
      const hasEmail = typeof body.email === 'string' && body.email.trim() !== '';
      const email = hasEmail ? normalizeEmail(body.email) : null;
      if (hasEmail && !email) return json(res, 400, EMAIL_ERRORS.invalid);
      const emailRefused = () => {
        strikeAddress(req, 'email');
        audit(req, 'auth.register.fail', { ok: false, name, msg: 'email-taken' });
        return json(res, 409, EMAIL_ERRORS.taken);
      };
      if (email && addressPaused(req, res, 'email')) return;
      const hasPhone = typeof body.phone === 'string' && body.phone.trim() !== '';
      const phone = hasPhone ? normalizePhone(body.phone) : null;
      if (hasPhone && !phone) return json(res, 400, { error: 'that is not a valid phone number', code: 'phone-invalid' });
      const phoneRefused = () => {
        strikeAddress(req, 'signup');
        audit(req, 'auth.register.fail', { ok: false, name, msg: 'phone-taken' });
        return json(res, 409, { error: 'another profile already uses this phone number', code: 'phone-taken' });
      };
      if (phone && phoneTaken(phone)) return phoneRefused();
      const h = await hashPassword(body.password);
      let inv = null;
      if (INVITE_ONLY) {
        inv = invite();
        if (!inv) {
          audit(req, 'auth.register.fail', { ok: false, name, msg: 'invite-invalid' });
          return json(res, 403, { error: 'invite code is no longer valid, ask for a new one', code: 'invite' });
        }
      }
      if (nameTaken(name)) return taken();
      // No await from here to the push: nothing can take the address between this check and it.
      if (email && emailTaken(email)) return emailRefused();
      if (phone && phoneTaken(phone)) return phoneRefused();
      const created = new Date().toISOString();
      const user = {
        id: crypto.randomBytes(12).toString('base64url'),
        name,
        created,
        pw: { h, set: created },
        referralCode: 'REF' + crypto.randomBytes(3).toString('hex').toUpperCase(),
        referralTokens: 0,
        totalReferredCount: 0,
        ...(email ? { email } : {}),
        ...(phone ? { phone } : {})
      };
      if (inv) { user.invitedBy = inv.code; inv.usedBy = user.id; inv.usedAt = created; }
      const refCode = typeof body.referralCode === 'string' ? body.referralCode.trim().toUpperCase() : '';
      if (refCode) {
        const referrer = db.users.find(u => u.referralCode && u.referralCode.toUpperCase() === refCode);
        if (referrer && referrer.id !== user.id) {
          const ip = typeof limitAddress === 'function' ? limitAddress(req) : (req.socket?.remoteAddress || 'unknown');
          const cutoff = Date.now() - 86400000;
          const recentFromIp = (db.referrals || []).filter(r => r.referrerId === referrer.id && r.ip === ip && Date.parse(r.createdAt) >= cutoff).length;
          const rewardAllowed = recentFromIp < 2;
          user.referredBy = referrer.id;
          if (rewardAllowed) {
            user.referralDiscountAvailable = true;
            referrer.referralTokens = (referrer.referralTokens || 0) + 1;
            referrer.totalReferredCount = (referrer.totalReferredCount || 0) + 1;
          }
          db.referrals = db.referrals || [];
          db.referrals.push({
            id: 'ref_' + crypto.randomBytes(6).toString('hex'),
            referrerId: referrer.id,
            referredUserId: user.id,
            referralCode: refCode,
            ip,
            rewardGranted: rewardAllowed,
            createdAt: created,
            status: rewardAllowed ? 'completed' : 'rate_limited',
            discountApplied: false
          });
        }
      }
      claimFirstAdmin(req, user);
      db.users.push(user);
      saveDb();
      audit(req, 'auth.register.ok', { user, msg: inv ? inv.code + ' · password' : 'password' });
      json(res, 200, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(user) });
    },

    // An admin hands out a one-time code; the person redeems it below with a password of their
    // choosing. Issuing it ends the old password and every session of the account at once: a
    // reset is asked for when access is lost or in doubt, and a password someone else may know
    // should not keep working for the day the code is valid. Passkeys are left alone. The code is
    // shown once and stored only as a hash. Admin accounts are refused, as they are by disable —
    // one admin must not be able to take over another's login.
    'POST /api/admin/user/password-reset': async (req, res) => {
      const admin = requireAdmin(req, res, 'users', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const u = db.users.find(x => x.id === body.id);
      if (!u) return json(res, 404, { error: 'no such user' });
      if (isAdmin(u)) return json(res, 400, { error: 'an admin sets their own password in Settings' });
      if (nameTaken(u.name, u.id)) return json(res, 409, { error: 'another profile already signs in with this name', code: 'name-taken' });
      const code = makeResetCode();
      delete u.pw;
      u.pwReset = { h: hashResetCode(code), exp: Date.now() + RESET_TTL_MS, by: admin.id };
      u.sv = sessionVersion(u) + 1;
      for (const [k, v] of pairings) if (v.uid === u.id) pairings.delete(k);
      dropDeviceLinks(db, u.id);
      presence.delete(u.id);
      saveDb();
      audit(req, 'admin.password.reset', { user: admin, target: u });
      json(res, 200, { ok: true, name: u.name, code, expires: u.pwReset.exp });
    },

    'POST /api/login/password-reset': async (req, res) => {
      const body = await readBody(req);
      // The name or the e-mail, in the same fields sign-in takes them (loginTarget).
      const k = nameKey(text(body.identifier ?? body.name ?? body.email).slice(0, 300));
      const code = text(body.code).slice(0, 64);
      if (!k || !code) return json(res, 400, { error: 'name and code required', code: 'missing' });
      // Wrong codes count against the address only. A per-name pause would add nothing against a
      // 60-bit code that lives a day, and would let anyone who knows the name keep the real code
      // refused for that whole day — after the reset has already removed the old password.
      if (addressPaused(req, res, 'password')) return;
      const find = () => db.users.find(u => u.pwReset && (nameKey(u.name) === k || u.email === k) && resetCodeMatches(code, u.pwReset)) || null;
      const user = find();
      const invalid = () => json(res, 400, { error: 'that reset code is wrong or has expired', code: 'reset-invalid' });
      const taken = () => json(res, 409, { error: 'another profile already signs in with this name', code: 'name-taken' });
      if (!user) {
        strikeAddress(req, 'password');
        audit(req, 'auth.password.reset', { ok: false, msg: 'reset-invalid' });
        return invalid();
      }
      if (user.disabled) {
        audit(req, 'auth.password.reset', { ok: false, user, msg: 'account-disabled' });
        return json(res, 403, { error: 'this account has been disabled', code: 'disabled' });
      }
      // The code is good and stays good until a password is actually set with it.
      const problem = passwordProblem(body.next, user.name);
      if (problem) return policyError(res, problem);
      if (nameTaken(user.name, user.id)) return taken();
      const h = await hashPassword(body.next);
      // Single use: a second request that raced this one through the hash finds the code gone.
      if (find() !== user) return invalid();
      if (nameTaken(user.name, user.id)) return taken();
      setPassword(user, h);
      ACCOUNT_FAILS.clear(acctKey(user));
      saveDb();
      audit(req, 'auth.password.reset', { user });
      json(res, 200, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(user) });
    }
  };
}
