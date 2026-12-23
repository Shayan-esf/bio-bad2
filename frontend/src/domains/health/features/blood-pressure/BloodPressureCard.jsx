import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  HealthCardShell,
  HealthCardHeader,
  HealthEmpty,
} from '../../components/HealthCardPrimitives.jsx'

export default function BloodPressureCard({
  systolic = null,
  diastolic = null,
  pulse = null,
  status = 'optimal',
  hasData = systolic != null && diastolic != null,
  isConnected = false,
  emptyMessage = null,
  onClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const fmt = (val) => (isFa ? toPersianDigits(String(val)) : String(val))
  const isAvailable = hasData && systolic != null && diastolic != null

  const statusConfig = {
    optimal: {
      label: t("Optimal"),
    },
    normal: {
      label: t("Normal"),
    },
    elevated: {
      label: t("Elevated"),
    },
    high: {
      label: t("High"),
    },
    low: {
      label: t("Low"),
    },
  }[status] || {
    label: t("Normal"),
  }

  return (
    <HealthCardShell variant="pressure" toneClass="indigo" dataTone="indigo" onClick={onClick}>
      <HealthCardHeader
        share={isAvailable}
        title={t("Blood Pressure")}
        icon="gauge"
        iconColor="#6366F1"
        openLabel={t("View blood pressure details")}
        onOpen={onClick}
      />

      {isAvailable ? (
        <section className="cuff">
          <div className="cuff-screen" dir="ltr">
            <div>
              <b>{fmt(systolic)}</b>
              <span>{t("Systolic")}</span>
            </div>
            <div>
              <b>{fmt(diastolic)}</b>
              <span>{t("Diastolic")}</span>
            </div>
            <aside>
              <span className="hc-unit">mmHg</span>
              {pulse != null && (
                <b>
                  <span aria-hidden="true">♥ </span>
                  {fmt(pulse)} <small>bpm</small>
                </b>
              )}
            </aside>
          </div>
          <div className="cuff-label">{statusConfig.label}</div>
          <span className="hc-number sr-only">
            {fmt(systolic)} / {fmt(diastolic)}
          </span>
        </section>
      ) : (
        <HealthEmpty
          isFa={isFa}
          noTodayData={isConnected}
          caption={
            emptyMessage ||
            (isConnected
              ? (isFa ? 'متصل به سرویس سلامت — هنوز فشار خون امروز ثبت نشده' : 'Connected — no blood pressure data for today yet')
              : t("Record manually or with a cuff"))
          }
        />
      )}
    </HealthCardShell>
  )
}
