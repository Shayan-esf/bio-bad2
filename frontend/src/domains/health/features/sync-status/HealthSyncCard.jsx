import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import SyncBeacon3dSvg from '../../components/SyncBeacon3dSvg.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { MOBILE } from '@app/lib/mobile.js'

export default function HealthSyncCard({
  statusInfo = { status: 'available', granted: true },
  healthConfig = { on: true, at: Date.now() },
  onOpenSettings,
  onManualSync,
  syncing = false,
  loading = false,
  hasData = true,
  cardState = null,
  onClick
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isChecking = cardState === 'checking' || loading || statusInfo?.status === 'checking'
  const isPermissionRequired = cardState === 'permission_required' || statusInfo?.status === 'permission_required'
    || Boolean(healthConfig?.on && statusInfo?.status === 'available' && statusInfo.readGranted === false)
  const isConfiguredOn = Boolean(healthConfig?.on) && (statusInfo?.status === 'available' || statusInfo?.granted)
  const isConnected = !isChecking && !isPermissionRequired && (
    cardState === 'sample' ||
    cardState === 'connected' ||
    cardState === 'empty' ||
    (cardState !== 'disconnected' && isConfiguredOn)
  )
  const isApple = statusInfo?.provider === 'healthkit'
  const lastSyncDate = healthConfig?.at ? new Date(healthConfig.at) : null
  const lastSyncStr = lastSyncDate
    ? `${String(lastSyncDate.getHours()).padStart(2, '0')}:${String(lastSyncDate.getMinutes()).padStart(2, '0')}`
    : null

  // Has data arrived or empty state?
  const isExplicitEmpty = cardState === 'empty' || hasData === false
  const hasRecordedData = cardState === 'sample' ? true : (!isExplicitEmpty && (hasData || Boolean(healthConfig?.at)))

  const handleCardClick = () => {
    if (isChecking) return
    if (onClick) onClick()
    else if (onOpenSettings) onOpenSettings()
  }

  const tone = isChecking
    ? 'sky'
    : isPermissionRequired
    ? 'rose'
    : !isConnected
    ? 'amber'
    : !hasRecordedData
    ? 'teal'
    : 'emerald'

  const toneStyles = {
    emerald: {
      border: 'border-emerald-500/25 dark:border-emerald-500/35 hover:border-emerald-500/50',
      glow: 'bg-emerald-500/10 dark:bg-emerald-500/15',
      badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25',
      dot: 'bg-emerald-500 animate-pulse',
    },
    sky: {
      border: 'border-sky-500/25 dark:border-sky-500/35 hover:border-sky-500/50',
      glow: 'bg-sky-500/10 dark:bg-sky-500/15',
      badge: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
      dot: 'bg-sky-500 animate-ping',
    },
    amber: {
      border: 'border-amber-500/25 dark:border-amber-500/35 hover:border-amber-500/50',
      glow: 'bg-amber-500/10 dark:bg-amber-500/15',
      badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 hover:bg-amber-500/25',
      dot: 'bg-amber-500',
    },
    teal: {
      border: 'border-teal-500/25 dark:border-teal-500/35 hover:border-teal-500/50',
      glow: 'bg-teal-500/10 dark:bg-teal-500/15',
      badge: 'bg-teal-500/15 text-teal-600 dark:text-teal-400 hover:bg-teal-500/25',
      dot: 'bg-teal-500 animate-pulse',
    },
    rose: {
      border: 'border-rose-500/25 dark:border-rose-500/35 hover:border-rose-500/50',
      glow: 'bg-rose-500/10 dark:bg-rose-500/15',
      badge: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 hover:bg-rose-500/25',
      dot: 'bg-rose-500',
    },
  }[tone] || {
    border: 'border-emerald-500/25 dark:border-emerald-500/35 hover:border-emerald-500/50',
    glow: 'bg-emerald-500/10 dark:bg-emerald-500/15',
    badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25',
    dot: 'bg-emerald-500 animate-pulse',
  }

  return (
    <div
      className={`card ${tone} rounded-3xl bg-[var(--surface)] border ${toneStyles.border} shadow-xs transition-all duration-200 text-start select-none ${
        isChecking ? 'cursor-default' : 'cursor-pointer active:scale-[0.995]'
      }`}
      data-tone={tone}
      onClick={handleCardClick}
      style={{
        padding: '16px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* 1. Header Row */}
      <div className="flex items-center justify-between gap-2.5 mb-3 relative z-10">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="sensors" tone={tone} size="md" />
          <div className="min-w-0">
            <h3 className="m-0 text-[15px] font-extrabold text-[var(--label)] tracking-tight leading-tight truncate">
              {isFa
                ? (isApple ? 'پایشگر و اتصال Apple Health' : 'پایشگر و اتصال Health Connect')
                : (isApple ? 'Apple Health Hub' : 'Health Connect Hub')}
            </h3>
            <div className="text-[11.5px] text-[var(--label-2)] mt-0.5 leading-snug truncate">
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
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/10 flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-40 active:scale-95 shadow-xs"
          title={isFa ? 'مشاهده جزئیات همگام‌سازی' : 'View sync details'}
          aria-label={isFa ? 'مشاهده جزئیات همگام‌سازی' : 'View sync details'}
        >
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={13} />
        </button>
      </div>

      {/* 2. Primary Metric & Health Insight Row */}
      <div className="flex items-center justify-between gap-3 my-2 relative z-10">
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-[20px] sm:text-[24px] font-black text-[var(--label)] tracking-tight leading-tight block">
              {isChecking
                ? (isFa ? 'در حال بررسی اتصال' : 'Checking Connection')
                : isPermissionRequired
                ? (isFa ? 'نیازمند مجوز دسترسی' : 'Permission Required')
                : !MOBILE && cardState !== 'sample'
                ? (isFa ? 'ویژه نسخه اپلیکیشن' : 'App Exclusive')
                : !isConnected
                ? (isFa ? 'سرویس وصل نیست' : 'Not Connected')
                : !hasRecordedData
                ? (isFa ? 'متصل · در انتظار داده' : 'Connected · Awaiting Data')
                : (isFa ? 'همگام‌سازی پیوسته' : 'Active Telemetry')}
            </span>
          </div>

          <div className="mt-1 text-[12px] sm:text-[12.5px] font-medium text-[var(--label-2)] leading-relaxed max-w-sm">
            {isChecking
              ? (isFa ? 'در حال ارتباط با سنسورهای سلامت و دریافت آخرین وضعیت...' : 'Scanning sensors and verifying health service connection...')
              : isPermissionRequired
              ? (isFa ? 'مجوز خواندن داده‌های سلامت از ساعت یا سیستم‌عامل صادر نشده است' : 'Sensor reading permissions are not granted')
              : !MOBILE && cardState !== 'sample'
              ? (isFa ? 'همگام‌سازی سنسورها و ساعت هوشمند فقط در نسخه اپلیکیشن فعال است و در نسخه وب‌اپ فعال نمی‌باشد' : 'Sensor sync and smartwatches are only available in the mobile app and inactive on the web app')
              : !isConnected
              ? (isFa ? 'سرویس وصل نیست و به زودی وصل می‌شود' : 'Service is not connected; connecting soon')
              : !hasRecordedData
              ? (isFa ? 'سرویس متصل است؛ با ساعت هوشمند فعالیت کنید یا همگام‌سازی را بزنید' : 'Service connected; walk with wearable or tap sync')
              : (isFa ? 'جریان داده‌های زیستی ساعت هوشمند فعال و پایدار است' : 'Biometric data stream is live and active')}
          </div>
        </div>

        <SyncBeacon3dSvg
          connected={isConnected}
          syncing={syncing || isChecking}
          activeSensors={isChecking ? 0 : isConnected ? (hasRecordedData ? 6 : 0) : 0}
          label={isFa ? 'سنسور' : 'Sensors'}
          size={78}
          className="shrink-0 ms-2 sm:ms-4"
        />
      </div>

      {/* 3. Footer Action & Status Row */}
      <div className="flex items-center justify-between pt-3 mt-2.5 border-t border-[var(--border-hairline,rgba(0,0,0,0.06))] dark:border-white/5 relative z-10 gap-2">
        <div className="text-[11.5px] text-[var(--label-2)] flex items-center gap-2 min-w-0">
          <span className={`w-2 h-2 rounded-full shrink-0 ${toneStyles.dot}`} />
          <span className="truncate">
            {isChecking
              ? (isFa ? 'در حال اسکن سنسورها...' : 'Scanning sensors...')
              : isPermissionRequired
              ? (isFa ? 'دسترسی سلامت مسدود است' : 'Permissions needed')
              : !MOBILE && cardState !== 'sample'
              ? (isFa ? 'غیرفعال در نسخه وب‌اپ · برای جزئیات ضربه بزنید' : 'Inactive on web app · Tap for details')
              : !isConnected
              ? (isFa ? 'به زودی وصل می‌شود' : 'Connecting soon')
              : !hasRecordedData
              ? (isFa ? 'سنسورها متصل · بدون داده برای امروز' : 'Sensors connected · No records today')
              : (lastSyncStr
                  ? (isFa ? `آخرین دریافت: ساعت ${toPersianDigits(lastSyncStr)}` : `Last sync: ${lastSyncStr}`)
                  : (isFa ? 'هنوز داده‌ای همگام نشده' : 'No sync recorded'))}
          </span>
        </div>

        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            if (isChecking) return
            if (!isConnected || isPermissionRequired) {
              if (onOpenSettings) onOpenSettings()
              else if (onClick) onClick()
            } else if (onManualSync) {
              onManualSync()
            }
          }}
          disabled={syncing || isChecking}
          className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50 cursor-pointer shrink-0 shadow-xs ${toneStyles.badge}`}
        >
          <Icon
            name={isChecking || syncing ? 'history' : isConnected ? 'history' : 'gear'}
            className={syncing || isChecking ? 'animate-spin' : ''}
            size={13}
          />
          <span>
            {isChecking
              ? (isFa ? 'در حال بررسی...' : 'Checking...')
              : syncing
              ? (isFa ? 'در حال دریافت...' : 'Syncing...')
              : isPermissionRequired
              ? (isFa ? 'اعطای مجوزها' : 'Grant Permissions')
              : !isConnected
              ? (isFa ? 'بررسی و اتصال' : 'Connect')
              : (isFa ? 'همگام‌سازی فوری' : 'Sync Now')}
          </span>
        </button>
      </div>
    </div>
  )
}
