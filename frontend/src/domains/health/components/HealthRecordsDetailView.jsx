import EnergyDetailsView from '../features/energy-details/EnergyDetailsView.jsx'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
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
    tone: 'indigo', heroImage: 'hero-blood-pressure.webp',
    fields: [
      ['systolic', 'سیستولیک', 'Systolic', 'mmHg'],
      ['diastolic', 'دیاستولیک', 'Diastolic', 'mmHg'],
      ['pulse', 'نبض', 'Pulse', 'bpm'],
    ],
  },
  'body-composition': {
    type: 'body_composition', title: ['ترکیب بدن', 'Body composition'], icon: 'scale', log: '/measurements',
    tone: 'mint', heroImage: 'hero-body-composition.webp',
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
  return metric === 'energy' ? <EnergyDetailsView /> : <OtherHealthRecords metric={metric} />
}

function OtherHealthRecords({ metric }) {
  const config = Object.hasOwn(METRICS, metric) ? METRICS[metric] : null
  const nav = useNavigate()
  const { state } = useLocation()
  const S = useStore(store => store.S)
  const isFa = baseLang(getLang()) === 'fa'
  const locale = isFa ? 'fa-IR' : 'en'
  const [date, setDate] = useState(() => state?.healthDate || todayISO())
  const [retry, setRetry] = useState(0)
  const [result, setResult] = useState(null)
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const share = useShareCard()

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

  const latest = readings[0] || null
  const metricTitle = config.title[isFa ? 0 : 1]
  const buildRecordShareCard = () => {
    const firstField = config.fields.find(([key]) => latest?.[key] != null)
    return {
      kind: 'health-record',
      scope: 'health',
      statKey: config.type,
      isFa,
      themeId: 'arctic',
      eyebrow: isFa ? 'رکوردهای Health Connect' : 'Health Connect Records',
      title: metricTitle,
      subtitle: date,
      hero: firstField
        ? {
            label: isFa ? firstField[1] : firstField[2],
            value: format.format(latest[firstField[0]]),
            unit: firstField[3],
            caption: isFa ? `${format.format(readings.length)} ثبت در این بازه` : `${readings.length} readings in range`,
            trend: 'flat',
          }
        : {
            label: isFa ? 'تعداد ثبت‌ها' : 'Readings logged',
            value: format.format(readings.length),
            unit: isFa ? 'رکورد' : 'records',
            caption: date,
            trend: 'flat',
          },
      metrics: config.fields
        .filter(([key]) => latest?.[key] != null)
        .slice(0, 3)
        .map(([key, fa, en, unit]) => ({
          label: isFa ? fa : en,
          value: format.format(latest[key]),
          sub: unit,
          tone: 'info',
        })),
      quote: isFa ? 'پایش دقیق داده‌های زیستی، تصمیم‌های تمرینی و سلامتی را هدفمند می‌کند.' : 'Consistent biometric tracking powers smarter health decisions.',
      hashtags: isFa ? ['#سلامت', '#بیوپاد'] : ['#HealthConnect', '#BioPad'],
    }
  }

  return (
    <div className="narrow space-y-4 pb-24 relative isolate min-h-screen">
      <PageHeader
        title={metricTitle}
        subtitle={isFa ? 'گزارش سنسورهای سلامت' : 'Health Connect readings'}
        icon={config.icon}
        iconColor={config.tone || 'blue'}
        heroImage={config.heroImage}
        onBack={() => nav('/health')}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? `راهنمای ${metricTitle}` : `${metricTitle} guide`}
        onShare={() => share.open(buildRecordShareCard())}
        shareTitle={isFa ? `اشتراک‌گذاری گزارش ${metricTitle}` : `Share ${metricTitle}`}
      />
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

      <PageInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
        isFa={isFa}
        icon={config.icon}
        tone="blue"
        category={isFa ? 'داده‌های Health Connect' : 'Health Connect Data'}
        title={isFa ? `راهنمای ${metricTitle}` : `${metricTitle} Guide`}
        bannerTitle={isFa ? 'همگام‌سازی خودکار از پایشگرها:' : 'Automatic Sensor Sync:'}
        bannerText={isFa
          ? 'این رکوردها به‌صورت مستقیم از Health Connect خوانده می‌شوند تا روند روزانه و تغییرات کلیدی سلامت شما بدون ورود دستی ثبت شود.'
          : 'Readings are synced from Health Connect so your daily health trends stay up to date automatically.'}
        pillars={isFa ? [
          {
            tone: 'blue',
            icon: config.icon,
            tag: 'پایش مداوم',
            title: 'روند مهم‌تر از یک عدد تکی است',
            desc: 'برای تفسیر درست شاخص‌های زیستی، مقادیر چند روز متوالی را در شرایط مشابه (مثلاً صبح پس از بیداری) مقایسه کنید.',
            chips: ['همگام‌سازی خودکار', 'مقایسه روندی', 'ثبت دقیق'],
          },
        ] : [
          {
            tone: 'blue',
            icon: config.icon,
            tag: 'Trend View',
            title: 'Trends matter more than single readings',
            desc: 'Compare readings across several consecutive days under consistent conditions for the clearest health signal.',
            chips: ['Auto sync', 'Trend comparison', 'Reliable baseline'],
          },
        ]}
      />

      <ShareCardStudio {...share.studioProps} />
    </div>
  )
}
