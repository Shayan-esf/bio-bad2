import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../lib/i18n/i18n.js'

export default function HealthSyncBanner({
  lastSyncAt,
  isConnected = true,
  onSync,
  onOpenSettings,
  syncing = false
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const timeStr = lastSyncAt
    ? `${String(new Date(lastSyncAt).getHours()).padStart(2, '0')}:${String(new Date(lastSyncAt).getMinutes()).padStart(2, '0')}`
    : null

  return (
    <div className="flex items-center justify-between p-3 mb-4 rounded-2xl bg-[var(--surface-2)]/80 border border-[var(--border)] text-start">
      <div className="flex items-center gap-2.5">
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
          isConnected ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/15 text-amber-500'
        }`}>
          <Icon name={isConnected ? 'sensors' : 'warning'} style={{ fontSize: 16 }} />
        </div>
        <div>
          <span className="text-[12.5px] font-bold text-[var(--label)] block">
            {isConnected
              ? (isFa ? 'پایشگر و ساعت هوشمند متصل است' : 'Wearable Sensor Connected')
              : (isFa ? 'پایشگر متصل نیست' : 'No Sensor Connected')}
          </span>
          <span className="text-[10.5px] text-[var(--label-2)] block">
            {timeStr
              ? (isFa ? `آخرین دریافت داده: ${toPersianDigits(timeStr)}` : `Last update: ${timeStr}`)
              : (isFa ? 'جهت همگام‌سازی ضربه بزنید' : 'Tap to synchronize telemetry')}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onSync}
          disabled={syncing}
          className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold flex items-center gap-1 transition-all active:scale-95 disabled:opacity-50"
        >
          <Icon name="history" className={syncing ? 'animate-spin' : ''} style={{ fontSize: 12 }} />
          <span>{syncing ? (isFa ? 'دریافت...' : 'Syncing...') : (isFa ? 'سینک' : 'Sync')}</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="w-7 h-7 rounded-lg bg-[var(--surface-3)] text-[var(--label-2)] flex items-center justify-center hover:text-[var(--label)]"
          title={isFa ? 'تنظیمات' : 'Settings'}
        >
          <Icon name="gear" style={{ fontSize: 14 }} />
        </button>
      </div>
    </div>
  )
}
