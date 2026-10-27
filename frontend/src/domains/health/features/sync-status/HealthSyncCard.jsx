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
  loading = false,
  onClick
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isChecking = loading || statusInfo?.status === 'checking'
  const isConnected = !isChecking && (statusInfo?.status === 'available' || statusInfo?.granted) && healthConfig?.on
  const isApple = statusInfo?.provider === 'healthkit'
  const lastSyncDate = healthConfig?.at ? new Date(healthConfig.at) : null
  const lastSyncStr = lastSyncDate
    ? `${String(lastSyncDate.getHours()).padStart(2, '0')}:${String(lastSyncDate.getMinutes()).padStart(2, '0')}`
    : null

  const handleCardClick = () => {
    if (isChecking) return
    if (onClick) onClick()
    else if (onOpenSettings) onOpenSettings()
  }

  return (
    <div
      className={`card ${isChecking ? 'sky' : isConnected ? 'emerald' : 'amber'}`}
      data-tone={isChecking ? 'sky' : isConnected ? 'emerald' : 'amber'}
      onClick={handleCardClick}
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
        cursor: isChecking ? 'default' : 'pointer',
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
          <CardIcon name="sensors" tone={isChecking ? 'sky' : isConnected ? 'emerald' : 'amber'} size="md" />
          <div style={{ minWidth: 0 }}>
            <h3
              style={{
                margin: 0,
                fontSize: 15,
                fontWeight: 800,
                color: 'var(--label)',
                letterSpacing: '-0.02em',
              }}
            >
              {isFa
                ? (isApple ? 'پایشگر و اتصال Apple Health' : 'پایشگر و اتصال Health Connect')
                : (isApple ? 'Apple Health Hub' : 'Health Connect Hub')}
            </h3>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isChecking
                ? (isFa ? `بررسی ارتباط با ${isApple ? 'Apple Health' : 'Health Connect'} و وضعیت سنسورها` : `Checking ${isApple ? 'Apple Health' : 'Health Connect'} & sensor stream`)
                : (isFa ? 'جریان تله‌متری خودکار ساعت هوشمند و سنسورهای زیستی' : 'Wearable sensor telemetry stream')}
            </div>
          </div>
        </div>

        {/* Standard Icon Details Button */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            if (isChecking) return
            if (onClick) onClick()
            else if (onOpenSettings) onOpenSettings()
          }}
          disabled={isChecking}
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-40"
          title={isFa ? 'مشاهده جزئیات همگام‌سازی' : 'View sync details'}
          aria-label={isFa ? 'مشاهده جزئیات همگام‌سازی' : 'View sync details'}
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
              {isChecking
                ? (isFa ? 'در حال بررسی اتصال' : 'Checking Connection')
                : isConnected
                ? (isFa ? 'همگام‌سازی پیوسته' : 'Active Telemetry')
                : (isFa ? 'سرویس وصل نیست' : 'Not Connected')}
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
            {isChecking
              ? (isFa ? 'در حال ارتباط با سنسورهای سلامت و دریافت آخرین وضعیت...' : 'Scanning sensors and verifying health service connection...')
              : isConnected
              ? (isFa ? 'جریان داده‌های زیستی ساعت هوشمند فعال و پایدار است' : 'Biometric data stream is live and active')
              : (isFa ? 'سرویس وصل نیست و به زودی وصل می‌شود' : 'Service is not connected; connecting soon')}
          </div>
        </div>

        <SyncBeacon3dSvg
          connected={isConnected}
          syncing={syncing || isChecking}
          activeSensors={isChecking ? 0 : 6}
          label={isFa ? 'سنسور' : 'Sensors'}
          size={86}
        />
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
          <span
            className={`w-2 h-2 rounded-full ${
              isChecking
                ? 'bg-sky-500 animate-ping'
                : isConnected
                ? 'bg-emerald-500 animate-pulse'
                : 'bg-amber-500'
            }`}
          />
          <span>
            {isChecking
              ? (isFa ? 'در حال اسکن سنسورها...' : 'Scanning sensors...')
              : isConnected
              ? (lastSyncStr
                  ? (isFa ? `آخرین دریافت: ساعت ${toPersianDigits(lastSyncStr)}` : `Last sync: ${lastSyncStr}`)
                  : (isFa ? 'هنوز داده‌ای همگام نشده' : 'No sync recorded'))
              : (isFa ? 'به زودی وصل می‌شود' : 'Connecting soon')}
          </span>
        </div>

        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            if (isChecking) return
            if (!isConnected) {
              if (onOpenSettings) onOpenSettings()
              else if (onClick) onClick()
            } else if (onManualSync) {
              onManualSync()
            }
          }}
          disabled={syncing || isChecking}
          className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50 cursor-pointer ${
            isChecking
              ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
              : isConnected
              ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400'
              : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-600 dark:text-amber-400'
          }`}
        >
          <Icon
            name={isChecking ? 'history' : isConnected ? 'history' : 'gear'}
            className={syncing || isChecking ? 'animate-spin' : ''}
            style={{ fontSize: 13 }}
          />
          <span>
            {isChecking
              ? (isFa ? 'در حال بررسی...' : 'Checking...')
              : syncing
              ? (isFa ? 'در حال دریافت...' : 'Syncing...')
              : isConnected
              ? (isFa ? 'همگام‌سازی فوری' : 'Sync Now')
              : (isFa ? 'بررسی و اتصال' : 'Connect')}
          </span>
        </button>
      </div>
    </div>
  )
}
