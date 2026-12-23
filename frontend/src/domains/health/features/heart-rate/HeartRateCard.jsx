import { HeartGlow } from '../../components/HealthScenes.jsx'
import VitalTrend from '../../components/VitalTrend.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  HealthCardShell,
  HealthCardHeader,
  HealthEmpty,
} from '../../components/HealthCardPrimitives.jsx'
export default function HeartRateCard({
  currentBpm = null,
  measuredAt = null,
  averageBpm = null,
  minBpm = null,
  maxBpm = null,
  samples = null,
  hasData = currentBpm != null || averageBpm != null || minBpm != null || maxBpm != null,
  isConnected = false,
  emptyMessage = null,
  onClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const fmt = (val) => (isFa ? toPersianDigits(String(val)) : String(val))
  const isAvailable = hasData && (currentBpm != null || averageBpm != null)
  const headlineBpm = currentBpm ?? averageBpm
  const recordedAt =
    measuredAt > 0
      ? new Date(measuredAt).toLocaleString(isFa ? 'fa-IR' : undefined, {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : null

  return (
    <HealthCardShell variant="heart" toneClass="pink" dataTone="pink" onClick={onClick}>
      <HealthCardHeader
        share={isAvailable}
        title={t("Heart Rate")}
        icon="heartRate"
        iconColor="#FF5664"
        openLabel={t("View heart rate details")}
        onOpen={onClick}
      />

      {isAvailable ? (
        <div className="cardio">
          <div className="cardio-head">
            <HeartGlow />
            <div>
              <div>
                <strong className="hc-number">{fmt(headlineBpm)}</strong>{' '}
                <span className="hc-unit">bpm</span>
              </div>
              <div className="hc-caption" data-average={currentBpm == null}>
                {currentBpm == null
                  ? isFa
                    ? 'میانگین ضربان'
                    : 'Average'
                  : isFa
                  ? 'آخرین ضربان ثبت‌شده'
                  : 'Latest recorded'}
                {recordedAt && <small>{recordedAt}</small>}
              </div>
            </div>
          </div>
          <VitalTrend samples={samples} fallback={headlineBpm} isFa={isFa} measuredAt={measuredAt} />
        </div>
      ) : (
        <HealthEmpty
          isFa={isFa}
          noTodayData={isConnected}
          caption={
            emptyMessage ||
            (isConnected
              ? (isFa ? 'متصل به سرویس سلامت — هنوز داده‌ای برای امروز دریافت نشده' : 'Connected — no heart rate data for today yet')
              : t("Connect a tracker to measure your pulse"))
          }
        />
      )}
    </HealthCardShell>
  )
}
