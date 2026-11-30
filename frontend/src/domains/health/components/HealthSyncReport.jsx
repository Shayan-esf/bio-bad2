const LABELS = {
  empty: ['Health Connect در بازهٔ بررسی‌شده برای این شاخص‌ها داده‌ای برنگرداند', 'Health Connect returned no data for these metrics in the checked range'],
  permission: ['مجوز خواندن لازم است', 'Read permission required'],
  unsupported: ['روی این دستگاه پشتیبانی نمی‌شود', 'Unavailable on this device'],
  failed: ['خواندن از Health Connect ناموفق بود', 'Could not read from Health Connect'],
  unknown: ['وضعیت داده قابل تشخیص نبود', 'Data availability could not be determined'],
  received: ['داده دریافت شد', 'Data received'],
}

export default function HealthSyncReport({ report, isFa }) {
  if (!report) return null
  const name = isFa ? 'fa' : 'en'
  const time = new Date(report.timestamp).toLocaleTimeString(isFa ? 'fa-IR' : undefined, { hour: '2-digit', minute: '2-digit' })

  return (
    <section className="card space-y-3 p-4" role="status">
      <h3 className="font-semibold">{isFa ? 'نتیجهٔ سینک Health Connect' : 'Health Connect sync result'} · {time}</h3>
      <p className="muted small">{isFa
        ? 'گام، مسافت و کالری امروز، اکسیژن و دمای پوست تا ۲۹ روز، سایر شاخص‌ها ۷ روز گذشته'
        : 'Steps, distance and calories today, oxygen and skin temperature up to 29 days, other metrics the past 7 days'}</p>
      <dl className="space-y-2 text-sm">
        {Object.entries(LABELS).map(([result, labels]) => {
          const metrics = report.metrics.filter(metric => metric.result === result)
          if (!metrics.length) return null
          return (
            <div key={result}>
              <dt className="font-medium">{labels[isFa ? 0 : 1]}</dt>
              <dd className="muted">{metrics.map(metric => metric[name]).join(isFa ? '، ' : ', ')}</dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}
