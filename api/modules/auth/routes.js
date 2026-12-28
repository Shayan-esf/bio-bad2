/* Passkey sign-up and sign-in, sign-out, mobile pairing, and the redeem half of a device link.
   Moved out of server.js unchanged; everything they close over arrives in the dependency bag. */

import crypto from 'node:crypto';
import {
  generateRegistrationOptions, verifyRegistrationResponse,
  generateAuthenticationOptions, verifyAuthenticationResponse
} from '@simplewebauthn/server';
import { verifyError } from '../../verify-error.js';
import { normalizePhone } from '../../password.js';
import { addPasskeyRecord, MAX_PASSKEYS } from '../../passkeys-store.js';
import { findDeviceLink, burnDeviceLink, dropDeviceLinks } from '../../device-link.js';

const LINK_INVALID = { error: 'that code is wrong, used or expired', code: 'link-invalid' };

export function authRoutes({
  db, json, readBody, audit, auditFail,
  readSession, sessionVersion, makeSession, sessionCookie, clearCookie,
  RP_NAME, RP_ID, ORIGIN, INVITE_ONLY, text, phoneTaken, b64uToBuf, publicUser,
  putChallenge, takeChallenge, claimFirstAdmin, isAdmin, saveDb,
  makePairCode, pairings, moreOptions, newPasskey, passkeyCount, LIMIT,
  addressPaused, strikeAddress, limitAddress
}) {
  return {
    'POST /api/register/options': async (req, res) => {
      const body = await readBody(req);
      const name = text(body.name).trim().slice(0, 40);
      if (!name) return json(res, 400, { error: 'name required' });
      const code = text(body.code).trim().toUpperCase();
      if (INVITE_ONLY && !db.invites.some(i => i.code === code && !i.usedBy && !i.revoked)) {
        // The rejected code itself is never recorded — a near-miss guess in the log is a liability.
        audit(req, 'auth.register.denied', { ok: false, name, msg: 'invite-rejected' });
        return json(res, 403, { error: 'a valid invite code is required', code: 'invite' });
      }
      const hasPhone = typeof body.phone === 'string' && body.phone.trim() !== '';
      const phone = hasPhone ? normalizePhone(body.phone) : null;
      if (hasPhone && !phone) return json(res, 400, { error: 'that is not a valid phone number', code: 'phone-invalid' });
      if (phone && phoneTaken(phone)) return json(res, 409, { error: 'another profile already uses this phone number', code: 'phone-taken' });
      const referralCode = text(body.referralCode).trim().toUpperCase();
      const uid = crypto.randomBytes(12).toString('base64url');
      const options = await generateRegistrationOptions({
        rpName: RP_NAME, rpID: RP_ID,
        userID: Buffer.from(uid), userName: name, userDisplayName: name,
        attestationType: 'none',
        authenticatorSelection: { residentKey: 'required', userVerification: 'preferred' },
        excludeCredentials: []
      });
      const cid = putChallenge({ kind: 'register', challenge: options.challenge, name, uid, code, ...(phone ? { phone } : {}), ...(referralCode ? { referralCode } : {}) });
      json(res, 200, { cid, options });
    },

    'POST /api/register/verify': async (req, res) => {
      const body = await readBody(req);
      const c = takeChallenge(body.cid);
      if (!c || c.kind !== 'register' || !c.uid) {
        auditFail(req, 'auth.register.fail', { ok: false, msg: 'challenge-expired' });
        return json(res, 400, { error: 'challenge expired, try again', code: 'challenge-expired' });
      }
      let verification;
      try {
        verification = await verifyRegistrationResponse({
          response: body.credential,
          expectedChallenge: c.challenge,
          expectedOrigin: ORIGIN,
          expectedRPID: RP_ID,
          requireUserVerification: false
        });
      } catch (e) {
        // e.message can echo attacker-supplied response fields, so only the reason code is kept.
        auditFail(req, 'auth.register.fail', { ok: false, name: c.name, msg: 'verify-error' });
        return json(res, 400, { error: verifyError(e, { rpId: RP_ID, origin: ORIGIN }) });
      }
      if (!verification.verified) {
        auditFail(req, 'auth.register.fail', { ok: false, name: c.name, msg: 'not-verified' });
        return json(res, 400, { error: 'not verified' });
      }
      const { credential } = verification.registrationInfo;
      if (db.creds.find(x => x.id === credential.id)) {
        audit(req, 'auth.register.fail', { ok: false, name: c.name, msg: 'credential-exists' });
        return json(res, 409, { error: 'credential already registered' });
      }
      // Re-check the invite at the last moment (it may have been used/revoked since options), then burn it.
      let invite = null;
      if (INVITE_ONLY) {
        invite = db.invites.find(i => i.code === c.code && !i.usedBy && !i.revoked);
        if (!invite) {
          audit(req, 'auth.register.fail', { ok: false, name: c.name, msg: 'invite-invalid' });
          return json(res, 403, { error: 'invite code is no longer valid, ask for a new one', code: 'invite' });
        }
      }
      const user = {
        id: c.uid,
        name: c.name,
        created: new Date().toISOString(),
        referralCode: 'REF' + crypto.randomBytes(3).toString('hex').toUpperCase(),
        referralTokens: 0,
        totalReferredCount: 0,
        ...(c.phone ? { phone: c.phone } : {})
      };
      if (invite) { user.invitedBy = invite.code; invite.usedBy = user.id; invite.usedAt = user.created; }
      if (c.referralCode) {
        const referrer = db.users.find(u => u.referralCode && u.referralCode.toUpperCase() === c.referralCode);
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
            referralCode: c.referralCode,
            ip,
            rewardGranted: rewardAllowed,
            createdAt: user.created,
            status: rewardAllowed ? 'completed' : 'rate_limited',
            discountApplied: false
          });
        }
      }
      claimFirstAdmin(req, user);
      db.users.push(user);
      db.creds.push({
        id: credential.id, userId: user.id,
        publicKey: Buffer.from(credential.publicKey).toString('base64url'),
        counter: credential.counter || 0,
        transports: body.credential?.response?.transports || [],
        // What Settings → Passkeys shows (#95); a passkey from before then has neither.
        created: user.created, lastUsed: user.created
      });
      saveDb();
      audit(req, 'auth.register.ok', { user, msg: invite ? invite.code : null });
      json(res, 200, { user: { id: user.id, name: user.name, phone: user.phone || null, admin: isAdmin(user) } }, { 'Set-Cookie': sessionCookie(user) });
    },

    'POST /api/login/options': async (req, res) => {
      const options = await generateAuthenticationOptions({
        rpID: RP_ID, userVerification: 'preferred', allowCredentials: []
      });
      const cid = putChallenge({ kind: 'login', challenge: options.challenge });
      json(res, 200, { cid, options });
    },

    'POST /api/login/verify': async (req, res) => {
      const body = await readBody(req);
      const c = takeChallenge(body.cid);
      if (c?.kind !== 'login') {
        auditFail(req, 'auth.login.fail', { ok: false, msg: 'challenge-expired' });
        return json(res, 400, { error: 'challenge expired, try again', code: 'challenge-expired' });
      }
      const cred = db.creds.find(x => x.id === body.credential?.id);
      if (!cred) {
        // No credential id goes in the log: it is a stable handle for one passkey, and recording it
        // would let an admin correlate an unknown device across attempts. Nothing here identifies
        // the caller beyond the timestamp (and the network, if AUDIT_IP is on).
        auditFail(req, 'auth.login.fail', { ok: false, msg: 'unknown-credential' });
        return json(res, 404, { error: 'unknown passkey, create a profile first', code: 'unknown-credential' });
      }
      let verification;
      try {
        verification = await verifyAuthenticationResponse({
          response: body.credential,
          expectedChallenge: c.challenge,
          expectedOrigin: ORIGIN,
          expectedRPID: RP_ID,
          requireUserVerification: false,
          credential: {
            id: cred.id,
            publicKey: b64uToBuf(cred.publicKey),
            counter: cred.counter,
            transports: cred.transports
          }
        });
      } catch (e) {
        auditFail(req, 'auth.login.fail', { ok: false, user: db.users.find(u => u.id === cred.userId), uid: cred.userId, msg: 'verify-error' });
        return json(res, 400, { error: verifyError(e, { rpId: RP_ID, origin: ORIGIN }) });
      }
      if (!verification.verified) {
        auditFail(req, 'auth.login.fail', { ok: false, user: db.users.find(u => u.id === cred.userId), uid: cred.userId, msg: 'not-verified' });
        return json(res, 400, { error: 'not verified' });
      }
      cred.counter = verification.authenticationInfo.newCounter;
      cred.lastUsed = new Date().toISOString();
      saveDb();
      const user = db.users.find(u => u.id === cred.userId);
      if (!user) {
        audit(req, 'auth.login.fail', { ok: false, uid: cred.userId, msg: 'user-missing' });
        return json(res, 500, { error: 'user missing' });
      }
      if (user.disabled) {
        audit(req, 'auth.login.fail', { ok: false, user, msg: 'account-disabled' });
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
      audit(req, 'auth.login.ok', { user });
      json(res, 200, { user: { id: user.id, name: user.name, admin: isAdmin(user) } }, { 'Set-Cookie': sessionCookie(user) });
    },

    // Reads the session purely so the sign-out can be recorded; the cookie is cleared either way.
    // A logout with no valid cookie is a no-op and isn't worth an entry.
    'POST /api/logout': async (req, res) => {
      const user = readSession(req);
      if (user) audit(req, 'auth.logout', { user });
      json(res, 200, { ok: true }, { 'Set-Cookie': clearCookie });
    },

    // "Sign out everywhere" — bumps this user's session version, which invalidates every cookie
    // ever issued for the account, on every device, including a copy someone else walked off with.
    // The caller's own cookie is cleared here too, so the browser doing it doesn't sit on a token
    // it no longer accepts. Passkeys are untouched: signing back in works immediately.
    'POST /api/logout/all': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      user.sv = sessionVersion(user) + 1;
      // An unredeemed pairing code is a session-in-waiting for this account; it goes too, and so
      // does an unused device link.
      for (const [k, v] of pairings) if (v.uid === user.id) pairings.delete(k);
      dropDeviceLinks(db, user.id);
      saveDb();
      audit(req, 'auth.logout.all', { user });
      json(res, 200, { ok: true }, { 'Set-Cookie': clearCookie });
    },

    // Mobile app pairing: called from an already signed-in browser tab (Settings → "Pair the
    // mobile app") to mint a short code the phone can redeem below.
    'POST /api/pair/create': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      // One live code per profile: the newest is the one on screen. Keeping every code minted
      // let one session grow this Map without limit for five minutes at a time.
      for (const [k, v] of pairings) if (v.uid === user.id) pairings.delete(k);
      const code = makePairCode();
      pairings.set(code, { uid: user.id, exp: Date.now() + 5 * 60000 });
      audit(req, 'auth.pair.create', { user });
      json(res, 200, { code });
    },

    // Called from the mobile app itself with the code shown in the browser. No session required —
    // the code IS the credential, one-shot and 5-minute-lived like a WebAuthn challenge.
    'POST /api/pair/redeem': async (req, res) => {
      const body = await readBody(req);
      const code = text(body.code).trim().toUpperCase();
      const p = pairings.get(code);
      if (p) pairings.delete(code);
      if (!p || p.exp < Date.now()) {
        auditFail(req, 'auth.pair.fail', { ok: false, msg: 'code-invalid' });
        return json(res, 400, { error: 'invalid or expired code', code: 'pair-invalid' });
      }
      const user = db.users.find(u => u.id === p.uid);
      if (!user || user.disabled) {
        audit(req, 'auth.pair.fail', { ok: false, uid: p.uid, msg: 'user-unavailable' });
        return json(res, 400, { error: 'invalid or expired code', code: 'pair-invalid' });
      }
      audit(req, 'auth.pair.ok', { user });
      json(res, 200, { token: makeSession(user), user: { id: user.id, name: user.name, admin: isAdmin(user) } });
    },

    // Redeeming, from the other device, which has no session: the code is the credential. Step one
    // checks it and hands back creation options for the profile it belongs to, and that profile's
    // name and id, so the screen can say where this device is being added — and tell it apart from
    // the profile this browser is signed in as by the id, since names are not unique and whoever
    // sends a code chooses the name of theirs. The id is the options' user handle anyway, so it
    // tells the holder of the code nothing new. It does not use the code up —
    // a passkey prompt dismissed by mistake can be tried again — and wrong codes pause the address.
    // Not CSRF-exempt: only the app's own origin can create a passkey for it anyway, and a code
    // redeemed from anywhere else is not one the owner meant to hand over.
    'POST /api/device-link/options': async (req, res) => {
      const body = await readBody(req);
      if (addressPaused(req, res, 'link')) return;
      const link = findDeviceLink(db, text(body.code));
      if (!link) {
        strikeAddress(req, 'link');
        audit(req, 'auth.link.fail', { ok: false, msg: 'link-invalid' });
        return json(res, 400, LINK_INVALID);
      }
      const user = db.users.find(u => u.id === link.userId);
      if (!user || user.disabled) {
        audit(req, 'auth.link.fail', { ok: false, uid: link.userId, msg: 'user-unavailable' });
        return json(res, 400, LINK_INVALID);
      }
      if (passkeyCount(user) >= MAX_PASSKEYS) return json(res, 409, LIMIT);
      const options = await moreOptions(user);
      const cid = putChallenge({ challenge: options.challenge, uid: user.id, kind: 'link', lh: link.h });
      json(res, 200, { cid, options, id: user.id, name: user.name });
    },

    // Step two: the new passkey is stored, the code is burned, and this device is signed in by the
    // passkey it just made — the same cookie a passkey sign-in sets. Of two requests racing with one
    // code, the first to finish wins and the other finds it gone.
    'POST /api/device-link/verify': async (req, res) => {
      const body = await readBody(req);
      if (addressPaused(req, res, 'link')) return;
      const code = text(body.code);
      const c = takeChallenge(text(body.cid));
      const link = findDeviceLink(db, code);
      if (!link) {
        strikeAddress(req, 'link');
        audit(req, 'auth.link.fail', { ok: false, msg: 'link-invalid' });
        return json(res, 400, LINK_INVALID);
      }
      if (!c || c.kind !== 'link' || c.lh !== link.h || c.uid !== link.userId) {
        audit(req, 'auth.link.fail', { ok: false, uid: link.userId, msg: 'challenge-expired' });
        return json(res, 400, { error: 'challenge expired, try again', code: 'challenge-expired' });
      }
      const owner = db.users.find(u => u.id === link.userId);
      const cred = await newPasskey(req, res, c, body, 'auth.link.fail', owner || { id: link.userId });
      if (!cred) return;
      // Everything above awaited: the code may have been used, replaced or dropped since (a sign-out
      // everywhere, a new password, a disable), and the profile may be gone or locked.
      const user = db.users.find(u => u.id === link.userId);
      if (findDeviceLink(db, code) !== link || !user || user.disabled) {
        audit(req, 'auth.link.fail', { ok: false, uid: link.userId, msg: 'link-invalid' });
        return json(res, 400, LINK_INVALID);
      }
      const added = addPasskeyRecord(db, user.id, cred);
      if (added.error) {
        audit(req, 'auth.link.fail', { ok: false, user, msg: added.code });
        return json(res, 409, { error: added.error, code: added.code });
      }
      added.row.lastUsed = added.row.created;
      burnDeviceLink(db, link);
      saveDb();
      audit(req, 'auth.link.ok', { user, msg: added.row.name || null });
      json(res, 200, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(user) });
    }
  };
}
