import { useState } from 'react'
import { fmtNum } from '@shared/lib/i18n/format.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { HealthCardShell, HealthCardHeader, HealthInsightTip } from './HealthCardPrimitives.jsx'
import { toneForScore } from '../lib/readiness/readiness-pillars.js'

const SCORE_TONE_BY_HEX = {
  '#e5484d': 'rose',
  '#dc2626': 'rose',
  '#d97706': 'amber',
  '#f59e0b': 'amber',
  '#f97316': 'orange',
  '#0f9f7a': 'emerald',
  '#10b981': 'emerald',
  '#41b0f1': 'blue',
  '#0284c7': 'blue',
  '#0ea5e9': 'blue',
  '#8b5be8': 'purple',
  '#7c3aed': 'purple',
  '#94a3b8': 'slate',
}
const toneFromColor = (hex, fallback = 'blue') =>
  SCORE_TONE_BY_HEX[String(hex || '').trim().toLowerCase()] || fallback

/** «سقف امروز» — what the score + movement load + calories actually license today. */
export function ScoreCeilingCard({ readinessScore, stamina, tr, isFa }) {
  const overloaded = Boolean(stamina?.ceiling?.overloaded)
  const lowReady = readinessScore != null && readinessScore < 60
  const highReady = readinessScore != null && readinessScore >= 80 && !overloaded

  const headline = overloaded
    ? tr('فشار حرکات بالا — سقف محدود', 'High load — capped ceiling')
    : highReady
      ? tr('سقف باز است', 'Ceiling is open')
      : lowReady
        ? tr('سقف پایین — ریکاوری فعال', 'Low ceiling — active recovery')
        : tr('سقف متوسط و متعادل', 'Moderate ceiling')

  const minutes = overloaded ? 35 : lowReady ? 30 : highReady ? 75 : (stamina?.ceiling?.maxMinutes ?? 50)
  const zone = overloaded || lowReady
    ? tr('زون ۱ تا ۲', 'Zone 1–2')
    : highReady
      ? tr('زون ۳ تا ۴', 'Zone 3–4')
      : tr('زون ۲ تا ۳', 'Zone 2–3')
  const rpe = overloaded ? 5 : lowReady ? 4 : highReady ? 8 : 6
  const color = overloaded ? '#E5484D' : highReady ? '#0F9F7A' : lowReady ? '#E5484D' : '#D97706'
  const note = overloaded
    ? (isFa ? stamina.ceiling.noteFa : stamina.ceiling.noteEn)
    : lowReady
      ? tr('امروز روز ریکاوری فعال است. فشار اضافه، بدهی خستگی فردا را بیشتر می‌کند.', 'Prioritize active recovery today so fatigue debt stays low.')
      : highReady
        ? tr('آمادگی و تعادل بار اجازهٔ یک جلسهٔ باکیفیت را می‌دهند — گرم‌کردن را کوتاه نکن.', 'Readiness and load balance support a quality session — keep a full warm-up.')
        : tr('حجم را کنترل کن و شدت را با احساس واقعی و کالری‌سوزی امروز تنظیم کن.', 'Keep volume steady and pace intensity with perceived effort and calorie burn.')

  return (
    <HealthCardShell variant="scores" toneClass="blue" className="rscore-card">
      <HealthCardHeader title={tr('سقف امروز', 'Today’s ceiling')} subtitle={headline} icon="gauge" showOpen={false} />
      <div className="rscore-ceiling-grid mt-4">
        <div className="rscore-ceiling-tile">
          <div className="text-[17px] font-black tabular-nums" style={{ color }}>{fmtNum(minutes)}</div>
          <div className="text-[9.5px] text-[var(--rscore-muted)] mt-0.5">{tr('دقیقه', 'min')}</div>
          <div className="text-[10.5px] font-bold text-[var(--rscore-muted)] mt-1">{tr('بیشترین مدت', 'Max duration')}</div>
        </div>
        <div className="rscore-ceiling-tile">
          <div className="text-[15px] font-black" style={{ color }}>{zone}</div>
          <div className="text-[9.5px] text-[var(--rscore-muted)] mt-0.5">{tr('هدف', 'target')}</div>
          <div className="text-[10.5px] font-bold text-[var(--rscore-muted)] mt-1">{tr('زون تمرین', 'Training zone')}</div>
        </div>
        <div className="rscore-ceiling-tile">
          <div className="text-[17px] font-black tabular-nums" dir="ltr" style={{ color }}>{fmtNum(rpe)}/{fmtNum(10)}</div>
          <div className="text-[9.5px] text-[var(--rscore-muted)] mt-0.5">{tr('حس فشار', 'effort')}</div>
          <div className="text-[10.5px] font-bold text-[var(--rscore-muted)] mt-1">{tr('شدت درک‌شده', 'RPE ceiling')}</div>
        </div>
      </div>

      <div className="rscore-rpe-scale" aria-hidden="true">
        {Array.from({ length: 10 }, (_, idx) => {
          const step = idx + 1
          const active = step <= rpe
          return (
            <div
              key={step}
              className="rscore-rpe-bar"
              style={{
                height: `${35 + step * 6.5}%`,
                backgroundColor: active ? color : undefined,
                opacity: active ? 0.45 + step * 0.055 : 0.45,
              }}
            />
          )
        })}
      </div>
      <div className="flex justify-between text-[9.5px] text-[var(--rscore-muted)] mt-1.5">
        <span>{tr('سبک', 'Easy')}</span>
        <span>{tr('حداکثری', 'Maximal')}</span>
      </div>

      {(stamina?.calories?.today != null || stamina?.load?.acwr != null) && (
        <div className="rscore-meta-strip">
          {stamina?.calories?.today != null && (
            <span className="rscore-meta-pill">
              <Icon name="flame" size={11} />
              <span>{fmtNum(stamina.calories.today)} {tr('کالری فعال امروز', 'kcal today')}</span>
            </span>
          )}
          {stamina?.load?.acwr != null && (
            <span className="rscore-meta-pill" style={{ color: stamina.load.color }}>
              <span>{tr('نسبت فشار:', 'ACWR:')} <bdi dir="ltr">{fmtNum(stamina.load.acwr)}</bdi></span>
            </span>
          )}
        </div>
      )}

      <HealthInsightTip text={note} />
    </HealthCardShell>
  )
}

/** «از چه ساخته شده» — weighted factors breakdown card matching Flutter _FactorsCard. */
export function ScoreFactorsCard({ title, subtitle, factors = [], accent = '#0F9F7A', tr }) {
  return (
    <HealthCardShell variant="scores" toneClass="blue" className="rscore-card">
      <HealthCardHeader title={title || tr('از چه ساخته شده', 'What builds this score')} subtitle={subtitle || tr('سهم هر عامل در امتیاز', 'Factor breakdown')} icon="chart" showOpen={false} />
      <div className="mt-4 space-y-3.5">
        {factors.map(f => {
          const hasScore = f.score != null && Number.isFinite(Number(f.score))
          const barColor = f.good === false ? '#D97706' : (hasScore ? accent : '#94A3B8')
          const fillPct = f.share != null ? Math.max(0, Math.min(100, Math.round(f.share * 100))) : (hasScore ? f.score : 0)
          return (
            <div key={f.id} className="flex items-start gap-2.5">
              <CardIcon
                name={f.icon || 'activity'}
                tone={toneFromColor(barColor, 'blue')}
                size="sm"
                className="mt-0.5"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[12px] font-bold text-[var(--rscore-ink)] truncate">{f.title}</span>
                  <span className="text-[12.5px] font-black tabular-nums shrink-0 text-[var(--rscore-ink)]">
                    {f.value != null ? <>{fmtNum(f.value)} <small className="text-[9.5px] font-semibold text-[var(--rscore-muted)]">{f.unit}</small></> : '—'}
                  </span>
                </div>
                <div className="h-[5px] rounded-full bg-[var(--rscore-track)] mt-1.5 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${fillPct}%`, backgroundColor: barColor }} />
                </div>
                {f.note && (
                  <p className="m-0 mt-1 text-[10px] font-semibold leading-relaxed" style={{ color: hasScore ? barColor : 'var(--rscore-muted)' }}>
                    {f.note}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </HealthCardShell>
  )
}

/** Interactive 7-day bar trend chart matching Flutter _TrendCard. */
export function ScoreTrendCard({ title, values = [], accent = '#0F9F7A', tr }) {
  const validValues = values.filter(v => v.value != null)
  const [selected, setSelected] = useState(Math.max(0, values.length - 1))
  const peak = validValues.length ? Math.max(...validValues.map(v => v.value), 1) : 100
  const avg = validValues.length ? Math.round(validValues.reduce((s, v) => s + v.value, 0) / validValues.length) : null
  const current = values[Math.min(selected, Math.max(0, values.length - 1))]

  return (
    <HealthCardShell variant="scores" toneClass="blue" className="rscore-card">
      <HealthCardHeader
        title={title || tr('روند هفت روز', '7-day trend')}
        subtitle={avg != null ? `${tr('میانگین', 'Average')} ${fmtNum(avg)}` : tr('داده ناکافی', 'Not enough data')}
        icon="trendingUp"
        showOpen={false}
      />
      {!validValues.length ? (
        <p className="m-0 mt-4 text-xs text-[var(--rscore-muted)]">{tr('برای نمایش روند هفت‌روزه، هنوز سابقهٔ کافی ثبت نشده است.', 'Not enough history yet for a 7-day trend.')}</p>
      ) : (
        <div className="mt-3">
          <div className="flex items-baseline gap-2">
            <strong className="text-[22px] font-black tabular-nums text-[var(--rscore-ink)]">
              {current?.value != null ? fmtNum(current.value) : '—'}
            </strong>
            <span className="text-[11px] font-bold text-[var(--rscore-muted)]">{current?.label}</span>
          </div>
          <div className="flex items-end gap-2 h-[104px] mt-3">
            {values.map((item, idx) => {
              const isSel = idx === selected
              const h = item.value != null ? Math.max(10, Math.round((item.value / peak) * 96)) : 6
              return (
                <button
                  key={item.key || idx}
                  type="button"
                  className="flex-1 flex flex-col items-center justify-end gap-1.5 h-full border-0 bg-transparent p-0 cursor-pointer"
                  onClick={() => setSelected(idx)}
                  aria-label={`${item.label}: ${item.value ?? '—'}`}
                >
                  <span
                    className="w-full max-w-[30px] rounded-[7px] transition-all duration-200"
                    style={{
                      height: h,
                      backgroundColor: item.value == null ? 'var(--rscore-track)' : accent,
                      opacity: item.value == null ? 0.6 : isSel ? 1 : 0.3,
                    }}
                  />
                  <span className={`text-[9.5px] ${isSel ? 'font-extrabold text-[var(--rscore-ink)]' : 'font-medium text-[var(--rscore-muted)]'}`}>
                    {item.shortLabel || item.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </HealthCardShell>
  )
}

/** «چطور بالاتر ببرمش» — interactive checklist of levers priced in points. */
export function ScoreImproveCard({ currentScore, levers = [], accent = '#0F9F7A', tr, isFa }) {
  const [picked, setPicked] = useState([])
  const toggle = id => setPicked(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const gained = levers.reduce((s, l) => s + (picked.includes(l.id) ? l.points : 0), 0)
  const ceiling = currentScore != null ? Math.min(100, currentScore + levers.reduce((s, l) => s + l.points, 0)) : null
  const projected = currentScore != null ? Math.min(100, currentScore + gained) : null

  return (
    <HealthCardShell variant="scores" toneClass="blue" className="rscore-card">
      <HealthCardHeader
        title={tr('چطور بالاتر ببرمش', 'How to raise this score')}
        subtitle={currentScore != null ? `${tr('امتیاز امروز', 'Today')} ${fmtNum(currentScore)} ${tr('از ۱۰۰', 'of 100')}` : tr('اثر هر اقدام روی امتیاز', 'Action impact preview')}
        icon="trendingUp"
        showOpen={false}
      />
      <div className="flex items-center justify-between gap-3 rounded-[18px] p-3 mt-3.5" style={{ backgroundColor: `${accent}12` }}>
        <div className="min-w-0">
          <div className="text-[10.5px] font-bold text-[var(--rscore-muted)]">
            {picked.length ? tr(`با ${fmtNum(picked.length)} کاری که انتخاب کردی`, `With ${picked.length} selected actions`) : tr('یکی دو مورد را انتخاب کن', 'Pick one or two actions')}
          </div>
          <div className="text-[13px] font-black text-[var(--rscore-ink)] mt-0.5">
            {projected != null
              ? (picked.length ? tr(`امتیاز فردا حدود ${fmtNum(projected)}`, `Projected ~${projected}`) : tr(`تا ${fmtNum(ceiling)} قابل رسیدن است`, `Up to ${ceiling} reachable`))
              : tr(`پتانسیل بهبود تا +${fmtNum(levers.reduce((s, l) => s + l.points, 0))} امتیاز`, `Potential boost up to +${levers.reduce((s, l) => s + l.points, 0)} pts`)}
          </div>
        </div>
        <span
          className="px-3 py-1.5 rounded-[12px] text-[11px] font-black shrink-0 tabular-nums"
          style={{ backgroundColor: gained > 0 ? accent : 'var(--rscore-track)', color: gained > 0 ? '#fff' : 'var(--rscore-muted)' }}
        >
          +{fmtNum(gained)} {tr('امتیاز', 'pts')}
        </span>
      </div>

      <div className="mt-3 space-y-2.5">
        {levers.map(lever => {
          const isPicked = picked.includes(lever.id)
          const c = lever.color || accent
          return (
            <button
              key={lever.id}
              type="button"
              className={`rscore-lever ${isPicked ? 'rscore-lever--picked' : ''}`}
              style={{ '--lever-color': c }}
              onClick={() => toggle(lever.id)}
              aria-pressed={isPicked}
            >
              <CardIcon
                name={isPicked ? 'checkCircle' : (lever.icon || 'bolt')}
                tone={isPicked ? 'emerald' : toneFromColor(c, 'blue')}
                size="sm"
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <strong className="text-[11.5px] font-extrabold text-[var(--rscore-ink)] truncate">
                    {isFa ? lever.titleFa : lever.titleEn}
                  </strong>
                  <span className="px-2 py-0.5 rounded-[8px] text-[9.5px] font-black shrink-0 tabular-nums" style={{ backgroundColor: `${c}20`, color: c }}>
                    +{fmtNum(lever.points)}
                  </span>
                </span>
                <span className="block text-[10px] leading-relaxed text-[var(--rscore-muted)] mt-1">
                  {isFa ? lever.whyFa : lever.whyEn}
                </span>
              </span>
            </button>
          )
        })}
      </div>
      <HealthInsightTip
        text={tr(
          'این عددها برآوردی‌اند و از الگوی داده‌های خودِ تو ساخته می‌شوند؛ اثر واقعی هر اقدام را فردا در همین صفحه می‌بینی.',
          'These estimates reflect your own data pattern; check back tomorrow to observe the real impact.'
        )}
      />
    </HealthCardShell>
  )
}

/** Data-backed achievement badges shelf — delegates to HealthScoreBadgesCard. */
export { default as ScoreBadgesCard } from './HealthScoreBadgesCard.jsx'

/** 3 actionable steps + assistant shortcut matching Flutter _AdviceCard. */
export function ScoreAdviceCard({ steps = [], accent = '#0F9F7A', onAction, actionLabel, tr }) {
  return (
    <HealthCardShell variant="scores" toneClass="blue" className="rscore-card">
      <HealthCardHeader title={tr('چه کار کنم', 'What to do next')} subtitle={tr('سه قدم برای امروز', 'Three steps for today')} icon="sparkles" showOpen={false} />
      <div className="mt-3.5 space-y-3">
        {steps.map((s, idx) => (
          <div key={idx} className="flex items-start gap-2.5">
            <CardIcon name={s.icon || 'checkCircle'} tone={toneFromColor(accent, 'emerald')} size="sm" />
            <div className="min-w-0 flex-1">
              <strong className="block text-[11.5px] font-extrabold text-[var(--rscore-ink)]">{s.title}</strong>
              <p className="m-0 mt-0.5 text-[10.5px] leading-relaxed text-[var(--rscore-muted)]">{s.note}</p>
            </div>
          </div>
        ))}
      </div>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="w-full mt-4 h-[42px] rounded-[14px] bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A] text-[12px] font-extrabold flex items-center justify-center gap-2 cursor-pointer"
        >
          <Icon name="bolt" size={14} />
          <span>{actionLabel || tr('ثبت حال امروز و بررسی ریکاوری عضلات', 'Log check-in & review muscle recovery')}</span>
        </button>
      )}
    </HealthCardShell>
  )
}

/** Transparent coverage of today's 14 telemetry fields. */
export function ScoreCoverageCard({ fields, vitalReadings, fieldLabels, tr }) {
  return (
    <HealthCardShell variant="scores" toneClass="blue" className="rscore-card">
      <HealthCardHeader title={tr('داده‌های امروز', 'Today’s data')} icon="sensors" showOpen={false} />
      {[true, false].map(available => {
        const group = fields.filter(f => f.available === available)
        return group.length > 0 && (
          <div key={String(available)} className="mt-3.5">
            <strong className="text-[11px] text-[var(--rscore-ink)]">{available ? tr('ثبت شده', 'Recorded') : tr('ثبت نشده', 'Missing')}</strong>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {group.map(f => (
                <span key={f.id} className={'rounded-xl px-2.5 py-1 text-[10.5px] ' + (available ? 'bg-[var(--hc-tint)] font-bold text-[var(--rscore-ink)]' : 'bg-[var(--rscore-soft)] text-[var(--rscore-muted)]')}>
                  {tr(...fieldLabels[f.id])}
                  {f.id === 'oxygen' && available && <bdi> {fmtNum(vitalReadings.oxygen)}%</bdi>}
                  {f.id === 'pressure' && available && <bdi dir="ltr"> {fmtNum(vitalReadings.systolic)}/{fmtNum(vitalReadings.diastolic)}</bdi>}
                </span>
              ))}
            </div>
          </div>
        )
      })}
      <p className="m-0 mt-3 text-[10.5px] leading-relaxed text-[var(--rscore-muted)]">
        {tr('پوشش داده فقط سهم موارد ثبت‌شده را نشان می‌دهد. فشار و اکسیژن خون جداگانه نمایش داده می‌شوند. امتیازها تخمینی‌اند و کاربرد تشخیصی ندارند.', 'Coverage measures completeness only. Blood pressure and oxygen are shown separately. Scores are estimates, not a medical assessment.')}
      </p>
    </HealthCardShell>
  )
}

/** Recovery tab: weekly movement load vs recovery comparison card matching WeeklyRecoveryScreen. */
export function LoadAgainstRecoveryCard({ weekSeries = [], recoveryDays = [], tr }) {
  const peak = Math.max(1, ...weekSeries.map(d => d.load || 0))
  const hasAny = weekSeries.some(d => (d.load || 0) > 0) || recoveryDays.some(d => d.score != null)

  return (
    <HealthCardShell variant="scores" toneClass="blue" className="rscore-card">
      <HealthCardHeader
        title={tr('فشار حرکات و ریکاوری', 'Movement load vs recovery')}
        subtitle={tr('هفت روز اخیر', 'Last 7 days')}
        icon="activity"
        showOpen={false}
      />
      {!hasAny ? (
        <p className="m-0 mt-3 text-xs text-[var(--rscore-muted)]">{tr('با ثبت تمرین و خواب، رابطهٔ فشار و ریکاوری نمایش داده می‌شود.', 'Log training and sleep to compare load against recovery.')}</p>
      ) : (
        <div className="mt-3.5 space-y-2.5">
          {weekSeries.map((day, idx) => {
            const recScore = recoveryDays[idx]?.score ?? null
            const label = recoveryDays[idx]?.label || day.date.slice(5)
            const loadPct = day.load ? Math.max(6, Math.round((day.load / peak) * 100)) : 0
            return (
              <div key={day.date} className="flex items-center gap-2.5">
                <span className="w-11 text-[10px] font-bold text-[var(--rscore-muted)] shrink-0 truncate">{label}</span>
                <div className="flex-1 space-y-1">
                  <div className="h-[13px] rounded-[5px] bg-[var(--rscore-track)] overflow-hidden relative">
                    <div className="h-full rounded-[5px]" style={{ width: `${loadPct}%`, backgroundColor: '#F59E0B' }} />
                    <span className="absolute inset-y-0 start-1.5 flex items-center text-[8.5px] font-extrabold text-white drop-shadow">
                      {day.load > 0 ? `${fmtNum(day.load)} ${tr('بار', 'load')}` : ''}
                    </span>
                  </div>
                  <div className="h-[13px] rounded-[5px] bg-[var(--rscore-track)] overflow-hidden relative">
                    <div className="h-full rounded-[5px]" style={{ width: `${recScore ?? 0}%`, backgroundColor: recScore != null ? toneForScore(recScore) : '#94A3B8' }} />
                    <span className="absolute inset-y-0 start-1.5 flex items-center text-[8.5px] font-extrabold text-white drop-shadow">
                      {recScore != null ? `${fmtNum(recScore)}% ${tr('ریکاوری', 'rec')}` : ''}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </HealthCardShell>
  )
}
