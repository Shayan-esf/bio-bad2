import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useLang, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO, fmtNum } from '@shared/lib/i18n/format.js'
import { calculateComprehensiveReadiness } from '../lib/readiness/readiness-model.js'
import { useHealthScoreData } from '../lib/readiness/useHealthScoreData.js'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import DateStrip from '@shared/ui/DateStrip.jsx'
import {
  MuscleRecoveryHeatmapCard, ReadinessCheckInSection, ReadinessWeeklyTrendCard, RecoveryTimeCountdownCard,
} from '@domains/today/index.js'
import HealthOverviewScoreCard from './HealthOverviewScoreCard.jsx'

export default function ReadinessDetailView() {
  useLang()
  const isFa = baseLang(getLang()) === 'fa'
  const tr = (fa, en) => isFa ? fa : en
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const [currentIso, setCurrentIso] = useState(todayISO)
  const [showCheckIn, setShowCheckIn] = useState(false)
  const [showMethod, setShowMethod] = useState(false)
  const { data, now, loading } = useHealthScoreData(S, { iso: currentIso })
  const readiness = useMemo(() => calculateComprehensiveReadiness(data, currentIso, now), [data, currentIso, now])

  return <main className="narrow page-sections pb-24 text-start">
    <PageHeader title={tr('ریکاوری و آمادگی', 'Recovery & readiness')} icon="bolt" iconColor="emerald"
      onBack={() => nav(-1)} onInfo={() => setShowMethod(v => !v)} infoTitle={tr('روش محاسبه', 'Scoring method')} />
    <DateStrip selectedIso={currentIso} onSelectIso={setCurrentIso} S={S} tone="mint" icon="calendar" />
    <HealthOverviewScoreCard S={data} now={now} iso={currentIso} loading={loading} />
    {showMethod && <section className="card p-4 text-start">
      <h3 className="m-0 text-sm font-bold">{tr('روش محاسبه بیوپاد', 'BioPad scoring method')}</h3>
      <p className="text-xs leading-relaxed text-[var(--label-2)] mb-0">{tr(
        'ریکاوری: خواب ۳۰٪، احساس ۲۰٪، خستگی عضلانی ۲۵٪، روند شخصی HRV و ضربان استراحت ۲۵٪. داده‌های ثبت‌نشده حذف و وزن داده‌های موجود نرمال می‌شود. شاخص سلامت بر اساس ۷ روز خواب، فعالیت، احساس و روند علائم حیاتی است. این ضرایب مدل تخمینی بیوپاد هستند و اعتبارسنجی بالینی نشده‌اند.',
        'Recovery: sleep 30%, self-report 20%, muscle fatigue 25%, personal HRV/resting HR trends 25%. Unavailable inputs are excluded and available weights normalized. Wellness uses 7 days of sleep, activity, well-being and vital trends. These are BioPad heuristics, not clinically validated.'
      )}</p>
    </section>}
    <section className="card p-4">
      <div className="flex items-start gap-3 justify-between">
        <div className="min-w-0">
          <h3 className="m-0 text-sm font-black" style={{ color: readiness.tone }}>{readiness.label}</h3>
          <p className="text-xs leading-relaxed text-[var(--label-2)] mt-1 mb-0">{readiness.recommendation.title}</p>
        </div>
        <button type="button" className="iconbtn shrink-0" onClick={() => setShowCheckIn(v => !v)} aria-label={tr('ثبت احساس روزانه', 'Log daily check-in')}><Icon name="pencil" size={16}/></button>
      </div>
      <div className="mt-3 space-y-3">
        {Object.values(readiness.pillars).map(p => <div key={p.titleFa}>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[var(--label)]">{p.title}</span>
            <span className="font-black tabular-nums" style={{ color: p.tone }}>{p.score == null ? '—' : fmtNum(p.score) + ' / 100'}</span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--surface-2)] mt-1.5 overflow-hidden"><div className="h-full rounded-full" style={{ width: (p.score ?? 0) + '%', backgroundColor: p.tone }} /></div>
          <div className="text-[11px] text-[var(--label-2)] mt-1">{p.details}</div>
        </div>)}
      </div>
      <button type="button" className="mt-4 text-xs font-bold text-sky-600 dark:text-sky-400 cursor-pointer" onClick={() => setShowCheckIn(v => !v)}>{tr('ثبت استرس، انرژی و کوفتگی', 'Log stress, energy and soreness')}</button>
    </section>
    {showCheckIn && <ReadinessCheckInSection key={currentIso} targetIso={currentIso} onLogged={() => setShowCheckIn(false)} />}
    <RecoveryTimeCountdownCard targetIso={currentIso} scoreData={data} />
    <MuscleRecoveryHeatmapCard targetIso={currentIso} />
    <ReadinessWeeklyTrendCard S={data} targetIso={currentIso} />
  </main>
}
