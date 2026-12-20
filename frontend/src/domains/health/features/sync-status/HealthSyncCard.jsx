import Icon from '@shared/ui/Icon.jsx'
import { WatchSignal } from '../../components/HealthStatusArt.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { MOBILE } from '@app/lib/mobile.js'
import {
  HealthCardShell,
  HealthCardHeader,
  HealthStatusPill,
} from '../../components/HealthCardPrimitives.jsx'

export default function HealthSyncCard({
  statusInfo = { status: 'available', granted: true },
  healthConfig = { on: true, at: Date.now() },
  onOpenSettings,
  onManualSync,
  syncing = false,
  loading = false,
  hasData = true,
  cardState = null,
  onClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const fmt = (val) => (isFa ? toPersianDigits(String(val)) : String(val))
  const isChecking = cardState === 'checking' || loading || statusInfo?.status === 'checking'
  const isPermissionRequired =
    cardState === 'permission_required' ||
    statusInfo?.status === 'permission_required' ||
    Boolean(healthConfig?.on && statusInfo?.status === 'available' && statusInfo.readGranted === false)
  const isConfiguredOn =
    Boolean(healthConfig?.on) && (statusInfo?.status === 'available' || statusInfo?.granted)
  const isConnected =
    !isChecking &&
    !isPermissionRequired &&
    (cardState === 'sample' ||
      cardState === 'connected' ||
      cardState === 'empty' ||
      (cardState !== 'disconnected' && isConfiguredOn))

  const isApple = statusInfo?.provider === 'healthkit'
  const lastSyncDate = healthConfig?.at ? new Date(healthConfig.at) : null
  const lastSyncStr = lastSyncDate
    ? `${String(lastSyncDate.getHours()).padStart(2, '0')}:${String(lastSyncDate.getMinutes()).padStart(
        2,
        '0'
      )}`
    : null

  const isExplicitEmpty = cardState === 'empty' || hasData === false
  const hasRecordedData =
    cardState === 'sample' ? true : !isExplicitEmpty && (hasData || Boolean(healthConfig?.at))
  const activeSensors = isChecking ? 0 : isConnected ? (hasRecordedData ? 6 : 0) : 0
  const isWebInactive =
    !MOBILE && cardState !== 'sample' && !isConnected && !isChecking && !isPermissionRequired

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

  const variantMap = {
    emerald: 'sync',
    teal: 'sync',
    sky: 'sync-sky',
    amber: 'sync-warn',
    rose: 'sync-alert',
  }

  const iconColorMap = {
    emerald: '#079B76',
    teal: '#0D9488',
    sky: '#0EA5E9',
    amber: '#D97706',
    rose: '#E11D48',
  }

  const statusPill = isChecking
    ? { label: t("Checking"), tone: 'info' }
    : isPermissionRequired
    ? { label: t("Permissions"), tone: 'alert' }
    : !isConnected
    ? { label: t("Disconnected"), tone: 'warning' }
    : !hasRecordedData
    ? { label: t("Awaiting data"), tone: 'info' }
    : { label: t('{0} active', fmt(activeSensors)), tone: 'good' }

  const headline = isChecking
    ? isFa
      ? 'در حال بررسی اتصال'
      : 'Checking Connection'
    : isPermissionRequired
    ? isFa
      ? 'نیازمند مجوز دسترسی'
      : 'Permission Required'
    : !isConnected
    ? isFa
      ? 'سرویس وصل نیست'
      : 'Not Connected'
    : !hasRecordedData
    ? isFa
      ? 'متصل · در انتظار داده'
      : 'Connected · Awaiting Data'
    : isFa
    ? 'همگام‌سازی پیوسته'
    : 'Active Telemetry'

  const description = isChecking
    ? isFa
      ? 'در حال ارتباط با سنسورهای سلامت و دریافت آخرین وضعیت...'
      : 'Scanning sensors and verifying health service connection...'
    : isPermissionRequired
    ? isFa
      ? 'مجوز خواندن داده‌های سلامت از ساعت یا سیستم‌عامل صادر نشده است.'
      : 'Sensor reading permissions are not granted yet.'
    : !isConnected
    ? isFa
      ? isWebInactive
        ? 'سرویس وصل نیست و به زودی وصل می‌شود؛ همگام‌سازی ساعت هوشمند ویژه نسخه اپلیکیشن است.'
        : 'سرویس وصل نیست و به زودی وصل می‌شود؛ برای تنظیمات ضربه بزنید.'
      : isWebInactive
      ? 'Service is not connected; wearable sync is available in the mobile app.'
      : 'Service is not connected; tap to configure.'
    : !hasRecordedData
    ? isFa
      ? 'سرویس متصل است؛ با ساعت هوشمند فعالیت کنید یا همگام‌سازی را بزنید.'
      : 'Service connected; wear your tracker or tap sync.'
    : isFa
    ? 'جریان داده‌های زیستی ساعت هوشمند فعال و پایدار است.'
    : 'Biometric data stream is live and stable.'

  const footerNote = isChecking
    ? isFa
      ? 'در حال اسکن سنسورها...'
      : 'Scanning sensors...'
    : isPermissionRequired
    ? isFa
      ? 'دسترسی سلامت مسدود است'
      : 'Permissions needed'
    : !isConnected
    ? isFa
      ? isWebInactive
        ? 'به زودی وصل می‌شود · ویژه اپلیکیشن'
        : 'به زودی وصل می‌شود'
      : isWebInactive
      ? 'Not connected · App exclusive'
      : 'Not connected'
    : !hasRecordedData
    ? isFa
      ? 'سنسورها متصل · بدون داده برای امروز'
      : 'Connected · No records today'
    : lastSyncStr
    ? isFa
      ? `آخرین دریافت: ساعت ${fmt(lastSyncStr)}`
      : `Last sync: ${lastSyncStr}`
    : isFa
    ? 'هنوز داده‌ای همگام نشده'
    : 'No sync yet'

  const actionLabel = isChecking
    ? isFa
      ? 'در حال بررسی...'
      : 'Checking...'
    : syncing
    ? isFa
      ? 'در حال دریافت...'
      : 'Syncing...'
    : isPermissionRequired
    ? isFa
      ? 'اعطای مجوزها'
      : 'Grant Permissions'
    : !isConnected
    ? isFa
      ? 'بررسی و اتصال'
      : 'Connect'
    : isFa
    ? 'همگام‌سازی فوری'
    : 'Sync Now'

  return (
    <HealthCardShell
      variant={variantMap[tone] || 'sync'}
      toneClass={tone}
      dataTone={tone}
      disabled={isChecking}
      onClick={handleCardClick}
      className="health-sync-card"
    >
      <HealthCardHeader
        title={isApple ? 'Apple Health' : 'Health Connect'}
        icon="sensors"
        iconColor={iconColorMap[tone]}
        openLabel={t("View sync details")}
        openDisabled={isChecking}
        onOpen={handleCardClick}
      />

      <div className="hc-status-story">
        <div className="watch-link">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="text-[15px] font-extrabold text-[var(--hc-ink)] leading-snug">
              {headline}
            </div>
            <HealthStatusPill label={statusPill.label} tone={statusPill.tone} />
          </div>
          <p className="m-0 text-[12.5px] font-medium text-[var(--hc-muted)] leading-[1.65]">
            {description}
          </p>
        </div>
        <WatchSignal tone={tone} syncing={syncing} />
      </div>
      <div className="hc-sync-action">
        <div className="flex items-center gap-1.5 min-w-0 text-[12px] font-semibold">
          <Icon name="clock" size={14} className="shrink-0 opacity-75" />
          <span>{footerNote}</span>
        </div>

        <button
          type="button"
          disabled={syncing || isChecking}
          onClick={(e) => {
            e.stopPropagation()
            if (isChecking) return
            if (!isConnected || isPermissionRequired) {
              if (onOpenSettings) onOpenSettings()
              else if (onClick) onClick()
            } else if (onManualSync) {
              onManualSync()
            }
          }}
          className={`px-3.5 py-2 rounded-[12px] text-[12px] font-bold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-transform active:scale-95 disabled:opacity-50 ${
            isConnected && !isPermissionRequired
              ? 'bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A]'
              : 'bg-[#155DFC] text-white'
          }`}
        >
          <Icon
            name={isChecking || syncing ? 'history' : isConnected ? 'history' : 'gear'}
            className={syncing || isChecking ? 'motion-safe:animate-spin' : ''}
            size={13}
          />
          <span>{actionLabel}</span>
        </button>
      </div>
    </HealthCardShell>
  )
}
