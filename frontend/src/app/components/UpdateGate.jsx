import { useEffect, useState } from 'react'
import { MOBILE, SERVER_URL, isAndroid } from '../lib/mobile.js'
import { compareSemver } from '../lib/update.js'

const GRACE = 3 * 24 * 60 * 60 * 1000
const STORAGE_KEY = 'biopad-release-policy'

export function updateStatus(policy, now = Date.now()) {
  if (!policy || !/^\d+\.\d+\.\d+$/.test(policy.version || '') ||
      !Number.isFinite(Date.parse(policy.releasedAt)) || compareSemver(policy.version, __APP_VERSION__) <= 0) return null
  try { if (new URL(policy.downloadUrl).protocol !== 'https:') return null } catch { return null }
  const remaining = Date.parse(policy.releasedAt) + GRACE - now
  return { ...policy, mandatory: remaining <= 0, days: Math.max(1, Math.ceil(remaining / 86400000)) }
}

export default function UpdateGate() {
  const [status, setStatus] = useState(null)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (!MOBILE) return
    let active = true
    let policy = null
    let offset = 0
    try { policy = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') } catch {}
    const show = () => { if (active) setStatus(updateStatus(policy, Date.now() + offset)) }
    const check = async () => {
      try {
        const response = await fetch(`${SERVER_URL}/api/version`, { cache: 'no-store' })
        if (!response.ok) throw new Error('version request failed')
        const data = await response.json()
        if (!active) return
        policy = data.update || null
        if (Number.isFinite(data.time)) offset = data.time - Date.now()
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(policy)) } catch {}
      } catch {}
      show()
    }
    let timer
    const resume = () => { if (document.visibilityState === 'visible') { setDismissed(false); check() } }
    isAndroid().then(android => {
      if (!android || !active) return
      show()
      check()
      timer = setInterval(check, 60 * 60 * 1000)
      document.addEventListener('visibilitychange', resume)
    })
    return () => { active = false; clearInterval(timer); document.removeEventListener('visibilitychange', resume) }
  }, [])

  if (!status || (dismissed && !status.mandatory)) return null
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="update-title" dir="rtl" style={{ position: 'fixed', inset: 0, zIndex: 2147483647, background: 'rgba(0,0,0,.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: 'var(--bg, #fff)', color: 'var(--label, #111)', borderRadius: 20, padding: 24, width: '100%', maxWidth: 380, textAlign: 'center' }}>
        <h2 id="update-title">به‌روزرسانی برنامه</h2>
        <p>{status.mandatory ? 'مهلت استفاده از این نسخه به پایان رسیده است. برای ادامه، نسخه جدید را دانلود و نصب کنید.' : `نسخه جدید ${status.version} منتشر شده است. این نسخه تا ${status.days} روز دیگر منقضی می‌شود؛ لطفاً برنامه را به‌روزرسانی کنید.`}</p>
        <a href={status.downloadUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'block', background: '#1677ff', color: '#fff', borderRadius: 12, padding: 14, marginTop: 20, textDecoration: 'none' }}>دانلود نسخه جدید</a>
        {!status.mandatory && <button type="button" onClick={() => setDismissed(true)} style={{ border: 0, background: 'transparent', color: 'inherit', padding: 14 }}>بعداً</button>}
      </div>
    </div>
  )
}
