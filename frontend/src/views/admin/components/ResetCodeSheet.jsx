import { Button } from '@shared/ui/controls.jsx'
import { useUI } from '@store/ui/useUI.js'

export function ResetCodeSheet({ name, email, code, expires, close }) {
  const toast = useUI(s => s.toast)
  const copy = () => { navigator.clipboard?.writeText(code).catch(() => {}); toast('Copied') }
  return (
    <>
      <h3>Reset code for {name}</h3>
      <div className="adm-lead">
        Give them this code. They choose “Sign in with password” → “Have a reset code from your admin?”, enter their name <b>{name}</b>{email && <> (or their sign-in e-mail <b>{email}</b>)</>}, the code and a new password. It works once, until {new Date(expires).toLocaleString()}, and will not be shown again.
      </div>
      <button className="adm-code" style={{ fontSize: 22, width: '100%', padding: '14px 0' }} onClick={copy} aria-label="copy code">
        {code}
      </button>
      <div style={{ height: 12 }} />
      <Button variant="primary" onClick={close}>Done</Button>
    </>
  )
}
