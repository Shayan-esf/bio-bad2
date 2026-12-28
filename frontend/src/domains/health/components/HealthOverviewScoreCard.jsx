import { useMemo } from 'react'
import { fmtNum, todayISO } from '@shared/lib/i18n/format.js'
import { useLang, baseLang, getLang, t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import './health-score.css'
import { HealthCardShell, HealthCardHeader, HealthEmpty } from './HealthCardPrimitives.jsx'
import ScoreDialSvg from './ScoreDialSvg.jsx'
import { ScoreFox, ScoreHills, ScoreSky, MetricArt } from './ScoreScene.jsx'
import HealthScoreDetailView from './HealthScoreDetailView.jsx'
import { buildScoreSampleState } from './ScoreSampleData.js'
import { calculateHealthOverview } from '../lib/readiness/health-overview.js'
import { computeLocalStaminaReport } from '../lib/readiness/stamina-model.js'
import { useHealthStamina } from '../lib/readiness/useHealthStamina.js'

const FIELD_LABELS = {
  sleep: ['خواب', 'Sleep'],
  activity: ['فعالیت', 'Activity'],
  wellbeing: ['احساس و انرژی', 'Well-being'],
  vitalTrend: ['روند علائم حیاتی', 'Vital trends'],
  heartRate: ['ضربان قلب', 'Heart rate'],
  restingHeartRate: ['ضربان استراحت', 'Resting HR'],
  hrv: ['HRV', 'HRV'],
  oxygen: ['اکسیژن خون', 'Blood oxygen'],
  bodyFat: ['چربی بدن', 'Body fat'],
  calories: ['انرژی فعال', 'Active energy'],
  respiratory: ['تعداد تنفس', 'Respiratory rate'],
  vo2: ['VO₂ max', 'VO₂ max'],
  glucose: ['قند خون', 'Blood glucose'],
  pressure: ['فشار خون', 'Blood pressure'],
  temperature: ['دمای پوست', 'Skin temperature'],
  weight: ['وزن', 'Weight'],
}

function toneForMetric(value, optimalColor, high = 80, mid = 60) {
  if (value == null || !Number.isFinite(Number(value))) return { tone: 'none', color: '#94A3B8' }
  const n = Number(value)
  if (n >= high) return { tone: 'optimal', color: optimalColor }
  if (n >= mid) return { tone: 'moderate', color: '#D97706' }
  return { tone: 'low', color: '#DC2626' }
}

/** One supporting reading bar beside the hero dial (matches Flutter _GaugeBar). */
function GaugeBar({ id, title, value, caption, color, tone = 'none', onTap, ariaLabel }) {
  const hasValue = value != null && Number.isFinite(Number(value))
  const fillPct = hasValue ? Math.max(0, Math.min(100, Number(value))) : 0

  return (
    <button
      type="button"
      className={`rscore-bar rscore-bar--${tone}`}
      style={{ '--bar-color': hasValue ? color : '#94A3B8' }}
      aria-label={ariaLabel || `${title} ${hasValue ? value : ''}`}
      data-gauge={id}
      data-tone={tone}
      onClick={(e) => {
        e.stopPropagation()
        onTap?.(id)
      }}
    >
      <div className="rscore-bar-top">
        <MetricArt id={id} tone={tone} />
        <span className="rscore-bar-title">{title}</span>
        <strong className="rscore-bar-val tabular-nums" dir="ltr">
          {hasValue ? fmtNum(value) : '–'}
        </strong>
      </div>
      <div className="rscore-bar-track">
        <div className="rscore-bar-fill" style={{ width: `${fillPct}%` }} />
      </div>
      <span className="rscore-bar-caption">{caption}</span>
    </button>
  )
}

export default function HealthOverviewScoreCard({
  S,
  now = Date.now(),
  iso = todayISO(),
  onDetails,
  onOpenGauge,
  onReadiness,
  initialTab = 'readiness',
  onTabChange,
  loading = false,
  mode = 'live',
  details = false,
}) {
  const lang = useLang()
  const isFa = baseLang(getLang()) === 'fa'
  const tr = (_fa, en) => t(en)

  const sampleState = useMemo(() => (mode === 'sample' ? buildScoreSampleState(iso) : null), [mode, iso])
  const effectiveState = mode === 'sample' ? sampleState : mode === 'live' ? S : {}

  const result = useMemo(
    () => calculateHealthOverview(effectiveState, iso, now),
    [effectiveState, iso, now, lang]
  )

  const staminaHook = useHealthStamina(effectiveState, { iso, enabled: mode === 'live' })
  const sampleStamina = useMemo(
    () => (mode === 'sample' ? computeLocalStaminaReport(sampleState, iso) : null),
    [mode, sampleState, iso]
  )
  const stamina = mode === 'sample' ? sampleStamina : mode === 'live' ? staminaHook.data : null

  const { recovery, healthScore, dataCount, dataTotal, dataScore } = result
  const hasStamina = stamina?.score != null
  const empty =
    !dataCount &&
    !recovery.availablePillars &&
    healthScore == null &&
    !hasStamina &&
    !result.components.some(p => p.days)
  const checking = mode === 'checking' || (mode === 'live' && loading && empty)
  const disconnected = mode === 'disconnected'

  const openGauge = gaugeId => {
    if (onOpenGauge) onOpenGauge(gaugeId)
    else onDetails?.()
  }

  const heroColor =
    recovery.score == null
      ? '#94A3B8'
      : recovery.score >= 80
        ? '#0F9F7A'
        : recovery.score >= 60
          ? '#D97706'
          : '#E5484D'

  const heroCaption =
    recovery.score == null
      ? t('No data')
      : recovery.score >= 80
        ? t('Ready')
        : recovery.score >= 60
          ? t('Moderate')
          : t('Rest')

  if (details && !checking && !disconnected) {
    return (
      <HealthScoreDetailView
        result={result}
        stamina={stamina}
        S={effectiveState}
        iso={iso}
        now={now}
        fieldLabels={FIELD_LABELS}
        initialTab={initialTab}
        onTabChange={onTabChange}
        onReadiness={mode === 'live' ? onReadiness : undefined}
        tr={tr}
        isFa={isFa}
      />
    )
  }

  const scoreTone =
    recovery.score == null
      ? 'none'
      : recovery.score >= 80
        ? 'optimal'
        : recovery.score >= 60
          ? 'moderate'
          : 'low'

  const recoveryState = toneForMetric(healthScore, '#0EA5E9', 80, 60)
  const staminaState = toneForMetric(stamina?.score ?? null, '#7C3AED', 70, 45)

  return (
    <HealthCardShell
      variant="scores"
      toneClass="blue"
      className={`rscore-card rscore-overview rscore-tone--${scoreTone}`}
      onClick={onDetails}
    >
      <ScoreSky tone={scoreTone} />
      <HealthCardHeader
        title={tr('امتیاز امروز', 'Today’s score')}
        icon="gauge"
        openLabel={tr('جزئیات امتیازها', 'Score details')}
        showOpen={Boolean(onDetails)}
        onOpen={onDetails}
      />

      {checking ? (
        <div role="status" className="py-6 text-center text-sm text-[var(--hc-muted)] motion-safe:animate-pulse">
          {tr('در حال بررسی داده‌ها…', 'Checking health data…')}
        </div>
      ) : empty ? (
        <HealthEmpty
          isFa={isFa}
          caption={
            disconnected
              ? tr('برای دریافت داده‌ها، سرویس سلامت را وصل کنید', 'Connect your health service to receive readings')
              : tr('خواب و حال امروزتان را ثبت کنید', 'Log sleep and how you feel today')
          }
        />
      ) : (
        <>
          <div className="rscore-layout">
            <ScoreHills />
            <div className="rscore-peak">
              <ScoreDialSvg
                value={recovery.score}
                color={heroColor}
                caption={heroCaption}
                label={tr('آمادگی', 'Readiness')}
                ariaLabel={tr('ریکاوری و آمادگی', 'Recovery & readiness')}
                onClick={onDetails || onOpenGauge ? () => openGauge('readiness') : undefined}
              />
              <ScoreFox tone={scoreTone} />
            </div>
            <div className="rscore-bars">
              <GaugeBar
                id="recovery"
                title={tr('ریکاوری', 'Recovery')}
                value={healthScore}
                caption={
                  healthScore == null
                    ? tr('سابقه ناکافی', 'No history')
                    : recoveryState.tone === 'optimal'
                      ? (t("Steady & optimal"))
                      : recoveryState.tone === 'moderate'
                        ? (t("Moderate balance"))
                        : (t("Needs attention"))
                }
                tone={recoveryState.tone}
                color={recoveryState.color}
                onTap={openGauge}
              />
              <GaugeBar
                id="stamina"
                title={tr('استقامت', 'Stamina')}
                value={stamina?.score ?? null}
                caption={
                  stamina?.score == null
                    ? tr('داده ناکافی', 'No data')
                    : (isFa ? stamina.captionFa : stamina.captionEn)
                }
                tone={staminaState.tone}
                color={staminaState.color}
                onTap={openGauge}
              />
            </div>
          </div>

          <div className="rscore-meta-strip">
            <span>
              {tr('پوشش داده‌های امروز', 'Today’s data coverage')}{' '}
              <strong>
                <bdi>{fmtNum(dataScore)}%</bdi> · {fmtNum(dataCount)} {tr('از', 'of')} {fmtNum(dataTotal)}
              </strong>
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {stamina?.load?.acwr != null && (
                <span className="rscore-meta-pill" style={{ color: stamina.load.color }}>
                  <span>{tr('بار', 'Load')} <bdi dir="ltr">{fmtNum(stamina.load.acwr)}</bdi></span>
                </span>
              )}
              {stamina?.calories?.today != null && (
                <span className="rscore-meta-pill">
                  <Icon name="flame" size={10} />
                  <span>{fmtNum(stamina.calories.today)}</span>
                </span>
              )}
            </div>
          </div>
        </>
      )}
    </HealthCardShell>
  )
}
