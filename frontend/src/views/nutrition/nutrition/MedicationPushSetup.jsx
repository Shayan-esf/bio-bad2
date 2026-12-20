import { t } from '@shared/lib/i18n/i18n.js'
import { useState } from 'react'
import { AndroidPush, getAndroidPushStatus, isAndroidPush, setAndroidPushEnabled, syncAndroidPush } from '@app/lib/android-push.js'
import { ensureNotifyPermission, MOBILE } from '@app/lib/mobile.js'
import { enablePush, pushPermission, pushSupported, syncPushSubscription } from '@app/lib/push.js'

export default function MedicationPushSetup({ account, preferences, isFa }) {
  const [status, setStatus] = useState('')
  const android = isAndroidPush()
  const supported = android || (!MOBILE && pushSupported())
  const tr = (fa, en) => (isFa ? fa : en)

  async function connect() {
    setStatus('busy')
    try {
      if (android) {
        const device = await AndroidPush.status()
        if (!device.medicationReminders) { setStatus('update'); return }
        await ensureNotifyPermission()
        setAndroidPushEnabled(account, true)
        await syncAndroidPush(account, preferences, isFa)
        if (getAndroidPushStatus() !== 'connected') throw new Error('Push connection failed')
      } else if (pushPermission() !== 'granted' || !(await syncPushSubscription())) {
        await enablePush()
      }
      setStatus('connected')
    } catch { setStatus('error') }
  }

  return (
    <div className="rounded-xl bg-[var(--surface-2)] p-2.5 text-xs text-[var(--label-2)]" aria-live="polite">
      {supported && status !== 'connected' && status !== 'update' && (
        <button type="button" className="btn min-h-11" disabled={status === 'busy'} onClick={connect}>
          {t("Connect push on this device")}
        </button>
      )}
      {!supported && <p className="m-0">{t("Use the Android app or a browser that supports Web Push.")}</p>}
      {status === 'update' && <p className="m-0">{t("Update the Android app to receive medication reminders.")}</p>}
      {status === 'connected' && <p className="m-0">{t("Push is connected on this device.")}</p>}
      {status === 'error' && <p className="mt-1">{t("Could not connect push. Check notification permission and server connectivity.")}</p>}
    </div>
  )
}
