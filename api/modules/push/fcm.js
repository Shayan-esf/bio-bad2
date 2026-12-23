import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { envRaw } from '../../kernel/config.js';
import { fetchWithDeadline } from '../../kernel/http.js';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/firebase.messaging';

export function createFcm() {
  const file = envRaw('BIOPAD_FCM_CREDENTIALS');
  const account = file ? JSON.parse(readFileSync(file, 'utf8')) : null;
  if (!account) return null;
  const project = account.project_id;
  if (!/^[a-z0-9-]+$/.test(project || '') || !account.client_email || !account.private_key) {
    throw new Error('Invalid BioPad FCM service account');
  }
  let token;
  let expiresAt = 0;
  let refresh;
  async function accessToken() {
    if (Date.now() < expiresAt) return token;
    refresh ||= (async () => {
      const now = Math.floor(Date.now() / 1000);
      const encode = obj => Buffer.from(JSON.stringify(obj)).toString('base64url');
      const claim = encode({ iss: account.client_email, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 });
      const unsigned = encode({ alg: 'RS256', typ: 'JWT' }) + '.' + claim;
      const signature = createSign('RSA-SHA256').update(unsigned).sign(account.private_key, 'base64url');
      const res = await fetchWithDeadline(TOKEN_URL, {
        method: 'POST',
        body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: unsigned + '.' + signature }),
      }, 8000);
      if (!res.ok) throw new Error('FCM authorization failed: ' + res.status);
      const data = await res.json();
      token = data.access_token;
      expiresAt = Date.now() + Math.max(0, data.expires_in - 60) * 1000;
      return token;
    })().finally(() => { refresh = null; });
    return refresh;
  }
  return async (sub, payload, category) => {
    const bearer = await accessToken();
    const ttl = Math.max(0, Math.min(3600, Math.floor(((payload.expiresAt || Date.now() + 1800000) - Date.now()) / 1000)));
    if (!ttl) return false;
    const url = typeof payload.url === 'string' ? payload.url.replace(/^#/, '') : '/home';
    const copy = sub.prefs?.fa ? (payload.fa || payload) : (payload.en || payload);
    const send = () => fetchWithDeadline(`https://fcm.googleapis.com/v1/projects/${project}/messages:send`, {
      method: 'POST',
      headers: { authorization: 'Bearer ' + bearer, 'content-type': 'application/json' },
      body: JSON.stringify({ message: {
        token: sub.token,
        data: {
          account: String(sub.userId), category, tag: String(payload.tag).slice(0, 100),
          title: String(copy.title).slice(0, 150), body: String(copy.body).slice(0, 250),
          route: /^\/(?!\/)[a-zA-Z0-9/_?=&%.-]*$/.test(url) ? url : '/notifications',
        },
        android: { ttl: ttl + 's', priority: ['offers', 'return'].includes(category) ? 'normal' : 'high',
          ...(['offers', 'return'].includes(category) ? { collapse_key: category } : {}) },
      } }),
    }, 10000);
    let res = await send();
    if ([500, 503].includes(res.status) && !res.headers.get('retry-after') &&
        (!payload.expiresAt || payload.expiresAt > Date.now() + 2000)) {
      await new Promise(resolve => setTimeout(resolve, 1500));
      res = await send();
    }
    if (res.ok) return true;
    if (res.status === 401) expiresAt = 0;
    const failure = await res.json().catch(() => ({}));
    const code = failure.error?.details?.find(d => d.errorCode)?.errorCode;
    throw Object.assign(new Error('FCM send failed: ' + (code || res.status)), { deadToken: code === 'UNREGISTERED' });
  };
}
