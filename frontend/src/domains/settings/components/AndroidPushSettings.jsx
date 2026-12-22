import { useState, useSyncExternalStore } from 'react'
import { useStore } from '@store/core/useStore.js'
import { Section, Switch } from '@shared/ui/controls.jsx'
import { SettingsOptionRow } from './SettingsIllustration.jsx'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { ensureNotifyPermission } from '@app/lib/mobile.js'
import { AndroidPush, androidPushEnabled, setAndroidPushEnabled, getAndroidPushStatus, pushDefaults, subscribeAndroidPush, syncAndroidPush, testAndroidPush } from '@app/lib/android-push.js'

export default function AndroidPushSettings({ S, update, toast }) {
  const fa = baseLang(getLang()) === 'fa'
  const label = (persian, english) => fa ? persian : english
  const account = useStore(s => s.user?.id)
  const status = useSyncExternalStore(subscribeAndroidPush, getAndroidPushStatus)
  const [busy, setBusy] = useState(false)
  const prefs = { ...pushDefaults, ...S.androidPush, enabled: androidPushEnabled(account) }
  const setPrefs = patch => update(s => { s.androidPush = { ...pushDefaults, ...s.androidPush, ...patch } })
  const toggle = async value => {
    setBusy(true)
    try {
      if (value) await ensureNotifyPermission()
      setAndroidPushEnabled(account, value)
      await syncAndroidPush(account, prefs, fa)
    } catch {
      toast?.(label('ذخیره تنظیمات اعلان ممکن نشد.', 'Could not save notification settings.'))
    } finally { setBusy(false) }
  }
  const test = async () => {
    setBusy(true)
    try {
      await testAndroidPush()
      toast?.(label('ارسال آزمایشی پذیرفته شد. اعلان‌های گوشی را بررسی کن.', 'Test accepted. Check your notification tray.'))
    } catch (error) {
      toast?.(error.status === 429
        ? label('برای آزمون دوباره ۳۰ ثانیه صبر کن.', 'Wait 30 seconds to test again.')
        : label('آزمون ارسال نشد. اتصال را بررسی کن.', 'The test could not be sent. Check the connection.'))
    } finally { setBusy(false) }
  }
  const descriptions = {
    checking: label('در حال بررسی اتصال این دستگاه', 'Checking this device'),
    connected: label('این گوشی آماده دریافت اعلان‌های بیوپاد است.', 'This phone is ready to receive BioPad push.'),
    off: label('دریافت اعلان‌های سرور خاموش است.', 'Server push is off.'),
    permission: label('اعلان بیوپاد در تنظیمات اندروید مسدود است.', 'BioPad notifications are blocked in Android settings.'),
    error: label('اتصال به سرویس اعلان برقرار نشد.', 'Could not connect to push service.'),
    unconfigured: label('سرویس پوش برای این نسخه یا سرور هنوز تنظیم نشده است.', 'Push is unavailable on this build or server.'),
    'signed-out': label('برای اعلان‌های حساب وارد بیوپاد شو.', 'Sign in for account notifications.'),
  }
  const categories = [
    ['service', 'coach-service', label('مربی و عضویت باشگاه', 'Coaching and gym membership')],
    ['announcements', 'updates', label('اطلاعیه‌های مهم و اختلال سرویس', 'Important notices and service outages')],
    ['offers', 'referral', label('پیشنهادهای ویژه بیوپاد', 'Special offers from BioPad')],
    ['return', 'history', label('یادآوری بازگشت پس از ۷ روز', 'Return reminder after 7 days away')],
  ]
  return (
    <Section className="[--acc:#2563eb]" title={label('پوش گوشی', 'Phone push')} footer={label('پیشنهاد و یادآوری بازگشت باهم حداکثر هفته‌ای یک اعلان دارند.', 'Offers and return reminders share a limit of one per week.')}>
      <SettingsOptionRow illustration="reminders" title={label('دریافت روی این گوشی', 'Receive on this phone')} subtitle={descriptions[status]}>
        <Switch checked={prefs.enabled} onChange={toggle} disabled={busy || !account} aria-label={label('دریافت پوش گوشی', 'Receive phone push')} />
      </SettingsOptionRow>
      {prefs.enabled && categories.map(([id, illustration, title]) => (
        <SettingsOptionRow key={id} illustration={illustration} title={title}>
          <Switch checked={prefs[id]} onChange={value => setPrefs({ [id]: value })} aria-label={title} />
        </SettingsOptionRow>
      ))}
      <SettingsOptionRow illustration="silent-alerts" title={label('ساعت سکوت اعلان‌ها', 'Notification quiet hours')}>
        <Switch checked={prefs.quiet} onChange={value => setPrefs({ quiet: value })} aria-label={label('ساعت سکوت', 'Quiet hours')} />
      </SettingsOptionRow>
      {prefs.quiet && <SettingsOptionRow illustration="clock" title={label('بازه سکوت', 'Quiet period')}>
        <div className="flex flex-wrap gap-2" dir="ltr">
          <input className="timef" type="time" aria-label={label('شروع سکوت', 'Quiet hours start')} value={prefs.from} onChange={e => e.target.value && setPrefs({ from: e.target.value })} />
          <input className="timef" type="time" aria-label={label('پایان سکوت', 'Quiet hours end')} value={prefs.to} onChange={e => e.target.value && setPrefs({ to: e.target.value })} />
        </div>
      </SettingsOptionRow>}
      <div className="flex flex-wrap gap-2 px-3 py-3" aria-live="polite">
        <button type="button" className="btn min-h-11" onClick={() => AndroidPush.systemSettings().catch(() => {})}>
          {label('تنظیمات اندروید', 'Android settings')}
        </button>
        {status === 'connected' && <button type="button" className="btn min-h-11" disabled={busy} onClick={test}>
          {label('ارسال آزمایشی', 'Send test')}
        </button>}
        {['error', 'unconfigured'].includes(status) && account && <button type="button" className="btn min-h-11" onClick={() => syncAndroidPush(account, prefs, fa)}>
          {label('بررسی دوباره', 'Retry connection')}
        </button>}
      </div>
    </Section>
  )
}
