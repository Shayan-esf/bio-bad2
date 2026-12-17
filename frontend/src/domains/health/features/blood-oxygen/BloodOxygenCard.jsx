import VitalTrend from '../../components/VitalTrend.jsx'
import { OxygenSymbol } from '../../components/HealthScenes.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  HealthCardShell,
  HealthCardHeader,
  HealthEmpty,
} from '../../components/HealthCardPrimitives.jsx'
export default function BloodOxygenCard({
  spo2 = null,
  samples = null,
  measuredAt = null,
  minNightSpo2 = null,
  status = 'optimal',
  hasData = spo2 != null,
  emptyMessage,
  onClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const fmt = (val) => (isFa ? toPersianDigits(String(val)) : String(val))
  const isAvailable = hasData && spo2 != null
  const recordedAt =
    measuredAt > 0
      ? new Date(measuredAt).toLocaleString(isFa ? 'fa-IR' : undefined, {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : null

  const resolvedStatus = !isAvailable
    ? { label: isFa ? 'بدون داده' : 'No data', tone: 'neutral' }
    : spo2 < 90 || status === 'low'
    ? { label: isFa ? 'پایین' : 'Low', tone: 'alert' }
    : spo2 < 95 || status === 'acceptable'
    ? { label: isFa ? 'کمی پایین' : 'Borderline', tone: 'warning' }
    : { label: isFa ? 'نرمال' : 'Normal', tone: 'good' }

  return (
    <HealthCardShell variant="oxygen" toneClass="cyan" dataTone="cyan" onClick={onClick}>
      <HealthCardHeader
        share={isAvailable}
        title={isFa ? 'اکسیژن خون' : 'Blood Oxygen'}
        icon="oxygen"
        iconColor="#0EA5E9"
        whiteIconTile
        openLabel={isFa ? 'مشاهده جزئیات اکسیژن خون' : 'View SpO2 details'}
        onOpen={onClick}
      />

      {isAvailable ? (
        <section className="ocean">
          <div className="oxygen-panel">
            <OxygenSymbol />
            <div>
              <div className="oxygen-value">
                <strong className="hc-number">{fmt(spo2)}</strong>
                <span className="hc-unit">{isFa ? '٪' : '%'}</span>
                <strong className="oxygen-status">{resolvedStatus.label}</strong>
              </div>
              <div className="hc-caption">
                {isFa ? 'آخرین اکسیژن خون ثبت‌شده' : 'Latest recorded'}
                {recordedAt && <small>{recordedAt}</small>}
              </div>
            </div>
          </div>
          <VitalTrend samples={samples} fallback={spo2} isFa={isFa} measuredAt={measuredAt} oxygen />
        </section>
      ) : (
        <HealthEmpty
          isFa={isFa}
          caption={emptyMessage || (isFa ? 'پایش اکسیژن با حسگر ساعت' : 'Connect a compatible watch')}
        />
      )}
    </HealthCardShell>
  )
}
