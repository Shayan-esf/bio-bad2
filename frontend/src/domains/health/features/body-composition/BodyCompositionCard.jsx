import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  HealthCardShell,
  HealthCardHeader,
  HealthEmpty,
} from '../../components/HealthCardPrimitives.jsx'

export default function BodyCompositionCard({
  weightKg = null,
  bodyFatPercent = null,
  bmi = null,
  unit = 'kg',
  hasData = weightKg != null,
  onClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const fmt = (val) => (isFa ? toPersianDigits(String(val)) : String(val))
  const isAvailable = hasData && weightKg != null
  const displayWeight =
    isAvailable && unit === 'lb' ? Math.round(weightKg * 2.2046226218 * 10) / 10 : weightKg
  const unitLabel = isFa ? (unit === 'lb' ? 'پوند' : 'کیلوگرم') : unit

  const category = !isAvailable
    ? { label: isFa ? 'بدون داده' : 'No data', tone: 'neutral' }
    : bodyFatPercent != null && bodyFatPercent <= 16
    ? { label: isFa ? 'ورزشکاری' : 'Athletic', tone: 'good' }
    : bodyFatPercent != null && bodyFatPercent <= 22
    ? { label: isFa ? 'متناسب' : 'Balanced', tone: 'normal' }
    : { label: isFa ? 'نیاز به پایش' : 'Monitor', tone: 'warning' }

  return (
    <HealthCardShell variant="body" toneClass="mint" dataTone="mint" onClick={onClick}>
      <HealthCardHeader
        share={isAvailable}
        title={isFa ? 'ترکیب بدنی' : 'Body Composition'}
        icon="scale"
        iconColor="#10B981"
        openLabel={isFa ? 'مشاهده جزئیات ترکیب بدنی' : 'View composition details'}
        onOpen={onClick}
      />

      {isAvailable ? (
        <div className="scale-panel">
          <div className="mass">
            <div>
              <strong className="hc-number">{fmt(displayWeight)}</strong>{' '}
              <span className="hc-unit">{unitLabel}</span>
            </div>
            <div className="scale-ruler" dir="ltr" aria-hidden="true">
              {[-2, -1, 0, 1, 2].map((offset) => (
                <span key={offset}>{fmt(Number((displayWeight + offset).toFixed(1)))}</span>
              ))}
            </div>
          </div>
          <div className="composition">
            {bodyFatPercent != null && (
              <div>
                <span>{isFa ? 'چربی بدن' : 'Body fat'}</span>
                <b>{fmt(bodyFatPercent)}٪</b>
                <small>{category.label}</small>
              </div>
            )}
            {bmi != null && (
              <div>
                <span>{isFa ? 'شاخص توده بدنی' : 'Body mass index'}</span>
                <b>{fmt(bmi)}</b>
                <small>BMI</small>
              </div>
            )}
          </div>
        </div>
      ) : (
        <HealthEmpty
          isFa={isFa}
          caption={isFa ? 'وزنت را ثبت کن یا ترازو را متصل کن' : 'Log weight or connect your scale'}
        />
      )}
    </HealthCardShell>
  )
}
