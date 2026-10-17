import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import SyncBeacon3dSvg from '../../components/SyncBeacon3dSvg.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'

export default function HealthSyncCard({
  statusInfo = { status: 'available', granted: true },
  healthConfig = { on: true, at: Date.now() },
  onOpenSettings,
  onManualSync,
  syncing = false,
  onClick
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isConnected = statusInfo?.status === 'available' && healthConfig?.on
  const lastSyncDate = healthConfig?.at ? new Date(healthConfig.at) : null
  const lastSyncStr = lastSyncDate
    ? `${String(lastSyncDate.getHours()).padStart(2, '0')}:${String(lastSyncDate.getMinutes()).padStart(2, '0')}`
    : null

  const handleCardClick = () => {
    if (onClick) onClick()
    else if (onOpenSettings) onOpenSettings()
  }

  return (
    <div
      className="card emerald"
      data-tone="emerald"
      onClick={handleCardClick}
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      {/* 1. Header Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <CardIcon name="sensors" tone="emerald" size="md" />
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <h3
                style={{
                  margin: 0,
                  fontSize: 15,
                  fontWeight: 800,
                  color: 'var(--label)',
                  letterSpacing: '-0.02em',
                }}
              >
                {isFa ? 'پایشگر و اتصال Health Connect' : 'Health Connect Hub'}
              </h3>
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                  isConnected
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                }`}
              >
                {isConnected
                  ? (isFa ? 'متصل و فعال' : 'Connected')
                  : (isFa ? 'اقدام لازم' : 'Action needed')}
              </span>
            </div>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isFa
                ? 'جریان تله‌متری خودکار ساعت هوشمند و سنسورهای زیستی'
                : 'Wearable sensor telemetry stream'}
            </div>
          </div>
        </div>

        {/* Standard Icon Details Button */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            if (onOpenSettings) onOpenSettings()
            else if (onClick) onClick()
          }}
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title={isFa ? 'مدیریت و تنظیمات اتصال' : 'Manage connection'}
          aria-label={isFa ? 'مدیریت و تنظیمات اتصال' : 'Manage connection'}
        >
          <Icon name="chevronRight" style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. Primary Metric & Health Insight Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          margin: '4px 0 12px',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: 28,
                fontWeight: 900,
                color: 'var(--label)',
                letterSpacing: '-0.03em',
                lineHeight: 1.1,
              }}
            >
              {isConnected ? (isFa ? 'همگام‌سازی پیوسته' : 'Active Telemetry') : (isFa ? 'اتصال قطع است' : 'Disconnected')}
            </span>
          </div>

          <div
            style={{
              marginTop: 6,
              fontSize: 12.5,
              fontWeight: 500,
              color: 'var(--label-2)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {isConnected
              ? (isFa ? 'جریان داده‌های زیستی ساعت هوشمند فعال و پایدار است' : 'Biometric data stream is live and active')
              : (isFa ? 'اتصال برای دریافت خودکار داده‌ها غیرفعال است' : 'Telemetry disabled; tap to connect')}
          </div>
        </div>

        <SyncBeacon3dSvg connected={isConnected} syncing={syncing} activeSensors={6} label={isFa ? 'سنسور' : 'Sensors'} size={86} />
      </div>

      {/* 3. Footer Action & Status Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 10,
          borderTop: '1px solid var(--border)',
        }}
      >
        <div style={{ fontSize: 11.5, color: 'var(--label-2)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
          <span>
            {lastSyncStr
              ? (isFa ? `آخرین دریافت: ساعت ${toPersianDigits(lastSyncStr)}` : `Last sync: ${lastSyncStr}`)
              : (isFa ? 'هنوز داده‌ای همگام نشده' : 'No sync recorded')}
          </span>
        </div>

        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            if (onManualSync) onManualSync()
          }}
          disabled={syncing}
          className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-[11.5px] font-bold flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
        >
          <Icon name="history" className={syncing ? 'animate-spin' : ''} style={{ fontSize: 13 }} />
          <span>{syncing ? (isFa ? 'در حال دریافت...' : 'Syncing...') : (isFa ? 'همگام‌سازی فوری' : 'Sync Now')}</span>
        </button>
      </div>
    </div>
  )
}
