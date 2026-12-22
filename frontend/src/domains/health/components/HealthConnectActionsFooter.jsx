import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t } from '@shared/lib/i18n/i18n.js'

export default function HealthConnectActionsFooter({
  syncing,
  healthConfigOn,
  handleManualSync,
  handleOpenSystemSettings,
  isFa,
  providerLabel,
  lastSyncStr,
}) {
  return (
    <>
      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        <button
          type="button"
          onClick={handleManualSync}
          disabled={syncing || !healthConfigOn}
          style={{
            flex: 1,
            padding: '12px 16px',
            borderRadius: 14,
            backgroundColor: 'var(--primary-action, #0A090A)',
            color: 'var(--on-primary, #FFFFFF)',
            fontWeight: 800,
            fontSize: '13.5px',
            border: 'none',
            cursor: syncing ? 'wait' : (!healthConfigOn ? 'not-allowed' : 'pointer'),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            opacity: healthConfigOn ? 1 : 0.45,
            transition: 'opacity 0.2s ease, transform 0.1s ease',
          }}
        >
          <Icon name="history" className={syncing ? 'animate-spin' : ''} style={{ fontSize: 16 }} />
          <span>{syncing ? (t("Syncing...")) : (t("Sync Now"))}</span>
        </button>

        <button
          type="button"
          onClick={handleOpenSystemSettings}
          style={{
            padding: '12px 16px',
            borderRadius: 14,
            backgroundColor: 'var(--surface-2)',
            color: 'var(--label)',
            fontWeight: 700,
            fontSize: '13px',
            border: '1px solid var(--border)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            transition: 'background-color 0.15s ease',
          }}
          title={isFa ? `باز کردن برنامه ${providerLabel}` : 'Open System Settings'}
        >
          <Icon name="gear" style={{ fontSize: 15 }} />
          <span>{t("Manage App")}</span>
        </button>
      </div>

      {lastSyncStr && (
        <div style={{
          textAlign: 'center',
          fontSize: '11.5px',
          color: 'var(--label-2)',
          fontWeight: 500,
        }}>
          {isFa
            ? `آخرین همگام‌سازی موفق: ساعت ${toPersianDigits(lastSyncStr)}`
            : `Last successful sync: ${lastSyncStr}`}
        </div>
      )}
    </>
  )
}
