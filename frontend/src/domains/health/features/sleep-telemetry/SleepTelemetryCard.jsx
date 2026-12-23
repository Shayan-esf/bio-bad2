import { NightSky } from '../../components/HealthScenes.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  HealthCardShell,
  HealthCardHeader,
  HealthEmpty,
} from '../../components/HealthCardPrimitives.jsx'

import { parseTimeToMinutes } from '../../lib/sleep/sleep-model.js'

export default function SleepTelemetryCard({
  durationMinutes = null,
  bedTime = null,
  wakeTime = null,
  score = null,
  deepMinutes = null,
  remMinutes = null,
  lightMinutes = null,
  awakeMinutes = null,
  hasData = durationMinutes != null,
  isConnected = false,
  emptyMessage = null,
  isChecking = false,
  onClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const fmt = (val) => (isFa ? toPersianDigits(String(val)) : String(val))
  const windowMinutes =
    bedTime && wakeTime
      ? (() => {
          const b = parseTimeToMinutes(bedTime)
          const w = parseTimeToMinutes(wakeTime)
          if (!Number.isFinite(b) || !Number.isFinite(w)) return null
          const span = (w - b + 1440) % 1440
          return span > 0 ? span : null
        })()
      : null
  const effectiveDuration = windowMinutes ?? durationMinutes
  const isAvailable = (hasData || windowMinutes != null) && effectiveDuration != null
  const hours = isAvailable ? Math.floor(effectiveDuration / 60) : 0
  const mins = isAvailable ? effectiveDuration % 60 : 0

  const stageValues = [deepMinutes, remMinutes, lightMinutes].map((v) => Math.max(0, Number(v) || 0))
  const reportedSleepStageMinutes = stageValues.reduce((sum, v) => sum + v, 0)
  const stageScale =
    reportedSleepStageMinutes > durationMinutes && durationMinutes > 0
      ? durationMinutes / reportedSleepStageMinutes
      : 1
  const [deepDisp, remDisp, lightDisp] = stageValues.map((v) => v * stageScale)
  const awakeDisp = Math.max(0, Number(awakeMinutes) || 0)
  const trackTotal = Math.max(1, deepDisp + remDisp + lightDisp + awakeDisp)
  const pctOf = (m) => Math.max(0, Math.min(100, (m / trackTotal) * 100))

  // Delband semantic status
  const statusInfo = !isAvailable
    ? { label: t("No data"), tone: 'neutral' }
    : score == null
    ? { label: t("Recorded"), tone: 'info' }
    : score >= 80
    ? { label: t("Good"), tone: 'good' }
    : score >= 65
    ? { label: t("Fair"), tone: 'warning' }
    : { label: t("Low"), tone: 'alert' }

  const stageItems = [
    {
      key: 'deep',
      label: t("Deep"),
      color: '#9d88ff',
      minutes: deepMinutes,
      disp: deepDisp,
    },
    { key: 'rem', label: 'REM', color: '#f197cc', minutes: remMinutes, disp: remDisp },
    {
      key: 'light',
      label: t("Light"),
      color: '#6ed6ff',
      minutes: lightMinutes,
      disp: lightDisp,
    },
    {
      key: 'awake',
      label: t("Awake"),
      color: '#ffe099',
      minutes: awakeMinutes,
      disp: awakeDisp,
    },
  ]

  const durationLabel = isAvailable ? `${fmt(hours)}:${fmt(String(mins).padStart(2, '0'))}` : '--'

  return (
    <HealthCardShell variant="sleep" toneClass="blue" dataTone="blue" onClick={onClick}>
      <HealthCardHeader
        share={isAvailable}
        title={t("Sleep")}
        icon="sleepTelemetry"
        iconColor="#8D5BEA"
        whiteIconTile
        openLabel={t("View sleep details")}
        onOpen={onClick}
      />

      {isAvailable ? (
        <section className="night">
          <div className="night-head" dir={isFa ? 'rtl' : 'ltr'}>
            <div>
              <strong className="hc-number" dir="ltr">
                {durationLabel}
              </strong>
              {score != null && (
                <p>
                  {t("Score ")}
                  {fmt(score)} · {statusInfo.label}
                </p>
              )}
            </div>
            <NightSky />
          </div>
          <div className="night-stages">
            <div className="night-stages-track" role="img" aria-label={t("Sleep stage distribution")}>
              {stageItems.filter((st) => st.disp > 0).map((st) => (
                <i key={st.key} title={st.label} style={{ width: pctOf(st.disp) + '%', background: st.color }} />
              ))}
            </div>
            <div className="night-stages-legend">
              {stageItems.filter((st) => st.disp > 0).map((st) => (
                <span key={st.key}><i style={{ background: st.color }} />{st.label}</span>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <HealthEmpty
          isFa={isFa}
          noTodayData={isConnected && !isChecking}
          caption={
            isChecking
              ? isFa
                ? 'در حال دریافت خواب'
                : 'Syncing'
              : emptyMessage ||
                (isConnected
                  ? isFa
                    ? 'متصل به سرویس سلامت — هنوز خواب امروز دریافت نشده'
                    : 'Connected — no sleep data imported for today yet'
                  : isFa
                  ? 'برای ثبت خواب، پایشگر را متصل کنید'
                  : 'Connect your sleep tracker')
          }
        />
      )}
    </HealthCardShell>
  )
}
