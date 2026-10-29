// Ways in: passkeys (and the one-time code that adds one on another device) and, on an instance
// that offers it, a name and password. The rules are the server's (api/password.js,
// api/passkeys-store.js); this only words them.
//
// Files inside components/ never import this barrel; only code outside components/ does:
//
//   import { openDeviceLinkRedeem } from '../components/auth'
export {
  MIN_PASSWORD, passwordOn, foldEmail, looksLikeEmail, passwordError,
  PasswordSignInSheet, openPasswordSignIn, PasswordRegisterForm, openPasswordRegister,
  ProveOwner, notReached, useAgainOnceReached,
  PasswordRow, PasswordSheet, EmailRow, EmailSheet,
} from './PasswordAuth.jsx'
export {
  passkeyError, usePasskeys, PasskeysRow, DeviceLinkRow, PasskeysSheet,
  DeviceLinkSheet, DeviceLinkRedeemSheet, openDeviceLinkRedeem,
} from './Passkeys.jsx'
