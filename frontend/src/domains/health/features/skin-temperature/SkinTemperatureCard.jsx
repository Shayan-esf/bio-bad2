import { ThermalSky } from '../../components/HealthScenes.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  HealthCardShell,
  HealthCardHeader,
  HealthEmpty,
} from '../../components/HealthCardPrimitives.jsx'
export default function SkinTemperatureCard({
  deltaCelsius = null,
  baselineCelsius = null,
  wristCelsius = null,
  hasData = deltaCelsius != null || baselineCelsius != null || wristCelsius != null,
  isConnected = false,
  emptyMessage,
  onClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const fmt = (val) => (isFa ? toPersianDigits(String(val)) : String(val))
  const isAvailable =
    hasData && (deltaCelsius != null || baselineCelsius != null || wristCelsius != null)
  const sign = isAvailable && deltaCelsius != null && deltaCelsius > 0 ? '+' : ''
  const nightTemp =
    wristCelsius ??
    (isAvailable && baselineCelsius != null && deltaCelsius != null
      ? Number((baselineCelsius + deltaCelsius).toFixed(1))
      : null)

  const limit = Math.max(1, Math.ceil(Math.abs(deltaCelsius ?? 0)))
  return (
    <HealthCardShell
      variant="temperature"
      toneClass="peach"
      dataTone="peach"
      className={isAvailable ? 'thermal-landscape' : ''}
      onClick={onClick}
    >
      <HealthCardHeader
        share={isAvailable && (wristCelsius != null || deltaCelsius != null)}
        title={t("Skin Temperature")}
        icon="thermometer"
        iconColor="#F59E0B"
        openLabel={t("View temperature details")}
        onOpen={onClick}
      />

      {isAvailable ? (
        <div className="thermal">
          <div className="thermal-head">
            <div>
              <div dir="ltr">
                <strong className="hc-number">
                  {deltaCelsius != null
                    ? sign + fmt(deltaCelsius.toFixed(1))
                    : fmt((wristCelsius ?? baselineCelsius).toFixed(1))}
                </strong>{' '}
                <span className="hc-unit">°C</span>
              </div>
              <div className="hc-caption">
                {deltaCelsius != null
                  ? isFa
                    ? 'تغییرات دمای پوست'
                    : 'Change from baseline'
                  : wristCelsius == null
                  ? isFa
                    ? 'دمای پایه'
                    : 'Baseline'
                  : isFa
                  ? 'دمای شب'
                  : 'Night temperature'}
              </div>
            </div>
            <div className="thermal-compare">
              {baselineCelsius != null && (deltaCelsius != null || wristCelsius != null) && (
                <p>
                  {t("Baseline")} <b dir="ltr">{fmt(baselineCelsius)}°C</b>
                </p>
              )}
              {deltaCelsius != null && nightTemp != null && (
                <p>
                  {t("Night temp")} <b dir="ltr">{fmt(nightTemp)}°C</b>
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <HealthEmpty
          isFa={isFa}
          noTodayData={isConnected}
          caption={
            emptyMessage ||
            (isConnected
              ? (isFa ? 'متصل به سرویس سلامت — هنوز دمای پوست امروز دریافت نشده' : 'Connected — no temperature data for today yet')
              : t("Connect a watch with a temperature sensor"))
          }
        />
      )}
      {isAvailable && <div className="thermal-panorama" dir="ltr" aria-hidden="true">
        <ThermalSky />
        {isAvailable && deltaCelsius != null && (
          <div className="thermal-scale">
            <div className="thermal-track">
              <i style={{ left: 50 + (deltaCelsius / limit) * 50 + '%' }} />
            </div>
            <div className="thermal-ticks">
              <span>−{fmt(limit)}°</span>
              <span>{fmt(0)}°</span>
              <span>+{fmt(limit)}°</span>
            </div>
          </div>
        )}
      </div>}
    </HealthCardShell>
  )
}
