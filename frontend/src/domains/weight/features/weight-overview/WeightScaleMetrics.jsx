import { useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { Link } from 'react-router-dom'
import { fmtDate } from '@shared/lib/i18n/format.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { fetchHealthDetailRecords } from '@domains/health/platform/health-detail-data.js'
import { healthRecordDate, recordTime } from '@domains/health/model/provider-records.js'

const METRICS = [
  { key: 'weightKg', fa: 'وزن ترازو', en: 'Scale weight', icon: 'scale', sample: 76.4 },
  { key: 'bodyFatPercent', fa: 'درصد چربی بدن', en: 'Body fat', icon: 'activity', sample: 21.3 },
  { key: 'leanMassKg', fa: 'تودهٔ بدون چربی', en: 'Lean body mass', icon: 'figureStrength', sample: 60.1 },
  { key: 'boneMassKg', fa: 'تودهٔ استخوان', en: 'Bone mass', icon: 'dumbbell', sample: 3.2 },
]

export default function WeightScaleMetrics({ date, isFa, isAdmin, unit }) {
  const [request, setRequest] = useState(0)
  const [result, setResult] = useState(null)
  const requestKey = `${date}/${request}`
  const platform = Capacitor.getPlatform()
  const provider = platform === 'ios' ? 'Apple Health' : platform === 'android' ? 'Health Connect' : 'Health Connect / Apple Health'
  const native = platform === 'android' || platform === 'ios'

  useEffect(() => {
    let active = true
    fetchHealthDetailRecords({ date, type: 'body_composition', historyDays: 30, limit: 1000, force: request > 0 })
      .then(data => {
        if (active) setResult({ ...data, key: requestKey })
      })
      .catch(() => {
        if (active) setResult({ ok: false, key: requestKey })
      })
    return () => { active = false }
  }, [date, request, requestKey])

  const current = result?.key === requestKey ? result : null
  const metrics = METRICS.map(metric => ({
    ...metric,
    record: current?.records?.findLast(entry => Number.isFinite(entry[metric.key]) && entry[metric.key] > 0),
  }))
  const hasData = metrics.some(metric => metric.record)
  const preview = Boolean(isAdmin && current?.ok && !hasData)
  const number = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { maximumFractionDigits: 1 })

  return (
    <section className="card card-energy" aria-labelledby="weight-scale-metrics" aria-busy={!current}>
      <div className="flex items-center justify-between gap-2">
        <div className="weight-detail-heading">
          <CardIcon name="scale" tone="peach" size="md" />
          <div className="min-w-0">
            <h2 id="weight-scale-metrics">{isFa ? 'ترکیب بدن از ترازو' : 'Smart scale measurements'}</h2>
            <p>{isFa ? 'آخرین اندازه‌گیری‌های ۳۰ روز گذشته' : 'Latest readings from the past 30 days'}</p>
          </div>
        </div>
        {native && (
          <button type="button" className="weight-detail-secondary shrink-0 text-xs" disabled={!current}
            onClick={() => setRequest(value => value + 1)}>
            {isFa ? 'به‌روزرسانی' : 'Refresh'}
          </button>
        )}
      </div>

      {!current && <p className="mt-3 text-xs" role="status">{isFa ? 'در حال خواندن داده‌های ترازو…' : 'Reading scale data…'}</p>}
      {current && !current.ok && <p className="mt-3 text-xs" role="status">
        {isFa ? 'دریافت داده ممکن نشد. اتصال را بررسی کنید و دوباره تلاش کنید.' : 'Could not load readings. Check the connection and try again.'}
      </p>}
      {current && !hasData && !preview && (
        <div className="my-4 grid justify-items-center gap-2 rounded-2xl bg-[var(--weight-tint)] p-4 text-center">
          <CardIcon name="scale" tone="peach" size="lg" />
          <h3 className="m-0 text-sm font-bold">{isFa ? 'ترازوی هوشمندت را وصل کن' : 'Connect your smart scale'}</h3>
          <p className="m-0 max-w-sm text-xs text-[var(--label-2)]">
            {isFa
              ? `همگام‌سازی اپ ترازو با ${provider} را فعال کن. سپس در بخش سلامت بیوپاد، دسترسی وزن و ترکیب بدن را بده و یک اندازه‌گیری ثبت کن.`
              : `Enable sync in your scale app with ${provider}. Then grant BioPad access to weight and body composition in Health and take a measurement.`}
          </p>
          {!native && <p className="m-0 text-xs text-[var(--label-2)]">{isFa ? 'اتصال و خواندن ترازو در اپ موبایل انجام می‌شود.' : 'Connect and read your scale in the mobile app.'}</p>}
          <Link className="weight-detail-secondary inline-flex items-center text-xs font-bold" to="/health">
            {isFa ? 'رفتن به بخش سلامت' : 'Open Health'}
          </Link>
        </div>
      )}
      {preview && <p className="mt-3 rounded-xl bg-[var(--weight-tint)] p-2 text-xs font-bold" role="status">
        {isFa ? 'پیش‌نمایش ادمین · اعداد نمونه‌اند' : 'Admin preview · Sample values'}
      </p>}

      <dl className="mb-0 mt-3 grid grid-cols-2 gap-2">
        {metrics.map(({ key, fa, en, icon, sample, record }) => {
          const value = preview ? sample : record?.[key]
          const isPercent = key === 'bodyFatPercent'
          const isPounds = unit === 'lb' && !isPercent
          const label = isPercent ? (isFa ? '٪' : '%') : isPounds ? (isFa ? 'پوند' : 'lb') : (isFa ? 'کیلوگرم' : 'kg')
          const day = record ? healthRecordDate(recordTime(record), record.zoneOffsetSeconds) : null
          return (
            <div key={key} className="min-w-0 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5">
              <dt className="flex items-center gap-1.5 text-xs font-bold">
                <CardIcon name={icon} tone="peach" size="sm" />
                <span>{isFa ? fa : en}</span>
              </dt>
              <dd className="mx-0 mb-0 mt-2 text-base font-black">
                {value == null ? '—' : <>{number.format(isPounds ? value * 2.2046226218 : value)} <span className="text-xs font-medium">{label}</span></>}
                <span className="mt-1 block text-[10px] font-medium text-[var(--label-2)]">
                  {day ? fmtDate(day) : !preview && (isFa ? 'داده‌ای ثبت نشده' : 'No reading')}
                </span>
              </dd>
            </div>
          )
        })}
      </dl>
      {hasData && <Link className="weight-detail-secondary mt-3 inline-flex items-center text-xs font-bold"
        to="/health/records/body-composition">
        {isFa ? 'سابقهٔ اندازه‌گیری‌های ترازو' : 'Scale measurement history'}
      </Link>}
    </section>
  )
}
