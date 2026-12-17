import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
import DateStrip from '@shared/ui/DateStrip.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import EnergyDailySections from './EnergyDailySections.jsx'
import useEnergyWeek from './useEnergyWeek.js'
import './energy-details.css'

export default function EnergyDetailsView() {
  const S = useStore((s) => s.S)
  const presenter = useStore((s) => s.presenterMode)
  const kind = useStore((s) => s.presenterModeKind)
  const nav = useNavigate()
  const { state } = useLocation()
  const today = todayISO()
  const initial = state?.healthDate && state.healthDate <= today ? state.healthDate : today
  const [date, setDate] = useState(initial)
  const [end, setEnd] = useState(initial)
  const [info, setInfo] = useState(false)
  const local = !MOBILE && isLocalhost() && !presenter
  const [preview, setPreview] = useState('sample')
  const mode = presenter ? (kind === 'empty' ? 'empty' : 'sample') : local ? preview : 'live'
  const isFa = baseLang(getLang()) === 'fa'
  const t = (fa, en) => (isFa ? fa : en)
  const locale = t('fa-IR', 'en')
  const fmt = (n) => (n == null ? '—' : Math.round(n).toLocaleString(locale))
  const dateLabel = (iso, options) => new Date(iso + 'T12:00:00').toLocaleDateString(locale, options)
  const label = dateLabel(date, { day: 'numeric', month: 'long', year: 'numeric' })
  const share = useShareCard()
  const { days, loading, failed, refresh } = useEnergyWeek({ S, end, today, mode, isFa })
  const day = days.find((d) => d.date === date) || days.at(-1)
  const { active, total, goal, source } = day
  const pct = active == null ? 0 : Math.floor((active * 100) / goal)
  const known = days.filter((d) => d.active != null)
  const mean = known.length ? known.reduce((sum, d) => sum + d.active, 0) / known.length : null
  const unit = t('کالری', 'kcal')
  const sourceName = {
    device:
      day.provider === 'healthkit'
        ? 'Apple Health'
        : day.provider === 'health-connect'
        ? 'Health Connect'
        : t('پایشگر سلامت', 'Health tracker'),
    synced: t('آخرین همگام‌سازی', 'Synced tracker'),
    app: t('فعالیت‌های بیوپاد', 'BioPad activities'),
    steps: t('برآورد از گام‌ها', 'Step estimate'),
  }[source]
  const title = t('کالری‌سوزی', 'Energy burned')
  const demo = t('دادهٔ نمونه', 'Sample data')
  const activeLabel = day.estimated
    ? t('کالری فعال تخمینی', 'Estimated active kcal')
    : t('کالری فعال', 'Active kcal')
  const sourceNote = t(
    'اگر پایشگر کالری فعال روز را گزارش کند، تمرین‌ها را دوباره به آن اضافه نمی‌کنیم. بدون این گزارش، مقدار بزرگ‌تر بین فعالیت‌های ثبت‌شده و برآورد گام‌ها نمایش داده می‌شود تا پیاده‌روی دو بار حساب نشود.',
    'Daily active energy from your tracker takes priority. Otherwise we use the larger of logged activity and the step estimate to avoid counting the same walk twice.'
  )
  const choose = (iso) => {
    if (iso > today) return
    setDate(iso)
    if (iso < days[0].date || iso > end) setEnd(iso)
  }
  const openShare = () =>
    share.open({
      kind: 'health-record',
      scope: 'health',
      statKey: 'calories',
      isFa,
      themeId: 'ember',
      title,
      eyebrow: mode === 'sample' ? demo : sourceName,
      subtitle: label,
      hero: {
        label: activeLabel,
        value: fmt(active),
        unit,
        caption: fmt(pct) + t('٪ از هدف', '% of goal'),
        trend: 'flat',
      },
      metrics: [
        [t('هدف روز', 'Goal'), goal],
        [t('کل مصرف', 'Total'), total],
        [t('میانگین هفته', 'Weekly average'), mean],
      ]
        .filter(([, value]) => value != null)
        .map(([name, value]) => ({ label: name, value: fmt(value), sub: unit, tone: 'info' })),
      quote: mode === 'sample' ? demo : label,
    })

  return (
    <div className="narrow pb-24 text-start energy-detail relative isolate min-h-screen" dir={isFa ? 'rtl' : 'ltr'}>
      <PageHeader
        title={title}
        subtitle={label}
        icon="flame"
        iconColor="peach"
        heroImage="hero-energy.webp"
        onBack={() => nav('/health')}
        onInfo={() => setInfo(true)}
        onShare={active != null && !loading ? openShare : undefined}
      />
      {local && (
        <div className="ed-modes" aria-label={t('منبع پیش‌نمایش', 'Preview source')}>
          {['sample', 'live', 'empty'].map((id, i) => (
            <button type="button" key={id} aria-pressed={mode === id} onClick={() => setPreview(id)}>
              {[demo, t('دادهٔ واقعی', 'Live'), t('بدون داده', 'Empty')][i]}
            </button>
          ))}
        </div>
      )}
      <DateStrip
        title={t('تقویم', 'Calendar')}
        selectedIso={date}
        onSelectIso={choose}
        S={mode === 'live' ? S : undefined}
        tone="peach"
        icon="calendar"
        disableFutureDates
        showBiofeedback={false}
      />
      <EnergyDailySections
        days={days}
        day={day}
        date={date}
        loading={loading}
        failed={failed}
        refresh={refresh}
        mode={mode}
        isFa={isFa}
        onSelectDate={choose}
      />
      <PageInfoDialog
        isOpen={info}
        onClose={() => setInfo(false)}
        isFa={isFa}
        icon="flame"
        tone="peach"
        category={title}
        title={t('کالری‌ها چگونه حساب می‌شوند؟', 'How energy is counted')}
        bannerTitle={t('کالری فعال', 'Active energy')}
        bannerText={sourceNote}
        pillars={[
          {
            icon: 'flame',
            tone: 'amber',
            title: t('کل مصرف روز', 'Daily total'),
            desc: t(
              'کل مصرف فقط با گزارش پایشگر نمایش داده می‌شود. انرژی استراحت اختلاف کل و فعال در همان گزارش است.',
              'Total energy comes from your tracker. Resting energy is the difference between total and active energy in that report.'
            ),
          },
        ]}
      />
      <ShareCardStudio {...share.studioProps} />
    </div>
  )
}
