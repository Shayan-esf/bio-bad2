import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import DateStrip from '@shared/ui/DateStrip.jsx'
import { recordTime } from '../model/provider-records.js'
import { fetchHealthDetailRecords } from '../platform/health-detail-data.js'

const METRICS = {
  menstruation: {
    type: 'menstruation', title: ['دوره‌های ثبت‌شده', 'Recorded periods'], icon: 'flower', log: '/womens',
    fields: [], historyDays: 30,
  },
  'blood-pressure': {
    type: 'blood_pressure', title: ['فشار خون', 'Blood pressure'], icon: 'activity',
    fields: [
      ['systolic', 'سیستولیک', 'Systolic', 'mmHg'],
      ['diastolic', 'دیاستولیک', 'Diastolic', 'mmHg'],
      ['pulse', 'نبض', 'Pulse', 'bpm'],
    ],
  },
  energy: {
    type: 'calories', title: ['انرژی مصرف‌شده', 'Energy expenditure'], icon: 'flame', log: '/calories',
    fields: [
      ['activeCalories', 'کالری فعال', 'Active calories', 'kcal'],
      ['totalCalories', 'کل کالری مصرف‌شده', 'Total calories burned', 'kcal'],
    ],
  },
  'body-composition': {
    type: 'body_composition', title: ['ترکیب بدن', 'Body composition'], icon: 'scale', log: '/measurements',
    fields: [
      ['weightKg', 'وزن', 'Weight', 'kg'],
      ['boneMassKg', 'تودهٔ استخوان', 'Bone mass', 'kg'],
      ['leanMassKg', 'تودهٔ بدون چربی', 'Lean body mass', 'kg'],
      ['bodyFatPercent', 'چربی بدن', 'Body fat', '%'],
    ],
  },
}

export default function HealthRecordsDetailView() {
  const { metric } = useParams()
  const config = Object.hasOwn(METRICS, metric) ? METRICS[metric] : null
  const nav = useNavigate()
  const { state } = useLocation()
  const S = useStore(store => store.S)
  const isFa = baseLang(getLang()) === 'fa'
  const locale = isFa ? 'fa-IR' : 'en'
  const [date, setDate] = useState(() => state?.healthDate || todayISO())
  const [retry, setRetry] = useState(0)
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!config) return
    let active = true
    fetchHealthDetailRecords({ date, type: config.type, historyDays: config.historyDays })
      .then(response => {
        if (active) setResult({ key: `${metric}/${date}/${retry}`, ...response })
      }).catch(() => {
        if (active) setResult({ key: `${metric}/${date}/${retry}`, ok: false, records: [] })
      })
    return () => { active = false }
  }, [config, metric, date, retry])

  if (!config) return null
  const response = result?.key === `${metric}/${date}/${retry}` ? result : null
  const readings = [...(response?.records ?? [])].reverse()
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })

  return (
    <div className="narrow space-y-4 pb-24">
      <PageHeader title={config.title[isFa ? 0 : 1]} icon={config.icon} onBack={() => nav('/health')} />
      <DateStrip selectedIso={date} onSelectIso={setDate} S={S} icon={config.icon} />
      <section className="space-y-3" aria-busy={!response}>
        {!response && <p className="muted" role="status">{isFa ? 'در حال خواندن داده‌ها…' : 'Loading readings…'}</p>}
        {response && !response.ok && (
          <button type="button" className="btn" onClick={() => setRetry(count => count + 1)}>
            {isFa ? 'خواندن داده‌ها ناموفق بود. تلاش دوباره' : 'Could not load readings. Retry'}
          </button>
        )}
        {response?.ok && !readings.length && <p className="muted">{isFa ? 'در این بازه داده‌ای در Health Connect ثبت نشده است.' : 'No Health Connect readings for this range.'}</p>}
        {readings.map((record, index) => {
          const time = recordTime(record)
          return (
            <article key={`${time}-${index}`} className="card p-4">
              {config.type === 'menstruation' ? (
                <p className="font-semibold">
                  {new Date(record.start).toLocaleDateString(locale)} – {new Date(record.end).toLocaleDateString(locale)}
                </p>
              ) : time > 0 && <p className="muted small">{new Date(time).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}</p>}
              <dl className="grid gap-2">
                {config.fields.filter(([key]) => record[key] != null).map(([key, fa, en, unit]) => (
                  <div key={key} className="flex justify-between gap-2">
                    <dt>{isFa ? fa : en}</dt>
                    <dd dir="ltr" className="font-semibold">{format.format(record[key])} {unit}</dd>
                  </div>
                ))}
              </dl>
            </article>
          )
        })}
      </section>
      {config.log && <Link className="btn" to={config.log}>{isFa ? 'باز کردن دفتر ثبت' : 'Open log'}</Link>}
    </div>
  )
}
