import { useMemo, useState } from 'react'

export function decodeStravaPolyline(encoded) {
  if (typeof encoded !== 'string' || encoded.length > 1000000) return []
  let index = 0
  let lat = 0
  let lng = 0
  const points = []
  const read = () => {
    let value = 0
    for (let shift = 0; index < encoded.length && shift <= 25; shift += 5) {
      const byte = encoded.charCodeAt(index++) - 63
      if (byte < 0 || byte > 63) break
      value |= (byte & 31) << shift
      if (byte < 32) return value & 1 ? ~(value >> 1) : value >> 1
    }
    return NaN
  }
  while (index < encoded.length) {
    lat += read()
    lng += read()
    if (!Number.isFinite(lat) || Math.abs(lat) > 9000000 || !Number.isFinite(lng) || Math.abs(lng) > 18000000) return []
    points.push([lat / 100000, lng / 100000])
  }
  return points
}

function project(points) {
  if (!points.length) return []
  const rad = Math.PI / 180
  const longitude = lon => ((lon - points[0][1] + 540) % 360) - 180
  const x = points.map(([lat, lon]) => longitude(lon) * Math.cos(points[0][0] * rad))
  const y = points.map(([lat]) => lat - points[0][0])
  const bounds = values => values.reduce(([low, high], value) => [Math.min(low, value), Math.max(high, value)], [Infinity, -Infinity])
  const [left, right] = bounds(x)
  const [bottom, top] = bounds(y)
  const scale = 1 / Math.max((right - left) / 308, (top - bottom) / 188, 0.00000001)
  return x.map((value, i) => [170 + (value - (left + right) / 2) * scale, 110 - (y[i] - (top + bottom) / 2) * scale])
}

const streamsMeta = [
  ['altitude', 'ارتفاع', 'Elevation', 'm'],
  ['heartrate', 'ضربان', 'Heart rate', 'bpm'],
  ['velocity_smooth', 'سرعت', 'Speed', 'km/h', 3.6],
  ['cadence', 'کادنس', 'Cadence', 'rpm'],
  ['watts', 'توان', 'Power', 'W'],
  ['temp', 'دمای محیط', 'Temperature', '°C'],
  ['grade_smooth', 'شیب', 'Grade', '%'],
]

function ActivityChart({ data, progress, label }) {
  const samples = data.flatMap((value, index) => Number.isFinite(value) ? [{ value, index }] : [])
  if (samples.length < 2) return null
  const [low, high] = samples.reduce(([min, max], { value }) => [Math.min(min, value), Math.max(max, value)], [Infinity, -Infinity])
  const x = index => 8 + index * 304 / (data.length - 1)
  const y = value => 88 - (value - low) * 76 / (high - low || 1)
  const points = samples.filter((_, index) => index % Math.ceil(samples.length / 900) === 0 || index === samples.length - 1)
  return <svg viewBox="0 0 320 96" className="block h-24 w-full text-sky-600" role="img" aria-label={label}>
    <path d="M8 88H312" stroke="currentColor" opacity=".22" />
    <polyline points={points.map(({ value, index }) => [x(index), y(value)].join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="2" />
    <path d={`M${x(progress * (data.length - 1))} 8V88`} stroke="currentColor" opacity=".55" />
  </svg>
}

export default function StravaActivityDetails({ activity, streams, isFa }) {
  const copy = (fa, en) => isFa ? fa : en
  const format = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { maximumFractionDigits: 1 }).format
  const [progress, setProgress] = useState(0)
  const [zoom, setZoom] = useState(false)
  const available = streamsMeta.filter(([key]) => streams[key]?.data?.some(Number.isFinite))
  const [field, setField] = useState(available[0]?.[0])
  const streamRoute = streams.latlng?.data
  const route = useMemo(() => {
    const valid = Array.isArray(streamRoute) && streamRoute.length > 1
      && streamRoute.every(point => Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1]))
    return project(valid ? streamRoute : decodeStravaPolyline(activity.map?.polyline || activity.map?.summary_polyline))
  }, [streamRoute, activity.map])
  const hasTrack = route.length > 1
  const syncedTrack = hasTrack && streamRoute?.length === route.length
  const point = route[Math.round(progress * (route.length - 1))]
  const getSample = key => {
    const list = streams[key]?.data
    return list?.[Math.round(progress * (list.length - 1))]
  }
  const selectedStream = available.find(([key]) => field === key)
  const chart = selectedStream ? streams[field].data.map(value => Number.isFinite(value) ? value * (selectedStream[4] ?? 1) : null) : []
  const metrics = [
    [copy('مسافت', 'Distance'), activity.distance == null ? null : activity.distance / 1000, 'km'],
    [copy('زمان حرکت', 'Moving time'), activity.moving_time == null ? null : activity.moving_time / 60, 'min'],
    [copy('زمان کل', 'Elapsed time'), activity.elapsed_time == null ? null : activity.elapsed_time / 60, 'min'],
    [copy('صعود', 'Elevation gain'), activity.total_elevation_gain, 'm'],
    [copy('میانگین سرعت', 'Average speed'), activity.average_speed == null ? null : activity.average_speed * 3.6, 'km/h'],
    [copy('بیشینه سرعت', 'Max speed'), activity.max_speed == null ? null : activity.max_speed * 3.6, 'km/h'],
    [copy('میانگین ضربان', 'Average HR'), activity.average_heartrate, 'bpm'],
    [copy('بیشینه ضربان', 'Max HR'), activity.max_heartrate, 'bpm'],
    [copy('میانگین توان', 'Average power'), activity.average_watts, 'W'],
    [copy('بیشینه توان', 'Max power'), activity.max_watts, 'W'],
    [copy('میانگین کادنس', 'Average cadence'), activity.average_cadence, 'rpm'],
    [copy('انرژی', 'Energy'), activity.calories, 'kcal'],
  ]
  const splits = activity.laps?.length ? activity.laps : activity.splits_metric || []

  return (
    <div className="mb-3 space-y-4 rounded-2xl bg-[var(--surface-2)] p-3">
      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div><h3 className="m-0 text-sm font-bold">{copy('نقشهٔ مسیر', 'Route map')}</h3><p className="m-0 text-xs text-[var(--label-2)]">{copy('نمای مسیر ثبت‌شده در Strava', 'Track recorded in Strava')}</p></div>
          {hasTrack && <button className="btn" aria-pressed={zoom} onClick={() => setZoom(value => !value)}>{zoom ? copy('نمای کامل', 'Fit route') : copy('بزرگ‌نمایی', 'Zoom')}</button>}
        </div>
        {hasTrack ? (
          <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            <svg viewBox={zoom ? `${point[0] - 85} ${point[1] - 55} 170 110` : '0 0 340 220'} className="block h-52 w-full text-sky-600" role="img" aria-label={copy('رد مسیر با نشان شروع، پایان و موقعیت انتخابی', 'Route trace with start, finish and selected position')}>
              <polyline points={route.filter((_, i) => i % Math.ceil(route.length / 3500) === 0 || i === route.length - 1).map(pair => pair.join(',')).join(' ')} stroke="currentColor" strokeWidth="3" vectorEffect="non-scaling-stroke" fill="none" strokeLinejoin="round" />
              <circle cx={route[0][0]} cy={route[0][1]} r="4" fill="#16a34a" />
              <circle cx={route.at(-1)[0]} cy={route.at(-1)[1]} r="4" fill="#ea580c" />
              <circle cx={point[0]} cy={point[1]} r="5" fill="white" stroke="currentColor" strokeWidth="2" />
            </svg>
          </div>
        ) : <p className="m-0 text-sm text-[var(--label-2)]">{copy('برای این فعالیت مسیر GPS در دسترس نیست.', 'No GPS track is available for this activity.')}</p>}
        {hasTrack && <div className="flex flex-wrap gap-3 text-xs text-[var(--label-2)]">
          <span><span className="me-1 text-green-600" aria-hidden="true">●</span>{copy('شروع', 'Start')}</span>
          <span><span className="me-1 text-orange-600" aria-hidden="true">●</span>{copy('پایان', 'Finish')}</span>
        </div>}
        {selectedStream && <div>
          <select className="input w-full" aria-label={copy('دادهٔ نمودار', 'Chart metric')} value={field} onChange={event => setField(event.target.value)}>{available.map(([key, fa, en]) => <option key={key} value={key}>{copy(fa, en)}</option>)}</select>
          <ActivityChart data={chart} progress={progress} label={copy(selectedStream[1], selectedStream[2])} />
        </div>}
        {(hasTrack || selectedStream) && <div className="space-y-1">
          <label className="block text-xs" htmlFor={`strava-point-${activity.id}`}>{copy('مرور نقاط فعالیت', 'Scrub activity')}</label>
          <input id={`strava-point-${activity.id}`} type="range" dir="ltr" className="w-full accent-sky-600" min="0" max="1000" value={Math.round(progress * 1000)} onChange={event => setProgress(Number(event.target.value) / 1000)} />
          <p className="m-0 text-xs text-[var(--label-2)]">
            {[
              (!hasTrack || syncedTrack) && Number.isFinite(getSample('time')) ? format(getSample('time') / 60) + ' min' : null,
              (!hasTrack || syncedTrack) && Number.isFinite(getSample('distance')) ? format(getSample('distance') / 1000) + ' km' : null,
              selectedStream && Number.isFinite(getSample(field)) ? format(getSample(field) * (selectedStream[4] ?? 1)) + ' ' + selectedStream[3] : null,
            ].filter(Boolean).join(' · ')}
          </p>
        </div>}
        <a className="btn" href={`https://www.strava.com/activities/${activity.id}`} target="_blank" rel="noopener noreferrer">{copy('مشاهدهٔ فعالیت در Strava', 'View on Strava')}</a>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-bold">{copy('شاخص‌های تمرین', 'Activity metrics')}</h3>
        <dl className="m-0 grid grid-cols-2 gap-2">
          {metrics.filter(([, value]) => Number.isFinite(value)).map(([label, value, unit]) => (
            <div className="rounded-xl bg-[var(--surface)] p-2" key={label}><dt className="text-xs text-[var(--label-2)]">{label}</dt><dd className="m-0 font-bold"><bdi>{format(value)} {unit}</bdi></dd></div>
          ))}
        </dl>
        {activity.description && <p className="mb-0 mt-2 whitespace-pre-wrap text-sm">{activity.description}</p>}
      </section>
      {!!splits.length && <details>
        <summary className="cursor-pointer text-sm font-bold">{activity.laps?.length ? copy('دورها', 'Laps') : copy('تفکیک مسیر', 'Splits')}</summary>
        <ol className="space-y-2 ps-5 text-sm">{splits.map((lap, index) => <li key={lap.id ?? index}><bdi>{format((lap.distance || 0) / 1000)} km · {format((lap.moving_time || 0) / 60)} min{Number.isFinite(lap.average_heartrate) ? ` · ${format(lap.average_heartrate)} bpm` : ''}</bdi></li>)}</ol>
      </details>}
      {!!activity.segment_efforts?.length && <details>
        <summary className="cursor-pointer text-sm font-bold">{copy('بخش‌های Strava', 'Strava segments')}</summary>
        <ul className="space-y-2 ps-5 text-sm">{activity.segment_efforts.map(effort => <li key={effort.id}>{effort.name} · <bdi>{format((effort.elapsed_time || 0) / 60)} min</bdi></li>)}</ul>
      </details>}
      {!!activity.best_efforts?.length && <details>
        <summary className="cursor-pointer text-sm font-bold">{copy('بهترین زمان‌های فعالیت', 'Best efforts')}</summary>
        <ul className="space-y-2 ps-5 text-sm">{activity.best_efforts.map(effort => <li key={effort.id}>{effort.name} · <bdi>{format((effort.elapsed_time || 0) / 60)} min</bdi></li>)}</ul>
      </details>}
    </div>
  )
}
