/* Passkeys beyond the first: what a profile's passkey list means for the ways it can be opened,
   the registration ceremony that adds one, and the answers its routes give when there is nothing
   signed in or the list is full. Moved out of server.js unchanged. */
import { generateRegistrationOptions, verifyRegistrationResponse } from '@simplewebauthn/server';
import { MAX_PASSKEYS, listPasskeys } from '../../../passkeys-store.js';
import { verifyError } from '../../../verify-error.js';

export function createPasskeyHelpers({
  ORIGIN, RP_ID, RP_NAME, audit, db,
  json, passwordWayIn
}) {
  /* ---------- more than one passkey, and one-time device links (#95) ---------- */
  // A passkey lives where it was made — Windows Hello on one PC, one phone's keychain, one security
  // key — so a profile that only had the passkey it was created with could not be reached from a
  // second device, and "Create profile" there made a new, empty one. Two ways to add another:
  //
  //   Settings → Passkeys → Add: a registration ceremony in the signed-in browser, for any other
  //   authenticator it can reach — a security key, a password manager, a phone through the
  //   browser's own QR prompt.
  //
  //   A device link: the signed-in device shows a one-time code (device-link.js), and the other
  //   device redeems it by creating a passkey of its own, which is what then signs it in. The code
  //   never opens a session by itself: whoever redeems it leaves a passkey on the profile, listed
  //   in Settings where the owner sees it and can remove it.
  //
  // Either way the new passkey is a way into the profile that outlives "sign out everywhere", so
  // both ask for the proof a first password does (proveOwner). So does removing one: a stolen
  // cookie must not choose which of the owner's passkeys is left. Removing one never leaves a
  // profile without a way in: its last passkey stays unless a password can sign in instead.
  //
  // Sessions are not tied to the passkey that opened them — a session is `uid:expiry:version`,
  // nothing more — so removing a passkey stops it signing in again but does not end a session it
  // already opened. "Sign out everywhere" does that, and Settings says so where a passkey is removed.
  const passkeyState = u => {
    const passkeys = listPasskeys(db, u.id);
    // `password`: whether the password can confirm an addition or a removal (proveOwner) — only
    // while password sign-in is on. `lastWayIn`: whether removing any one passkey would be refused.
    return { passkeys, password: passwordWayIn(u), lastWayIn: passkeys.length + (passwordWayIn(u) ? 1 : 0) <= 1 };
  };
  const LIMIT = { error: `a profile can have at most ${MAX_PASSKEYS} passkeys`, code: 'passkey-limit' };
  const notSignedIn = res => json(res, 401, { error: 'not signed in' });

  // Creation options for another passkey of `user`. The user handle is the profile's id, exactly as
  // at sign-up, so an authenticator files the new passkey under the same account; the passkeys the
  // profile has already are excluded, so an authenticator that holds one of them says so instead of
  // making a second.
  const moreOptions = user => generateRegistrationOptions({
    rpName: RP_NAME, rpID: RP_ID,
    userID: Buffer.from(user.id), userName: user.name, userDisplayName: user.name,
    attestationType: 'none',
    authenticatorSelection: { residentKey: 'required', userVerification: 'preferred' },
    excludeCredentials: db.creds.filter(c => c.userId === user.id).map(c => ({ id: c.id, transports: c.transports || [] }))
  });

  // The second half of either ceremony: the new passkey as a db.creds row, or null once the
  // refusal has been answered and audited as `ev`.
  async function newPasskey(req, res, c, body, ev, user) {
    let verification;
    try {
      verification = await verifyRegistrationResponse({
        response: body.credential, expectedChallenge: c.challenge, expectedOrigin: ORIGIN, expectedRPID: RP_ID,
        requireUserVerification: false
      });
    } catch (e) {
      // e.message can echo attacker-supplied response fields, so only the reason code is kept.
      audit(req, ev, { ok: false, user, msg: 'verify-error' });
      json(res, 400, { error: verifyError(e, { rpId: RP_ID, origin: ORIGIN }) });
      return null;
    }
    if (!verification.verified) {
      audit(req, ev, { ok: false, user, msg: 'not-verified' });
      json(res, 400, { error: 'not verified' });
      return null;
    }
    const { credential } = verification.registrationInfo;
    return {
      id: credential.id,
      publicKey: Buffer.from(credential.publicKey).toString('base64url'),
      counter: credential.counter || 0,
      transports: body.credential?.response?.transports,
      name: body.name
    };
  }

  return {
    passkeyState, LIMIT, notSignedIn, moreOptions, newPasskey
  };
}
