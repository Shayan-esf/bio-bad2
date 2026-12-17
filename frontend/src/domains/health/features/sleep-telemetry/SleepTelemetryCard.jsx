import { NightSky } from '../../components/HealthScenes.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  HealthCardShell,
  HealthCardHeader,
  HealthEmpty,
} from '../../components/HealthCardPrimitives.jsx'

export default function SleepTelemetryCard({
  durationMinutes = null,
  score = null,
  deepMinutes = null,
  remMinutes = null,
  lightMinutes = null,
  awakeMinutes = null,
  hasData = durationMinutes != null,
  isChecking = false,
  onClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const fmt = (val) => (isFa ? toPersianDigits(String(val)) : String(val))
  const isAvailable = hasData && durationMinutes != null
  const hours = isAvailable ? Math.floor(durationMinutes / 60) : 0
  const mins = isAvailable ? durationMinutes % 60 : 0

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
    ? { label: isFa ? 'بدون داده' : 'No data', tone: 'neutral' }
    : score == null
    ? { label: isFa ? 'ثبت‌شده' : 'Recorded', tone: 'info' }
    : score >= 80
    ? { label: isFa ? 'خوب' : 'Good', tone: 'good' }
    : score >= 65
    ? { label: isFa ? 'متوسط' : 'Fair', tone: 'warning' }
    : { label: isFa ? 'کم‌خوابی' : 'Low', tone: 'alert' }

  const stageItems = [
    {
      key: 'deep',
      label: isFa ? 'عمیق' : 'Deep',
      color: '#9d88ff',
      minutes: deepMinutes,
      disp: deepDisp,
    },
    { key: 'rem', label: 'REM', color: '#f197cc', minutes: remMinutes, disp: remDisp },
    {
      key: 'light',
      label: isFa ? 'سبک' : 'Light',
      color: '#6ed6ff',
      minutes: lightMinutes,
      disp: lightDisp,
    },
    {
      key: 'awake',
      label: isFa ? 'بیداری' : 'Awake',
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
        title={isFa ? 'خواب' : 'Sleep'}
        icon="moon"
        iconColor="#8D5BEA"
        whiteIconTile
        openLabel={isFa ? 'مشاهده جزئیات خواب' : 'View sleep details'}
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
                  {isFa ? 'امتیاز خواب ' : 'Score '}
                  {fmt(score)} · {statusInfo.label}
                </p>
              )}
            </div>
            <NightSky />
          </div>
          <div className="night-stages">
            <div className="night-stages-track" role="img" aria-label={isFa ? 'سهم مراحل خواب' : 'Sleep stage distribution'}>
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
          caption={
            isChecking
              ? isFa
                ? 'در حال دریافت خواب'
                : 'Syncing'
              : isFa
              ? 'برای ثبت خواب، پایشگر را متصل کنید'
              : 'Connect your sleep tracker'
          }
        />
      )}
    </HealthCardShell>
  )
}
