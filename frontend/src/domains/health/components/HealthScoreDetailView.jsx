import { useMemo, useState } from 'react'
import { fmtNum } from '@shared/lib/i18n/format.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { HealthCardShell, HealthCardHeader } from './HealthCardPrimitives.jsx'
import ScoreDialSvg from './ScoreDialSvg.jsx'
import HealthScoreRecoveryHrvCard from './HealthScoreRecoveryHrvCard.jsx'
import ScorePeriodTrendCard from './ScorePeriodTrendCard.jsx'
import {
  ScoreCeilingCard, ScoreFactorsCard, ScoreImproveCard,
  ScoreBadgesCard, ScoreAdviceCard, ScoreCoverageCard, LoadAgainstRecoveryCard,
} from './HealthScoreDetailParts.jsx'
import { StaminaRankCard, StaminaGrowthCard } from './HealthScoreStaminaTab.jsx'
import { dateBefore } from '../lib/readiness/readiness-pillars.js'
import { calculateComprehensiveReadiness } from '../lib/readiness/readiness-model.js'
import {
  buildReadinessBadgeScopes,
  buildRecoveryBadgeScopes,
  buildStaminaBadgeScopes,
} from '../lib/readiness/health-score-badges.js'

const TAB_META = {
  readiness: { color: '#0F9F7A', icon: 'bolt', labelFa: 'آمادگی', labelEn: 'Readiness' },
  recovery: { color: '#41B0F1', icon: 'heartPulse', labelFa: 'ریکاوری', labelEn: 'Recovery' },
  stamina: { color: '#8B5BE8', icon: 'trendingUp', labelFa: 'استقامت', labelEn: 'Stamina' },
}

function RecoveryNightCard({ S, iso, tr }) {
  const row = S?.healthMetrics?.dailySummaries?.[iso] || {}
  const items = [
    { id: 'deep', title: tr('خواب عمیق', 'Deep sleep'), val: row.deepSleepMinutes, unit: tr('دقیقه', 'min'), target: 90, note: tr('هدف: بالای ۹۰ دقیقه', 'Target: 90+ min'), icon: 'moon' },
    { id: 'rem', title: tr('خواب REM', 'REM sleep'), val: row.remSleepMinutes, unit: tr('دقیقه', 'min'), target: 90, note: tr('هدف: بالای ۹۰ دقیقه', 'Target: 90+ min'), icon: 'sparkles' },
    { id: 'awake', title: tr('زمان بیداری شبانه', 'Awake time'), val: row.awakeMinutes, unit: tr('دقیقه', 'min'), target: 30, invert: true, note: tr('مطلوب: کمتر از ۳۰ دقیقه', 'Target: under 30 min'), icon: 'clock' },
    { id: 'rhr', title: tr('ضربان استراحت شبانه', 'Resting HR'), val: row.restingHeartRate, unit: 'bpm', target: 65, invert: true, note: tr('مقایسه با محدودهٔ استراحت معمول', 'Resting baseline check'), icon: 'heart' },
  ]
  return (
    <HealthCardShell variant="scores" toneClass="blue" className="rscore-card">
      <HealthCardHeader title={tr('دیشب چه گذشت', 'Last night breakdown')} subtitle={tr('چهار چیزی که ریکاوری را ساختند', 'Core overnight recovery inputs')} icon="moon" showOpen={false} />
      <div className="mt-3.5 space-y-3">
        {items.map(it => {
          const has = it.val != null && Number.isFinite(Number(it.val))
          const good = has ? (it.invert ? it.val <= it.target : it.val >= it.target * 0.85) : false
          const share = has ? Math.max(0.1, Math.min(1, it.invert ? it.target / Math.max(it.val, 1) : it.val / it.target)) : 0
          const c = !has ? '#94A3B8' : (good ? '#41B0F1' : '#D97706')
          const tone = !has ? 'slate' : (good ? 'blue' : 'amber')
          return (
            <div key={it.id} className="flex items-start gap-2.5">
              <CardIcon name={it.icon} tone={tone} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[11.5px] font-bold text-[var(--rscore-ink)]">{it.title}</span>
                  <span className="text-[12.5px] font-black tabular-nums text-[var(--rscore-ink)]">
                    {has ? <>{fmtNum(it.val)} <small className="text-[9.5px] text-[var(--rscore-muted)]">{it.unit}</small></> : '–'}
                  </span>
                </div>
                <div className="h-[5px] rounded-full bg-[var(--rscore-track)] mt-1.5 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${Math.round(share * 100)}%`, backgroundColor: c }} />
                </div>
                <div className="text-[9.5px] text-[var(--rscore-muted)] mt-1">{has ? it.note : tr('ثبت نشده است', 'Not recorded')}</div>
              </div>
            </div>
          )
        })}
      </div>
    </HealthCardShell>
  )
}

/** 3-tab detail view mirroring Flutter's ReadinessDetailScreen (readiness | recovery | stamina). */
export default function HealthScoreDetailView({
  result,
  stamina,
  S,
  iso,
  now,
  fieldLabels,
  initialTab = 'readiness',
  onTabChange,
  onReadiness,
  tr,
  isFa,
}) {
  const [tab, setTab] = useState(TAB_META[initialTab] ? initialTab : 'readiness')
  const selectTab = id => {
    setTab(id)
    onTabChange?.(id)
  }

  const readinessScore = result?.recovery?.score ?? null
  const recoveryScore = result?.healthScore ?? readinessScore
  const staminaScore = stamina?.score ?? null

  const weekDates = useMemo(() => Array.from({ length: 7 }, (_, i) => dateBefore(iso, 6 - i)), [iso])
  const recoveryWeek = useMemo(() => weekDates.map(d => {
    const r = calculateComprehensiveReadiness(S, d, now)
    return { key: d, label: d.slice(5), shortLabel: d.slice(8), score: r.score, value: r.score }
  }), [S, weekDates, now])

  const staminaWeek = useMemo(() => (stamina?.weekSeries || []).map(d => ({
    key: d.date, label: d.date.slice(5), shortLabel: d.date.slice(8), value: d.load,
  })), [stamina])

  const meta = TAB_META[tab]
  const activeScore = tab === 'readiness' ? readinessScore : tab === 'recovery' ? recoveryScore : staminaScore
  const activeCaption = tab === 'readiness'
    ? (readinessScore == null ? tr('داده ناکافی', 'Insufficient data') : result.recovery.label)
    : tab === 'recovery'
      ? (recoveryScore == null ? tr('سابقه ناکافی', 'No history') : tr('شاخص سلامت هفتگی', 'Weekly wellness'))
      : (isFa ? stamina?.captionFa : stamina?.captionEn)

  const activeDetail = tab === 'readiness'
    ? result.recovery.recommendation.title
    : tab === 'recovery'
      ? tr('ترکیب خواب، فعالیت، احساس و روند علائم حیاتی در ۷ روز گذشته.', 'Combined 7-day sleep, activity, well-being, and vital trends.')
      : (stamina?.ceiling ? (isFa ? stamina.ceiling.noteFa : stamina.ceiling.noteEn) : '')

  const leversByTab = {
    readiness: [
      { id: 'r_sleep', titleFa: 'نیم ساعت زودتر خوابیدن', titleEn: 'Sleep 30m earlier', points: 5, whyFa: 'سهم خواب عمیق در نیمهٔ اول شب بیشترین اثر را روی آمادگی دارد.', whyEn: 'Earlier sleep boosts deep sleep share.', icon: 'moon', color: '#41B0F1' },
      { id: 'r_caff', titleFa: 'قطع کافئین تا ساعت ۱۶', titleEn: 'Stop caffeine by 4 PM', points: 4, whyFa: 'کافئین دیرهنگام کیفیت خواب عمیق را پایین می‌آورد.', whyEn: 'Late caffeine fragments deep sleep.', icon: 'coffee', color: '#D97706' },
      { id: 'r_walk', titleFa: '۲۰ دقیقه ریکاوری فعال', titleEn: '20m active recovery walk', points: 3, whyFa: 'حرکت سبک جریان خون را بالا می‌برد و فشار حرکات دیروز را کم می‌کند.', whyEn: 'Light movement clears yesterday’s fatigue faster.', icon: 'figureRun', color: '#0F9F7A' },
      { id: 'r_water', titleFa: 'آب‌رسانی کافی در طول روز', titleEn: 'Stay hydrated all day', points: 2, whyFa: 'کم‌آبی ضربان استراحت شبانه را بالا می‌برد.', whyEn: 'Dehydration raises overnight resting HR.', icon: 'activity', color: '#E5484D' },
    ],
    recovery: [
      { id: 'rec_sched', titleFa: 'ساعت خواب ثابت', titleEn: 'Consistent bedtime', points: 6, whyFa: 'ثبات ساعت خواب بیشتر از طول آن روی ریکاوری اثر می‌گذارد.', whyEn: 'Consistent timing beats raw duration for recovery.', icon: 'clock', color: '#41B0F1' },
      { id: 'rec_dinner', titleFa: 'شام سبک‌تر و زودتر', titleEn: 'Lighter earlier dinner', points: 5, whyFa: 'هضم سنگین ضربان شبانه را بالا نگه می‌دارد.', whyEn: 'Heavy late meals keep overnight HR elevated.', icon: 'utensils', color: '#D97706' },
      { id: 'rec_breath', titleFa: '۵ دقیقه تنفس آرام پیش از خواب', titleEn: '5m breathing before bed', points: 4, whyFa: 'سیستم پاراسمپاتیک را فعال می‌کند و HRV را بهبود می‌دهد.', whyEn: 'Activates parasympathetic recovery and HRV.', icon: 'heartPulse', color: '#8B5BE8' },
    ],
    stamina: stamina?.levers || [],
  }

  const activeLevers = leversByTab[tab] || []
  const reachableCeiling = activeScore != null
    ? Math.min(100, activeScore + activeLevers.reduce((s, l) => s + l.points, 0))
    : null

  const activeSeries = tab === 'stamina' ? staminaWeek : recoveryWeek
  const validPts = activeSeries.filter(p => p.value != null)
  const avgVal = validPts.length ? Math.round(validPts.reduce((s, p) => s + p.value, 0) / validPts.length) : null
  const delta = activeScore != null && validPts.length >= 2 && tab !== 'stamina'
    ? activeScore - validPts[validPts.length - 2].value
    : null

  const readinessFactors = Object.entries(result?.recovery?.pillars || {}).map(([id, p]) => ({
    id,
    title: p.title,
    value: p.score,
    unit: p.score != null ? '/100' : '',
    share: p.score != null ? p.score / 100 : 0,
    score: p.score,
    good: p.score == null ? undefined : p.score >= 60,
    note: p.details,
    icon: id === 'sleep' ? 'moon' : id === 'strain' ? 'dumbbell' : id === 'biometrics' ? 'heartPulse' : 'sparkles',
  }))

  const wellnessFactors = (result?.components || []).map(c => ({
    id: c.id,
    title: tr(...(fieldLabels[c.id] || [c.id, c.id])),
    value: c.score,
    unit: c.score != null ? '/100' : '',
    share: c.score != null ? c.score / 100 : 0,
    score: c.score,
    good: c.score == null ? undefined : c.score >= 60,
    note: `${fmtNum(c.days)} ${tr('روز از ۷ روز', 'of 7 days')} · ${tr('وزن', 'weight')} ${fmtNum(Math.round(c.weight * 100))}%`,
    icon: c.id === 'sleep' ? 'moon' : c.id === 'activity' ? 'flame' : 'heartPulse',
  }))

  const staminaFactors = (stamina?.factors || []).map(f => ({
    ...f,
    title: isFa ? f.titleFa : f.titleEn,
    unit: isFa ? f.unitFa : f.unitEn,
    note: isFa ? f.noteFa : f.noteEn,
    icon: f.id === 'work_capacity' ? 'bolt' : f.id === 'training_load' ? 'dumbbell' : f.id === 'calorie_burn' ? 'flame' : 'trendingUp',
  }))

  const readinessScopes = useMemo(
    () => buildReadinessBadgeScopes({ result, stamina, recoveryWeek, iso, S }),
    [result, stamina, recoveryWeek, iso, S]
  )
  const recoveryScopes = useMemo(
    () => buildRecoveryBadgeScopes({ result, recoveryWeek, iso, S }),
    [result, recoveryWeek, iso, S]
  )
  const staminaScopes = useMemo(
    () => buildStaminaBadgeScopes({ stamina }),
    [stamina]
  )

  const adviceSteps = tab === 'stamina'
    ? [
        { icon: 'calendar', title: tr('تداوم ۳ تا ۵ جلسه در هفته', 'Keep 3–5 weekly sessions'), note: tr('حجم منظم حرکتی بیشتر از یک جلسهٔ سنگین استقامت می‌سازد.', 'Regular sessions build endurance better than one hard day.') },
        { icon: 'activity', title: tr('تعادل فشار حرکات', 'Balance movement load'), note: tr('نسبت بار حاد به مزمن را بین ۰.۸ تا ۱.۳ نگه دار.', 'Keep ACWR between 0.8 and 1.3.') },
        { icon: 'warning', title: tr('اشتباه رایج', 'Common mistake'), note: tr('افزایش ناگهانی حجم یا ست‌ها در یک هفته، باعث فرسودگی می‌شود.', 'Spiking weekly sets or minutes too fast triggers fatigue.') },
      ]
    : tab === 'recovery'
      ? [
          { icon: 'moon', title: tr('ساعت خواب را ثابت نگه دار', 'Protect sleep timing'), note: tr('ثبات ساعت خواب اثر بیشتری از تغییر یک‌شبهٔ مدت آن دارد.', 'Regular bedtime stabilizes recovery fastest.') },
          { icon: 'flame', title: tr('کالری‌سوزی را متعادل جبران کن', 'Fuel active burn'), note: tr('پس از جلسات پرفشار، تغذیه و آب‌رسانی را عقب نینداز.', 'Refuel and hydrate after high-burn sessions.') },
          { icon: 'warning', title: tr('اشتباه رایج', 'Common mistake'), note: tr('ریکاوری خوب مجوز دو جلسهٔ سنگین پشت‌سرهم نیست.', 'Good recovery is not a license for back-to-back max days.') },
        ]
      : [
          { icon: 'bolt', title: tr('تمرین متناسب با سقف امروز', 'Match today’s ceiling'), note: tr('اگر بار هفتگی بالاست، شدت را با احساس واقعی تنظیم کن.', 'Adjust intensity when weekly load is elevated.') },
          { icon: 'sparkles', title: tr('گرم‌کردن کامل', 'Full warm-up'), note: tr('۱۰ دقیقه گرم‌کردن ریسک فشار مفصلی را کم می‌کند.', '10 min warm-up lowers joint strain risk.') },
          { icon: 'warning', title: tr('اشتباه رایج', 'Common mistake'), note: tr('امتیاز بالا به معنی «باید رکورد بزنم» نیست.', 'A high score does not require hitting a PR.') },
        ]

  return (
    <div className={`space-y-4 rscore-tab-tone--${tab}`}>
      {/* Unified Shared Hero Card ABOVE the 3-tab switcher */}
      <HealthCardShell
        variant="scores"
        toneClass="blue"
        className={`rscore-card rscore-hero-card rscore-tab-tone--${tab}`}
      >
        <HealthCardHeader
          title={isFa ? meta.labelFa : meta.labelEn}
          subtitle={activeCaption}
          icon={meta.icon}
          showOpen={false}
        />
        <div className="rscore-layout">
          <ScoreDialSvg
            key={`hero-dial-${tab}`}
            hero
            value={activeScore}
            potential={reachableCeiling}
            color={meta.color}
            caption={activeScore == null ? tr('داده ناکافی', 'No data') : tr('از ۱۰۰', 'of 100')}
            ariaLabel={isFa ? meta.labelFa : meta.labelEn}
          />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {delta != null && (
                <span className="rscore-chip" style={{ '--chip-color': delta >= 0 ? '#0F9F7A' : '#D97706' }}>
                  <Icon name={delta >= 0 ? 'trendingUp' : 'trendingDown'} size={11} />
                  <span>{fmtNum(Math.abs(delta))} {tr('از دیروز', 'vs yday')}</span>
                </span>
              )}
              {avgVal != null && (
                <span className="rscore-chip" style={{ '--chip-color': '#64748B' }}>
                  <span>{tr('میانگین', 'Avg')} {fmtNum(avgVal)}</span>
                </span>
              )}
              {reachableCeiling != null && activeScore != null && reachableCeiling > activeScore && (
                <span className="rscore-chip" style={{ '--chip-color': meta.color }}>
                  <span>{tr(`تا ${fmtNum(reachableCeiling)} ممکن است`, `Up to ${reachableCeiling}`)}</span>
                </span>
              )}
            </div>
            <p className="m-0 text-[11.5px] leading-[1.85] text-[var(--rscore-muted)]">{activeDetail}</p>
          </div>
        </div>

      </HealthCardShell>

      {/* 3-tab switcher placed BELOW the shared Hero Card */}
      <div className="rscore-tabs" role="tablist" aria-label={tr('بخش‌های امتیاز امروز', 'Today score tabs')}>
        {Object.entries(TAB_META).map(([id, cfg]) => {
          const active = tab === id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`rscore-tab ${active ? 'rscore-tab--active' : ''}`}
              style={{ '--tab-color': cfg.color }}
              onClick={() => selectTab(id)}
            >
              {isFa ? cfg.labelFa : cfg.labelEn}
            </button>
          )
        })}
      </div>

      {/* Tab-specific evidence cards with smooth transition */}
      <div key={tab} className="rscore-tab-panel space-y-4">
        {tab === 'readiness' && (
          <>
            <ScoreCeilingCard readinessScore={readinessScore} stamina={stamina} tr={tr} isFa={isFa} />
            <ScoreFactorsCard factors={readinessFactors} accent={meta.color} tr={tr} />
            <ScorePeriodTrendCard tab="readiness" S={S} stamina={stamina} iso={iso} now={now} accent={meta.color} tr={tr} isFa={isFa} />
            <ScoreImproveCard currentScore={activeScore} levers={activeLevers} accent={meta.color} tr={tr} isFa={isFa} />
            <ScoreBadgesCard title={tr('نشان‌های آمادگی', 'Readiness badges')} scopes={readinessScopes} accent={meta.color} tr={tr} isFa={isFa} />
          </>
        )}

        {tab === 'recovery' && (
          <>
            <RecoveryNightCard S={S} iso={iso} tr={tr} />
            <HealthScoreRecoveryHrvCard S={S} iso={iso} tr={tr} />
            <ScorePeriodTrendCard tab="recovery" S={S} stamina={stamina} iso={iso} now={now} accent={meta.color} tr={tr} isFa={isFa} />
            <LoadAgainstRecoveryCard weekSeries={stamina?.weekSeries || []} recoveryDays={recoveryWeek} tr={tr} />
            <ScoreFactorsCard
              title={tr('شاخص سلامت هفتگی', 'Weekly wellness index')}
              subtitle={tr('پوشش وزنی', 'Weighted coverage') + ' ' + fmtNum(result?.healthCoverage || 0) + '%'}
              factors={wellnessFactors}
              accent={meta.color}
              tr={tr}
            />
            <ScoreImproveCard currentScore={activeScore} levers={activeLevers} accent={meta.color} tr={tr} isFa={isFa} />
            <ScoreBadgesCard title={tr('نشان‌های ریکاوری', 'Recovery badges')} scopes={recoveryScopes} accent={meta.color} tr={tr} isFa={isFa} />
          </>
        )}

        {tab === 'stamina' && (
          <>
            <StaminaRankCard stamina={stamina} tr={tr} isFa={isFa} />
            <StaminaGrowthCard stamina={stamina} tr={tr} isFa={isFa} />
            <ScorePeriodTrendCard tab="stamina" S={S} stamina={stamina} iso={iso} now={now} accent={meta.color} tr={tr} isFa={isFa} />
            <ScoreFactorsCard factors={staminaFactors} accent={meta.color} tr={tr} />
            <ScoreImproveCard currentScore={activeScore} levers={activeLevers} accent={meta.color} tr={tr} isFa={isFa} />
            <ScoreBadgesCard title={tr('نشان‌های استقامت', 'Stamina badges')} scopes={staminaScopes} accent={meta.color} tr={tr} isFa={isFa} />
          </>
        )}
      </div>

      <ScoreAdviceCard steps={adviceSteps} accent={meta.color} onAction={onReadiness} tr={tr} />

      <ScoreCoverageCard fields={result.fields} vitalReadings={result.vitalReadings} fieldLabels={fieldLabels} tr={tr} />

      <p className="m-0 px-1 text-[10px] leading-relaxed text-[var(--label-2)]">
        {tr(
          'این شاخص‌ها از سیگنال‌های ثبت‌شده، فشار حرکات و کالری‌سوزی ساخته می‌شوند و جای ارزیابی پزشکی را نمی‌گیرند.',
          'These indices are derived from recorded signals, movement load, and calorie burn; they are not a medical diagnosis.'
        )}
      </p>
    </div>
  )
}
