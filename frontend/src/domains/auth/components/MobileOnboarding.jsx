// Mobile first launch: connect to the server pinned into this build, or keep local mode in an
// unpinned development build. See lib/sync/remote.js for the pairing flow.
import { useState, useRef, useEffect } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { askAddDeviceData } from '../sheets/device-data.jsx'
import { normalizeServerUrl } from '@domains/sync/lib/remote.js'
import { loadCfAccess, saveCfAccess } from '@shared/api/cf-access.js'
import { fieldError, isServerAddress, PAIR_RE } from '@shared/lib/validation/fields.js'
import { MOBILE, SERVER_URL } from '@app/lib/mobile.js'

// A plain http:// server works (#428), but whatever the app sends, the pairing code and then its
// token, crosses the network readable. Said once under the field, not in the way: on a home
// network that is often a fine trade. localhost is the phone itself and needs no warning.
export function plainHttp(raw) {
  const base = /^\s*http:\/\//i.test(String(raw || '')) ? normalizeServerUrl(raw) : null
  if (!base) return false
  const host = new URL(base).hostname
  return !/^(localhost|127\.\d+\.\d+\.\d+|\[::1\])$/i.test(host)
}

// `server`: the address the token is most likely for (the one being typed into ConnectSheet).
const openCfAccess = server => useUI.getState().openSheet(close => <CfAccessSheet close={close} server={server} />)

// A server behind Cloudflare Access (shared/api/cf-access.js): the service token that lets this phone
// through, entered before pairing because the pairing request has to get through as well. It is
// saved with the address of its server and only ever sent there, so the sheet asks for that
// address too and says it: a stored token shows the server it belongs to, not `server`.
export function CfAccessSheet({ close, server = '' }) {
  const fixedServer = MOBILE ? SERVER_URL : ''
  const [addr, setAddr] = useState(fixedServer || (typeof server === 'string' ? server : ''))
  const [clientId, setClientId] = useState('')
  const [clientSecret, setClientSecret] = useState('')
  const [had, setHad] = useState(false)
  const [busy, setBusy] = useState(false)
  const origin = fixedServer || normalizeServerUrl(addr)
  useEffect(() => {
    loadCfAccess().then(c => {
      if (!c || (fixedServer && c.origin !== fixedServer)) return
      setClientId(c.clientId); setClientSecret(c.clientSecret); setHad(true)
      if (c.origin && !fixedServer) setAddr(c.origin)
    })
  }, [])
  const save = async (id, secret) => {
    if (!!id.trim() !== !!secret.trim()) { useUI.getState().toast(t('Enter both the Client ID and the Client Secret')); return }
    if (id.trim() && !origin) { useUI.getState().toast(t('Enter the address of the server this token is for')); return }
    setBusy(true)
    try {
      const saved = await saveCfAccess({ clientId: id, clientSecret: secret, server: origin })
      close()
      useUI.getState().toast(saved ? t('Saved') : t('Removed'))
    } catch (e) { useUI.getState().toast(e.message || t('Could not save')) }
    finally { setBusy(false) }
  }
  return <>
    <h3>{t('Cloudflare Access')}</h3>
    <div className="muted small" style={{ marginBottom: 14 }}>
      {t('Only if your server is behind Cloudflare Access: the service token this phone sends with every request to it. Kept in this phone’s secure storage.')}
    </div>
    {!fixedServer && <input className="input" placeholder={t('Server address (e.g. gym.example.com)')} value={addr} aria-label={t('Server address (e.g. gym.example.com)')}
      onChange={e => setAddr(e.target.value)} autoCapitalize="none" autoCorrect="off" inputMode="url" />}
    {origin && <div className="dim small" role="note" style={{ marginTop: 8, lineHeight: 1.45, overflowWrap: 'anywhere' }}>
      {t('Sent only to {0}, never to another server.', new URL(origin).host)}
    </div>}
    <div style={{ height: 10 }} />
    <input className="input" placeholder="CF-Access-Client-Id" value={clientId}
      onChange={e => setClientId(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
    <div style={{ height: 10 }} />
    <input className="input" type="password" placeholder="CF-Access-Client-Secret" value={clientSecret}
      onChange={e => setClientSecret(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" />
    <div style={{ height: 12 }} />
    <Button variant="primary" onClick={() => save(clientId, clientSecret)} disabled={busy}>{t('Save')}</Button>
    {had && <>
      <div style={{ height: 10 }} />
      <Button icon="trash" onClick={() => save('', '')} disabled={busy}>{t('Remove')}</Button>
    </>}
  </>
}

// `again`: a phone whose server stopped accepting it (components/sync/ServerSync.jsx pairAgain) — the
// address it had is filled in when it still has one, so only the new code is left to type, and
// the sheet says that what the phone kept is merged, not replaced.
export function ConnectSheet({ close, initialUrl = '', again = false }) {
  const connectToServer = useStore(s => s.connectToServer)
  const fixedServer = MOBILE ? SERVER_URL : ''
  const [url, setUrl] = useState(fixedServer || initialUrl)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  // Why the last try failed, under the fields: a toast is gone in two seconds, too soon to read
  // "the server was reached but refused the app's request" and act on it (#329).
  const [error, setError] = useState('')
  const ref = useRef(null)
  const codeRef = useRef(null)
  useEffect(() => { setTimeout(() => (initialUrl ? codeRef : ref).current?.focus(), 250) }, [])
  const go = async () => {
    const addr = url.trim(), pair = code.trim().toUpperCase()
    if ((!fixedServer && !addr) || !pair) { useUI.getState().toast(fixedServer ? t('Enter the pairing code') : t('Enter your server address and the code')); return }
    // A mistyped host costs a connect that answers nothing useful, and a mistyped code costs the
    // five minutes it lives for — both are worth saying before the request goes out.
    if (!fixedServer && !isServerAddress(addr)) { setError(fieldError('url-bad')); return }
    if (!PAIR_RE.test(pair)) { setError(fieldError('pair-bad')); return }
    setBusy(true)
    setError('')
    try { await connectToServer(addr, pair, askAddDeviceData); close(); useUI.getState().toast(t('Connected')) }
    catch (e) { setError(e.message || t('Could not connect')) }
    finally { setBusy(false) }
  }
  return <>
    <h3>{again ? t('Pair again') : t('Connect to my server')}</h3>
    {fixedServer && <div className="muted small" style={{ marginBottom: 14 }}>
      {t('Open the BioPad site in your browser, create a mobile pairing code, then enter it here.')}
    </div>}
    {!fixedServer && <div className="muted small" style={{ marginBottom: 14 }}>
      {again
        ? t('Open Settings → Account → “Pair the mobile app” on your openGym site in a browser and enter the new code shown there. What this phone kept is merged into your account.')
        : t('Open Settings → Account → “Pair the mobile app” on the openGym site you’re already signed into, then enter its address and the code shown there.')}
    </div>}
    {!fixedServer && <input ref={ref} className="input" placeholder={t('Server address (e.g. gym.example.com)')} value={url}
      onChange={e => setUrl(e.target.value)} autoCapitalize="none" autoCorrect="off" inputMode="url" />}
    {!fixedServer && plainHttp(url) && <div className="dim small" role="note" style={{ marginTop: 8, lineHeight: 1.45 }}>
      {t('Plain http:// isn’t encrypted. Fine on your home network, but use https:// if your server is reachable from the internet.')}
    </div>}
    <div style={{ height: 10 }} />
    <input ref={codeRef} className="input" placeholder={t('Pairing code')} maxLength={8} value={code}
      onChange={e => setCode(e.target.value.toUpperCase())} style={{ letterSpacing: '.14em', fontWeight: 600, textAlign: 'center' }} />
    {error && <div className="small" role="alert" style={{ color: 'var(--red)', marginTop: 10, lineHeight: 1.45, overflowWrap: 'anywhere' }}>{error}</div>}
    <div style={{ height: 12 }} />
    <Button variant="primary" onClick={go} disabled={busy}>{busy ? t('Connecting…') : t('Connect')}</Button>
    <div style={{ height: 10 }} />
    <Button icon="key" onClick={() => openCfAccess(fixedServer || normalizeServerUrl(url) || '')} disabled={busy}>{t('Cloudflare Access')}</Button>
  </>
}

export default function MobileOnboarding() {
  const chooseLocalMode = useStore(s => s.chooseLocalMode)
  const fixedServer = MOBILE ? SERVER_URL : ''
  const head = <>
    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
      <img src="/biopod_mark.svg" alt="BioPad" style={{ width: 68, height: 68 }} />
    </div>
    <h1 style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-.028em', margin: '4px 0 4px' }}>بیو پاد · BioPad</h1>
  </>
  const wrap = { display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '78vh', textAlign: 'center' }
  return (
    <div className="narrow" style={wrap}>
      {head}
      {fixedServer ? <>
        <div className="muted" style={{ marginBottom: 12 }}>{t('BioPad server')}</div>
        <div dir="ltr" className="small" style={{ marginBottom: 24, fontWeight: 600 }}>{new URL(fixedServer).host}</div>
        <Button variant="primary" icon="cloud" onClick={() => useUI.getState().openSheet(close => <ConnectSheet close={close} initialUrl={fixedServer} />)}>{t('Connect to BioPad')}</Button>
        <div className="dim small" style={{ marginTop: 18, lineHeight: 1.5 }}>
          {t('Your account and app data will use this BioPad server. Enter a pairing code created from your signed-in account.')}
        </div>
        <div style={{ height: 18 }} />
        <Button icon="key" onClick={() => openCfAccess(fixedServer)}>{t('Connection settings')}</Button>
      </> : <>
      <div className="muted" style={{ marginBottom: 34 }}>{t('How do you want to use openGym?')}</div>
      <Button variant="primary" icon="lock" onClick={() => chooseLocalMode()}>{t('Use on this device')}</Button>
      <div style={{ height: 10 }} />
      <Button icon="cloud" onClick={() => useUI.getState().openSheet(close => <ConnectSheet close={close} />)}>{t('Connect to my server')}</Button>
      <div className="dim small" style={{ marginTop: 26, lineHeight: 1.5 }}>
        {t('Local keeps everything on this phone. Connecting syncs to your own openGym server instead. You can switch later in Settings.')}
      </div>
      <div style={{ height: 18 }} />
      <Button icon="gear" onClick={() => openCfAccess()}>{t('Connection settings')}</Button>
      </>}
    </div>
  )
}
