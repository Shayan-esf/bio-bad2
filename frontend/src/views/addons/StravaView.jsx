import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import { api } from '@shared/api/api.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { useStore } from '@store/core/useStore.js'
import StravaActivityDetails from './StravaActivityDetails.jsx'

const endpoint = '/api/strava/'
const sportFa = {
  Run: 'دویدن', TrailRun: 'دویدن در طبیعت', Ride: 'دوچرخه‌سواری', VirtualRide: 'دوچرخهٔ ثابت',
  MountainBikeRide: 'دوچرخهٔ کوهستان', Walk: 'پیاده‌روی', Hike: 'کوه‌پیمایی',
  Swim: 'شنا', WeightTraining: 'تمرین وزنه', Workout: 'تمرین', Rowing: 'قایقرانی', Yoga: 'یوگا',
}
const messages = {
  strava_not_configured: ['اتصال Strava هنوز روی سرور فعال نشده است.', 'Strava is not configured on this server.'],
  strava_rate_limit: ['سقف درخواست‌های Strava پر شده است. کمی بعد دوباره تلاش کنید.', 'Strava’s request limit was reached. Try again later.'],
  strava_authorization_expired: ['دسترسی Strava منقضی شده. دوباره حساب را متصل کنید.', 'Strava access expired. Reconnect your account.'],
  strava_permission_required: ['دسترسی به این داده در Strava فعال نیست.', 'Strava has not granted access to these data.'],
  strava_activity_missing: ['این فعالیت در دسترس نیست.', 'This activity is unavailable.'],
}

export default function StravaView() {
  const uid = useStore(state => state.user?.id)
  return <StravaDashboard key={uid || 'guest'} />
}

function StravaDashboard() {
  const isFa = baseLang(getLang()) === 'fa'
  const lang = isFa ? 'fa-IR' : 'en'
  const copy = (fa, en) => isFa ? fa : en
  const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 })
  const format = value => number.format(value)
  const [params, setParams] = useSearchParams()
  const outcome = params.get('connection')
  const [connection, setConnection] = useState(null)
  const [connectUrl, setConnectUrl] = useState('')
  const [action, setAction] = useState('')
  const [failure, setFailure] = useState('')
  const [notice, setNotice] = useState(outcome || '')
  const [reload, setReload] = useState(0)
  const [activities, setActivities] = useState([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(false)
  const [sport, setSport] = useState('')
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(null)
  const [detailError, setDetailError] = useState('')
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const share = useShareCard()
  const errorText = code => {
    const text = messages[code]
    return text ? copy(...text) : copy('دریافت اطلاعات Strava ممکن نشد. دوباره تلاش کنید.', 'Could not load Strava data. Try again.')
  }
  const refresh = useCallback(() => {
    setPage(1)
    setReload(count => count + 1)
  }, [])

  useEffect(() => {
    if (outcome) setParams({}, { replace: true })
  }, [outcome, setParams])

  useEffect(() => {
    const onReturn = () => { if (document.visibilityState === 'visible') refresh() }
    document.addEventListener('visibilitychange', onReturn)
    return () => document.removeEventListener('visibilitychange', onReturn)
  }, [refresh])

  useEffect(() => {
    let active = true
    api(endpoint + 'status').then(value => {
      if (active) {
        setConnection(value)
        if (value.connected) setConnectUrl('')
      }
    }).catch(error => { if (active) setFailure(error.data?.error || 'failed') })
    return () => { active = false }
  }, [reload])

  const connected = connection?.connected === true
  useEffect(() => {
    if (!connected) return
    let active = true
    setLoading(true)
    api(endpoint + 'activities?page=' + page).then(result => {
      if (!active) return
      setFailure('')
      setActivities(previous => page === 1 ? result.activities
        : [...new Map([...previous, ...result.activities].map(item => [item.id, item])).values()])
      setHasMore(result.hasMore)
    }).catch(error => {
      if (active) {
        setFailure(error.data?.error || 'failed')
        setHasMore(false)
      }
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [connected, reload, page])

  useEffect(() => {
    if (!selected || !connected) return
    let active = true
    api(endpoint + 'activity?id=' + selected).then(result => {
      if (active) setDetail(result)
    }).catch(error => {
      if (active) setDetailError(error.data?.error || 'failed')
    })
    return () => { active = false }
  }, [connected, selected])

  async function connect() {
    setAction('connect')
    setFailure('')
    setNotice('')
    try {
      const { url } = await api(endpoint + 'connect', { method: 'POST' })
      setConnectUrl(url)
    } catch (error) { setFailure(error.data?.error || 'failed') }
    finally { setAction('') }
  }

  async function disconnect() {
    if (!window.confirm(copy('اتصال حساب Strava قطع شود؟', 'Disconnect your Strava account?'))) return
    setAction('disconnect')
    try {
      const result = await api(endpoint + 'connection', { method: 'DELETE' })
      setConnection(old => ({ ...old, connected: false }))
      setActivities([])
      setSelected(null)
      setDetail(null)
      setSport('')
      setFailure('')
      setNotice(result.revoked ? '' : 'local_disconnect')
    } catch (error) { setFailure(error.data?.error || 'failed') }
    finally { setAction('') }
  }

  const sports = [...new Set(activities.map(item => item.sport_type || item.type).filter(Boolean))]
  const filtered = sport ? activities.filter(item => (item.sport_type || item.type) === sport) : activities
  const totals = useMemo(() => filtered.reduce((sum, item) => ({
    distance: sum.distance + (item.distance || 0),
    minutes: sum.minutes + (item.moving_time || 0) / 60,
    ascent: sum.ascent + (item.total_elevation_gain || 0),
  }), { distance: 0, minutes: 0, ascent: 0 }), [filtered])

  const buildStravaShareCard = () => ({
    kind: 'strava',
    scope: 'strava',
    statKey: 'strava',
    isFa,
    themeId: 'ember',
    eyebrow: 'Strava × BioPad',
    title: copy('خلاصهٔ فعالیت‌های استراوا', 'Strava Activities Summary'),
    subtitle: connected ? copy('همگام‌شده با حساب استراوا', 'Synced with Strava') : copy('فعالیت‌ها و مسیرهای ورزشی', 'Activities and routes'),
    hero: {
      label: copy('مسافت کل بارگذاری‌شده', 'Total distance'),
      value: filtered.length ? format(totals.distance / 1000) : '0',
      unit: copy('کیلومتر', 'km'),
      caption: copy(`${format(filtered.length)} فعالیت ثبت‌شده`, `${filtered.length} activities loaded`),
      trend: filtered.length > 0 ? 'up' : 'flat',
    },
    metrics: [
      { label: copy('زمان حرکت', 'Moving time'), value: filtered.length ? format(totals.minutes) : '—', sub: copy('دقیقه', 'min'), tone: 'accent' },
      { label: copy('صعود کل', 'Elevation'), value: filtered.length ? format(totals.ascent) : '—', sub: copy('متر', 'm'), tone: 'info' },
      { label: copy('فعالیت‌ها', 'Activities'), value: format(filtered.length), sub: copy('جلسه', 'sessions'), tone: 'success' },
    ],
    quote: copy('هر کیلومتر ثبت‌شده، استقامت هوازی و آمادگی قلبی را یک پله جلوتر می‌برد.', 'Every logged kilometer builds lasting aerobic endurance.'),
    hashtags: isFa ? ['#استراوا', '#دویدن', '#بیوپاد'] : ['#Strava', '#BioPad'],
  })

  return (
    <main className="narrow space-y-4 pb-24 relative isolate min-h-screen">
      <PageHeader
        title="Strava"
        sub={copy('فعالیت‌ها و مسیرهای ورزشی', 'Activities and routes')}
        icon="activity"
        iconColor="peach"
        heroImage="hero-strava.webp"
        backTo="/addons/strava"
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={copy('راهنمای اتصال و همگام‌سازی Strava', 'Strava sync guide')}
        onShare={() => share.open(buildStravaShareCard())}
        shareTitle={copy('اشتراک‌گذاری خلاصه فعالیت‌های Strava', 'Share Strava summary')}
      />
      <section className="card blue space-y-3 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="m-0 text-base font-bold">{copy('حساب Strava', 'Strava account')}</h2>
            <p className="m-0 mt-1 text-xs text-[var(--label-2)]">{connected ? copy('متصل · فعالیت‌ها فقط برای شما نمایش داده می‌شوند.', 'Connected · Activity data is visible only to you.') : copy('حساب خود را برای مشاهدهٔ تمرین‌ها و مسیرها متصل کنید.', 'Connect to view your activities and routes.')}</p>
          </div>
          {(connected || connectUrl || !connection) && <button className="btn" disabled={loading || !!action} onClick={refresh}>{copy('تازه‌سازی', 'Refresh')}</button>}
        </div>
        {connection?.configured === false && <p className="m-0 text-sm" role="status">{errorText('strava_not_configured')}</p>}
        {connection?.configured && !connected && <p className="m-0 text-xs text-[var(--label-2)]">{copy('مجوز فقط برای خواندن فعالیت‌هاست و می‌تواند فعالیت‌های خصوصی شما را هم شامل شود.', 'Read-only access may include activities marked Only You.')}</p>}
        {connection?.configured && (!connected || failure === 'strava_authorization_expired' || connectUrl) && (
          connectUrl
            ? <a className="btn primary" href={connectUrl} target="_blank" rel="noopener noreferrer">{copy('ادامه در Strava', 'Continue in Strava')}</a>
            : <button className="btn primary" disabled={!!action} onClick={connect}>{copy('اتصال حساب', 'Connect account')}</button>
        )}
        {connected && <button className="btn" disabled={!!action} onClick={disconnect}>{copy('قطع اتصال', 'Disconnect')}</button>}
        {connectUrl && <p className="m-0 text-xs">{copy('بعد از تأیید، به بیوپاد برگردید و در صورت نیاز تازه‌سازی کنید.', 'After approving, return to BioPad and refresh if needed.')}</p>}
        {notice && notice !== 'connected' && <p className="m-0 text-sm" role="status">{notice === 'local_disconnect'
          ? copy('اتصال از بیوپاد حذف شد. دسترسی را می‌توانید در تنظیمات Strava هم مدیریت کنید.', 'Disconnected from BioPad. You can also manage access in Strava settings.')
          : copy('اتصال تکمیل نشد. دوباره تلاش کنید.', 'Connection was not completed. Try again.')}</p>}
        {failure && <p className="m-0 text-sm" role="alert">{errorText(failure)}</p>}
      </section>

      {connected && (
        <section className="card space-y-3 p-4">
          <div>
            <h2 className="m-0 text-base font-bold">{copy('فعالیت‌ها', 'Activities')}</h2>
            <p className="m-0 mt-1 text-xs text-[var(--label-2)]">{copy('خلاصهٔ فعالیت‌های بارگذاری‌شده', 'Summary of loaded activities')}</p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[[totals.distance / 1000, copy('کیلومتر', 'km')], [totals.minutes, copy('دقیقه حرکت', 'moving min')], [totals.ascent, copy('متر صعود', 'm ascent')]].map(([value, label]) => (
              <div key={label} className="rounded-xl bg-[var(--surface-2)] p-2"><strong className="block">{filtered.length ? format(value) : '—'}</strong><span className="text-xs text-[var(--label-2)]">{label}</span></div>
            ))}
          </div>
          {sports.length > 1 && <select aria-label={copy('نوع ورزش', 'Sport type')} className="input w-full" value={sport} onChange={event => setSport(event.target.value)}><option value="">{copy('همهٔ ورزش‌ها', 'All sports')}</option>{sports.map(type => <option key={type} value={type}>{isFa ? sportFa[type] || type : type}</option>)}</select>}
          <ul className="m-0 list-none divide-y divide-[var(--border)] p-0">
            {filtered.map(item => (
              <li key={item.id}>
                <button className="flex w-full items-center justify-between gap-3 py-3 text-start" aria-expanded={selected === item.id} onClick={() => {
                  setDetail(null)
                  setDetailError('')
                  setSelected(selected === item.id ? null : item.id)
                }}>
                  <span className="min-w-0"><strong className="block truncate">{item.name}</strong><small className="text-[var(--label-2)]">{isFa ? sportFa[item.sport_type] || item.sport_type : item.sport_type} · {new Intl.DateTimeFormat(lang, { dateStyle: 'medium' }).format(new Date(item.start_date))}</small></span>
                  <span className="shrink-0 text-xs">{item.distance > 0 ? format(item.distance / 1000) + ' ' + copy('کم', 'km') : format((item.moving_time || 0) / 60) + ' ' + copy('دقیقه', 'min')}</span>
                </button>
                {selected === item.id && (detail ? <StravaActivityDetails key={item.id} {...detail} isFa={isFa} /> : <p role="status">{detailError ? errorText(detailError) : copy('در حال دریافت فعالیت…', 'Loading activity…')}</p>)}
              </li>
            ))}
          </ul>
          {loading && <p className="text-sm" role="status">{copy('در حال دریافت فعالیت‌ها…', 'Loading activities…')}</p>}
          {!loading && !failure && !filtered.length && <p className="text-sm">{copy('فعالیتی برای نمایش وجود ندارد.', 'No activities to show.')}</p>}
          {hasMore && <button className="btn w-full" disabled={loading} onClick={() => setPage(current => current + 1)}>{copy('فعالیت‌های قدیمی‌تر', 'Older activities')}</button>}
        </section>
      )}
      <PageInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
        isFa={isFa}
        icon="activity"
        tone="blue"
        category={copy('همگام‌سازی فعالیت‌ها', 'Activity Sync')}
        title={copy('راهنمای اتصال Strava به بیوپاد', 'Strava Integration Guide')}
        bannerTitle={copy('دسترسی امن و فقط‌خواندنی:', 'Secure Read-Only Access:')}
        bannerText={copy(
          'با اتصال حساب Strava، فعالیت‌های هوازی، دویدن، دوچرخه‌سواری و مسیرهای شما به‌صورت امن در بیوپاد نمایش داده می‌شوند بدون اینکه تغییری در حساب استراوا ایجاد شود.',
          'Connect Strava to view your runs, rides, and routes inside BioPad with read-only permissions.'
        )}
        pillars={isFa ? [
          {
            tone: 'blue',
            icon: 'activity',
            tag: 'حریم خصوصی',
            title: 'نمایش اختصاصی و امکان قطع اتصال آنی',
            desc: 'داده‌های استراوا فقط برای خود شما نمایش داده می‌شوند و هر زمان بخواهید می‌توانید با یک کلیک اتصال را قطع کنید.',
            chips: ['فقط‌خواندنی', 'قطع اتصال فوری'],
          },
        ] : [
          {
            tone: 'blue',
            icon: 'activity',
            tag: 'Privacy',
            title: 'Private view & one-tap disconnect',
            desc: 'Your Strava activities stay private to your account and can be disconnected at any time.',
            chips: ['Read-only', 'Instant disconnect'],
          },
        ]}
      />

      <ShareCardStudio {...share.studioProps} />
    </main>
  )
}
