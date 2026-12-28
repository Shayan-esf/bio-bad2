import { useState, useEffect } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import DossierEmptyState from '@domains/coaching/components/ui/DossierEmptyState.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import {
  healthStatus,
  loadHealth,
  readHealthAggregates,
  readHealthVitals,
} from '../../health/platform/health-sync.js'
import { fetchHealthLatest } from '../../health/platform/health-api.js'
import useBiopadMetrics from '../hooks/useBiopadMetrics.js'
import {
  AVAILABLE_METRIC_CARDS,
  DEFAULT_ACTIVE_CARDS,
  STORAGE_KEY,
  SUPPLEMENT_TONES,
} from '../constants/biopad-cards.js'

export { AVAILABLE_METRIC_CARDS }

const NOT_LOGGED = 'ثبت نشده'
const dash = v => (v == null ? '–' : toPersianDigits(v))
const pctOf = (value, baseline) =>
  value == null || !baseline ? 0 : Math.min(100, Math.round((value / baseline) * 100))

const EASE = [0.22, 1, 0.36, 1]

const compactBtn =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-[12px] font-extrabold transition-colors active:scale-[0.98]'

function TelemetryTile({
  icon,
  tone,
  title,
  source,
  value,
  unit,
  valueClassName = '',
  badge,
  barPct,
  barClassName = 'bg-[var(--amber)]',
  footerLeft,
  footerRight,
  delay = 0,
}) {
  const reduce = useReducedMotion()
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.26, delay: reduce ? 0 : delay, ease: EASE }}
      className="flex min-w-0 flex-col gap-3 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <CardIcon name={icon} tone={tone} size="sm" />
        <div className="min-w-0 flex-1">
          <h4 className="m-0 truncate text-[12px] font-extrabold leading-tight text-[var(--label)]">
            {title}
          </h4>
          <div className="mt-0.5 truncate text-[10.5px] text-[var(--label-3)]">{source}</div>
        </div>
      </div>

      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-1">
            <span
              className={`truncate font-mono text-[20px] font-black tracking-tight sm:text-[22px] ${
                valueClassName || 'text-[var(--label)]'
              }`}
            >
              {value}
            </span>
            {unit ? (
              <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold text-[var(--label-3)]">
                {unit}
              </span>
            ) : null}
          </div>
          {badge}
        </div>

        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
          <div
            className={`h-full rounded-full ${barClassName}`}
            style={{ width: `${barPct}%` }}
          />
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--sep)]/60 pt-2 text-[10.5px] text-[var(--label-3)]">
        <span className="min-w-0 truncate">{footerLeft}</span>
        <span className="min-w-0 truncate text-end">{footerRight}</span>
      </div>
    </motion.article>
  )
}

export default function CoachBioPadBanner({ selectedTrainee }) {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const reduce = useReducedMotion()

  const [loading, setLoading] = useState(true)
  const [statusInfo, setStatusInfo] = useState({ status: 'checking', granted: false })
  const [healthConfig, setHealthConfig] = useState({ on: false, written: {}, at: 0 })
  const [vitals, setVitals] = useState(null)
  const [backendData, setBackendData] = useState(null)
  const [showSettings, setShowSettings] = useState(false)

  const [activeCards, setActiveCards] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch {}
    return DEFAULT_ACTIVE_CARDS
  })

  const toggleCard = id => {
    setActiveCards(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
      const finalSelection = next.length > 0 ? next : [id]
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(finalSelection))
      } catch {}
      return finalSelection
    })
  }

  const resetCardsToDefault = () => {
    setActiveCards(DEFAULT_ACTIVE_CARDS)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ACTIVE_CARDS))
    } catch {}
  }

  useEffect(() => {
    let mounted = true
    setLoading(true)

    Promise.all([
      healthStatus().catch(() => ({ status: 'unsupported', granted: false })),
      loadHealth().catch(() => ({ on: false, written: {}, at: 0 })),
      readHealthAggregates().catch(() => null),
      readHealthVitals().catch(() => null),
      fetchHealthLatest().catch(() => null),
    ])
      .then(([st, cfg, aggs, vit, backendLatest]) => {
        if (!mounted) return
        setStatusInfo(st || { status: 'unsupported', granted: false })
        setHealthConfig(cfg || { on: false, written: {}, at: 0 })
        setBackendData(backendLatest?.ok ? backendLatest : null)
        setVitals({ aggs, vit })
        setLoading(false)
      })
      .catch(() => {
        if (!mounted) return
        setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  const isConnected = Boolean(
    (statusInfo?.status === 'available' && healthConfig?.on) ||
    statusInfo?.granted ||
    backendData?.hasData ||
    (backendData?.lastSyncAt && backendData.lastSyncAt > 0) ||
    S?.healthMetrics?.providers?.healthConnect?.granted
  )

  const {
    telemetry,
    profile,
    readiness,
    sleepLog,
    sleepData,
    hydrationData,
    recoveryData,
    bodyCompData,
    heartRateData,
    stepsData,
    caffeineData,
    supplementsList,
  } = useBiopadMetrics({
    S,
    user,
    selectedTrainee,
    vitals,
    backendData,
    isConnected,
    statusInfo,
    healthConfig,
  })

  const needsDeload = recoveryData.score != null && recoveryData.score < 65

  return (
    <div className="dossier-section-wrap font-sans text-start">
      <DossierCard
        icon="batteryCharging"
        title="تلمتری سلامت و ریکاوری (BioPad)"
        subtitle="پایش بلادرنگ شاخص‌های زیستی، ریکاوری سیستم عصبی و خوداظهاری مکمل‌های شاگرد"
        delay={0.04}
        status={
          isConnected ? (
            <StatusPill tone="ok">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--green)]" aria-hidden="true" />
              داده‌های زنده Health Connect
            </StatusPill>
          ) : (
            <StatusPill>
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--label-3)]" aria-hidden="true" />
              پایشگر هوشمند بیومتریک و پروفایل
            </StatusPill>
          )
        }
        actions={
          <button
            type="button"
            onClick={() => setShowSettings(!showSettings)}
            aria-expanded={showSettings}
            className={`dossier-chip min-h-11${showSettings ? ' is-active' : ''}`}
            title="انتخاب کارت‌های تلمتری نمایشی"
          >
            <Icon name="gear" size={14} />
            <span>شخصی‌سازی کارت‌ها</span>
          </button>
        }
      >
        {showSettings && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
            className="flex min-w-0 flex-col gap-3 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 sm:p-3.5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h4 className="m-0 flex items-center gap-1.5 text-[12px] font-extrabold text-[var(--label)]">
                  <Icon name="sliders" size={15} className="shrink-0 text-[var(--amber)]" />
                  <span>شخصی‌سازی کارت‌های تلمتری بیوپاد</span>
                </h4>
                <p className="m-0 mt-1 text-[11px] leading-5 text-[var(--label-3)]">
                  کارت‌هایی را که مایلید برای این شاگرد مانیتور شوند انتخاب کنید:
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={resetCardsToDefault}
                  className={`${compactBtn} border-transparent bg-transparent text-[var(--label-3)] underline hover:text-[var(--label)]`}
                >
                  بازنشانی به پیش‌فرض
                </button>
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className={`${compactBtn} border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] hover:bg-[var(--surface-3)]`}
                >
                  تأیید و بستن
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 min-[560px]:grid-cols-2 lg:grid-cols-4">
              {AVAILABLE_METRIC_CARDS.map(card => {
                const isActive = activeCards.includes(card.id)
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => toggleCard(card.id)}
                    aria-pressed={isActive}
                    className={`flex min-h-11 cursor-pointer items-center justify-between gap-2.5 rounded-xl border p-2.5 text-start transition-all ${
                      isActive
                        ? 'border-[var(--amber)]/40 bg-[var(--amber)]/[0.07] ring-1 ring-[var(--amber)]/20'
                        : 'border-[var(--sep)] bg-[var(--surface-2)] opacity-60 hover:opacity-100'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <CardIcon name={card.icon} tone={card.tone} size="sm" />
                      <span className="min-w-0">
                        <span className="block truncate text-[12px] font-bold text-[var(--label)]">
                          {card.labelFa}
                        </span>
                        <span className="mt-0.5 block truncate text-[10.5px] text-[var(--label-3)]">
                          {card.descFa}
                        </span>
                      </span>
                    </span>

                    <span
                      className={`grid h-4 w-4 shrink-0 place-items-center rounded-md border ${
                        isActive
                          ? 'border-[var(--amber)] bg-[var(--amber)] text-[#20160a]'
                          : 'border-[var(--sep)] bg-[var(--surface)]'
                      }`}
                      aria-hidden="true"
                    >
                      {isActive && <Icon name="check" size={11} />}
                    </span>
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 gap-2 min-[560px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {activeCards.includes('sleep') && (
            <TelemetryTile
              delay={0.06}
              icon="moon"
              tone="blue"
              title="خواب شبانه"
              source={sleepData.source}
              value={dash(sleepData.hours)}
              unit="ساعت"
              badge={
                <StatusPill>
                  {sleepData.score == null ? NOT_LOGGED : `امتیاز ٪${toPersianDigits(sleepData.score)}`}
                </StatusPill>
              }
              barPct={pctOf(sleepData.mins, 480)}
              footerLeft={<>خواب عمیق: {sleepData.deepMins == null ? NOT_LOGGED : `${toPersianDigits(Math.floor(sleepData.deepMins / 60))}:${toPersianDigits(String(sleepData.deepMins % 60).padStart(2, '0'))}`}</>}
              footerRight={<>REM: {sleepData.remMins == null ? NOT_LOGGED : `${toPersianDigits(sleepData.remMins)} د`}</>}
            />
          )}

          {activeCards.includes('water') && (
            <TelemetryTile
              delay={0.09}
              icon="drop"
              tone="cyan"
              title="آب مصرفی روزانه"
              source={hydrationData.source}
              value={dash(hydrationData.consumedLiters)}
              unit={hydrationData.targetLiters == null ? '' : `از ${toPersianDigits(hydrationData.targetLiters)} لیتر`}
              badge={
                <StatusPill>
                  {hydrationData.pct == null ? NOT_LOGGED : `٪${toPersianDigits(hydrationData.pct)} هدف`}
                </StatusPill>
              }
              barPct={hydrationData.pct ?? 0}
              footerLeft={<>لیوان: {dash(hydrationData.glasses)}</>}
              footerRight={<>هدف: {dash(hydrationData.targetLiters)} لیتر</>}
            />
          )}

          {activeCards.includes('recovery') && (
            <TelemetryTile
              delay={0.12}
              icon="heart"
              tone="purple"
              title="باتری ریکاوری و HRV"
              source={recoveryData.source}
              value={recoveryData.score == null ? '–' : `٪${toPersianDigits(recoveryData.score)}`}
              valueClassName={needsDeload ? 'text-[var(--red)]' : 'text-[var(--green)]'}
              unit="شارژ ریکاوری"
              badge={
                <StatusPill tone={needsDeload ? 'rose' : 'ok'}>{recoveryData.status}</StatusPill>
              }
              barPct={recoveryData.score == null ? 0 : Math.max(10, Math.min(100, recoveryData.score))}
              barClassName={needsDeload ? 'bg-[var(--red)]' : 'bg-[var(--green)]'}
              footerLeft={<>HRV: {recoveryData.hrvMs == null ? NOT_LOGGED : `${toPersianDigits(recoveryData.hrvMs)} ms`}</>}
              footerRight={
                recoveryData.score == null ? 'شارژ ریکاوری ثبت نشده است' : needsDeload ? 'نیازمند استراحت' : 'آمادگی عصبی کامل'
              }
            />
          )}

          {activeCards.includes('bodyComp') && (
            <TelemetryTile
              delay={0.15}
              icon="scale"
              tone="mint"
              title="ترکیب بدنی و BMI"
              source={bodyCompData.source}
              value={dash(bodyCompData.weightKg)}
              unit="کیلوگرم"
              badge={<StatusPill>BMI: {dash(bodyCompData.bmi)}</StatusPill>}
              barPct={pctOf(bodyCompData.bodyFatPct, 30)}
              footerLeft={<>قد: {dash(bodyCompData.heightCm)} س‌م</>}
              footerRight={<>چربی: {bodyCompData.bodyFatPct == null ? NOT_LOGGED : `٪${toPersianDigits(bodyCompData.bodyFatPct)}`}</>}
            />
          )}

          {activeCards.includes('heartRate') && (
            <TelemetryTile
              delay={0.18}
              icon="heart"
              tone="pink"
              title="ضربان استراحت (RHR)"
              source={heartRateData.source}
              value={dash(heartRateData.rhr)}
              unit="BPM"
              badge={<StatusPill>وضعیت: {heartRateData.status}</StatusPill>}
              barPct={pctOf(heartRateData.rhr, 100)}
              footerLeft={<>لحظه‌ای: {heartRateData.current == null ? NOT_LOGGED : `${toPersianDigits(heartRateData.current)} BPM`}</>}
              footerRight={heartRateData.rhr == null ? 'ضربان استراحتی ثبت نشده است' : 'ضربان استراحت ثبت‌شده'}
            />
          )}

          {activeCards.includes('steps') && (
            <TelemetryTile
              delay={0.21}
              icon="bolt"
              tone="amber"
              title="گام‌ها و تحرک روزانه"
              source={stepsData.source}
              value={stepsData.steps == null ? '–' : toPersianDigits(stepsData.steps.toLocaleString())}
              unit="گام"
              badge={
                <StatusPill>
                  {stepsData.pct == null ? NOT_LOGGED : `٪${toPersianDigits(stepsData.pct)}`}
                </StatusPill>
              }
              barPct={stepsData.pct ?? 0}
              footerLeft={<>{dash(stepsData.distanceKm)} کیلومتر</>}
              footerRight={<>{dash(stepsData.activeCalories)} کالری فعال</>}
            />
          )}

          {activeCards.includes('caffeine') && (
            <TelemetryTile
              delay={0.24}
              icon="coffee"
              tone="orange"
              title="پنجره کافئین و خواب"
              source="پاکسازی آدنوزین"
              value={toPersianDigits(caffeineData.cutoffHours)}
              unit="ساعت قبل خواب"
              badge={<StatusPill>{caffeineData.sensitivityLabel}</StatusPill>}
              barPct={75}
              footerLeft={<>ساعت خواب: {caffeineData.sleepHourStr || NOT_LOGGED}</>}
              footerRight="قطع مصرف در عصر"
            />
          )}
        </div>

        {activeCards.includes('supplements') && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.26, delay: reduce ? 0 : 0.1, ease: EASE }}
            className="flex min-w-0 flex-col gap-3 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 sm:p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <CardIcon name="sparkles" tone="purple" size="sm" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h4 className="m-0 text-[12px] font-extrabold text-[var(--label)]">
                      مکمل‌های خوداظهاری ورزشکار
                    </h4>
                    <StatusPill>ثبت در پرونده سلامت</StatusPill>
                  </div>
                  <p className="m-0 mt-0.5 text-[10.5px] leading-4 text-[var(--label-3)]">
                    پایش مصرف دوره‌ای و روزانه مکمل‌های گزارش‌شده توسط شاگرد در پرسشنامه شناخت
                  </p>
                </div>
              </div>

              <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold text-[var(--label-3)]">
                {toPersianDigits(supplementsList.length)} مکمل فعال
              </span>
            </div>

            {supplementsList.length === 0 ? (
              <DossierEmptyState
                icon="sparkles"
                title="شاگرد هنوز مکمل‌های مصرفی خود را در پرسشنامه شناخت پروفایل ثبت نکرده است."
                hint="با انتخاب مکمل‌ها در پروفایل شاگرد (پروتئین وی، کراتین، منیزیم، ویتامین‌ها و...) پایش روزانه مصرف در این داشبورد نمایش داده می‌شود."
              />
            ) : (
              <div className="grid grid-cols-1 gap-2 min-[560px]:grid-cols-2 lg:grid-cols-3">
                {supplementsList.map((sup, idx) => {
                  const conf = SUPPLEMENT_TONES[sup.icon] || SUPPLEMENT_TONES.sparkles
                  return (
                    <motion.div
                      key={sup.id}
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reduce ? 0 : 0.26,
                        delay: reduce ? 0 : Math.min(idx, 6) * 0.035,
                        ease: EASE,
                      }}
                      className="flex min-w-0 items-center justify-between gap-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-3"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <CardIcon name={sup.icon} tone={conf.tone} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate text-[12px] font-bold text-[var(--label)]">
                            {sup.nameFa}
                          </div>
                          <div className="mt-0.5 truncate text-[10.5px] text-[var(--label-3)]">
                            {sup.dosage ? `${sup.dosage} • ${sup.timing}` : sup.sourceLabel}
                          </div>
                        </div>
                      </div>

                      {sup.isTaken ? (
                        <StatusPill tone="ok" icon="check">مصرف امروز</StatusPill>
                      ) : (
                        <StatusPill>ثبت پرونده</StatusPill>
                      )}
                    </motion.div>
                  )
                })}
              </div>
            )}
          </motion.div>
        )}
      </DossierCard>
    </div>
  )
}
