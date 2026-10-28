import { useState, useEffect, useMemo } from 'react'
import { useStore } from '../../../../store/core/useStore.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import { vibrate } from '../../../../lib/app/sound.js'

export const FASTING_PROTOCOLS = [
  { id: '16_8', fastHours: 16, eatHours: 8, labelFa: '۱۶:۸ استاندارد', shortFa: '۱۶:۸', descFa: '۱۶ ساعت ناشتایی • ۸ ساعت تغذیه' },
  { id: '18_6', fastHours: 18, eatHours: 6, labelFa: '۱۸:۶ پیشرفته', shortFa: '۱۸:۶', descFa: '۱۸ ساعت ناشتایی • ۶ ساعت تغذیه' },
  { id: '14_10', fastHours: 14, eatHours: 10, labelFa: '۱۴:۱۰ ملایم', shortFa: '۱۴:۱۰', descFa: '۱۴ ساعت ناشتایی • ۱۰ ساعت تغذیه' },
  { id: '20_4', fastHours: 20, eatHours: 4, labelFa: '۲۰:۴ جنگجو', shortFa: '۲۰:۴', descFa: '۲۰ ساعت ناشتایی • ۴ ساعت تغذیه' },
]

export function getAutophagyPhase(elapsedHours, isFa = true) {
  if (elapsedHours < 4) {
    return {
      phase: 1,
      titleFa: 'هضم و تثبیت قند',
      titleEn: 'Digestion & Glucose Normalization',
      descFa: 'سطح انسولین و قند خون در حال تثبیت هستند.',
      descEn: 'Blood sugar and insulin stabilizing.',
      color: 'text-blue-500',
      badgeBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      icon: 'sparkles',
    }
  }
  if (elapsedHours < 8) {
    return {
      phase: 2,
      titleFa: 'افت انسولین و استراحت کبد',
      titleEn: 'Insulin Drop & Liver Rest',
      descFa: 'مصرف ذخایر گلیکوژن کبد و افت انسولین.',
      descEn: 'Insulin drops; liver glycogen utilized.',
      color: 'text-amber-500',
      badgeBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      icon: 'shield',
    }
  }
  if (elapsedHours < 12) {
    return {
      phase: 3,
      titleFa: 'آغاز چربی‌سوزی کتوژنیک',
      titleEn: 'Fat Mobilization',
      descFa: 'تغییر سوخت بدن به بافت چربی و اکسیداسیون چربی.',
      descEn: 'Body shifts toward active fat burning.',
      color: 'text-orange-500',
      badgeBg: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
      icon: 'flame',
    }
  }
  if (elapsedHours < 16) {
    return {
      phase: 4,
      titleFa: 'اوج چربی‌سوزی و شروع اتوفاژی',
      titleEn: 'Peak Fat Burning & Autophagy',
      descFa: 'اتوفاژی سلولی فعال شده و میتوکندری‌ها پاکسازی می‌شوند.',
      descEn: 'Cellular cleanup and peak fat oxidation.',
      color: 'text-emerald-500',
      badgeBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      icon: 'bolt',
    }
  }
  return {
    phase: 5,
    titleFa: 'اتوفاژی عمیق و ترمیم سلولی',
    titleEn: 'Deep Autophagy & Immune Renewal',
    descFa: 'ترمیم DNA سلولی، کاهش التهاب و بازسازی ایمنی.',
    descEn: 'Deep cellular cleansing and renewal.',
    color: 'text-purple-500',
    badgeBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    icon: 'star',
  }
}

export default function FastingTodayCard({ S }) {
  const isFa = baseLang(getLang()) === 'fa'
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)

  // 1. Diet gating: strictly only active if user selected fasting in diet
  const isFastingDiet = Boolean(
    user?.dietaryStyle === 'fasting' ||
    user?.dietStyle === 'fasting' ||
    S?.profile?.dietaryStyle === 'fasting' ||
    S?.profile?.dietStyle === 'fasting' ||
    S?.dietPlan?.dietaryStyle === 'fasting' ||
    S?.dietPlan?.style === 'fasting'
  )

  if (!isFastingDiet) return null

  // 2. Fasting state
  const fastingState = S?.fasting || {}
  const protocolId = fastingState.protocol || '16_8'
  const activeProtocol = FASTING_PROTOCOLS.find(p => p.id === protocolId) || FASTING_PROTOCOLS[0]
  const isFasting = fastingState.isFasting !== false
  const startTime = fastingState.startTime || null
  const isRunning = Boolean(startTime)

  // Live timer tick every second only when running
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!isRunning) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [isRunning])

  const elapsedMs = isRunning ? Math.max(0, now - startTime) : 0
  const elapsedSec = Math.floor(elapsedMs / 1000)
  const elapsedHours = elapsedMs / 3600000

  const targetHours = isFasting ? activeProtocol.fastHours : activeProtocol.eatHours
  const targetMs = targetHours * 3600000
  const remainingMs = Math.max(0, targetMs - elapsedMs)
  const isGoalReached = isRunning && elapsedMs >= targetMs

  // Formatted duration
  const remSecTotal = Math.floor(remainingMs / 1000)
  const remH = Math.floor(remSecTotal / 3600)
  const remM = Math.floor((remSecTotal % 3600) / 60)
  const remS = remSecTotal % 60

  const elpH = Math.floor(elapsedSec / 3600)
  const elpM = Math.floor((elapsedSec % 3600) / 60)

  const pct = isRunning ? Math.min(100, Math.round((elapsedMs / targetMs) * 100)) : 0
  const autophagy = useMemo(() => getAutophagyPhase(elapsedHours, isFa), [elapsedHours, isFa])

  // Handlers
  const startFasting = () => {
    try { vibrate(8) } catch {}
    update(draft => {
      if (!draft.fasting) draft.fasting = {}
      draft.fasting.startTime = Date.now()
      draft.fasting.isFasting = true
      draft.fasting.protocol = protocolId
    })
  }

  const endFastAndEat = () => {
    try { vibrate(8) } catch {}
    update(draft => {
      if (!draft.fasting) draft.fasting = {}
      draft.fasting.startTime = Date.now()
      draft.fasting.isFasting = false
      draft.fasting.protocol = protocolId
    })
  }

  const resetFast = () => {
    try { vibrate(6) } catch {}
    update(draft => {
      if (!draft.fasting) draft.fasting = {}
      draft.fasting.startTime = null
      draft.fasting.isFasting = true
    })
  }

  const changeProtocol = (newProtoId) => {
    try { vibrate(4) } catch {}
    update(draft => {
      if (!draft.fasting) draft.fasting = {}
      draft.fasting.protocol = newProtoId
    })
  }

  // Circular gauge geometry
  const radius = 28
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (pct / 100) * circumference

  return (
    <div
      className="card purple"
      data-tone="purple"
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* 1. Header: Clean title, status indicator & protocol pill */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="timer" tone="purple" size="md" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="m-0 text-sm font-black text-[var(--label)]">
                {isFa ? 'فستینگ متناوب' : 'Intermittent Fasting'}
              </h3>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                  !isRunning
                    ? 'bg-black/5 dark:bg-white/5 text-[var(--label-3)]'
                    : isFasting
                    ? 'bg-purple-500/15 text-purple-600 dark:text-purple-400'
                    : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {!isRunning
                  ? (isFa ? 'آماده شروع' : 'Idle')
                  : isFasting
                  ? (isFa ? 'درحال ناشتایی' : 'Fasting')
                  : (isFa ? 'پنجره تغذیه' : 'Eating Window')}
              </span>
            </div>
            <p className="text-xs text-[var(--label-2)] m-0 mt-0.5">
              {isFa
                ? `پروتکل ${activeProtocol.labelFa}`
                : `${activeProtocol.shortFa} Protocol`}
            </p>
          </div>
        </div>

        {/* Protocol Selector Pill / Chips */}
        <div className="flex items-center gap-1 bg-black/5 dark:bg-white/5 p-1 rounded-xl shrink-0">
          {FASTING_PROTOCOLS.map(p => {
            const active = protocolId === p.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => changeProtocol(p.id)}
                className={`px-2 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                  active
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-[var(--label-3)] hover:text-[var(--label)]'
                }`}
              >
                {p.shortFa}
              </button>
            )
          })}
        </div>
      </div>

      {/* 2. Main Content Body */}
      {!isRunning ? (
        /* Idle State: Clean preparation card */
        <div className="py-2.5 px-3 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/5 dark:border-white/5 my-2">
          <div className="flex items-center justify-between gap-3 text-xs text-[var(--label-2)]">
            <span>{isFa ? activeProtocol.descFa : `${activeProtocol.fastHours}h fast • ${activeProtocol.eatHours}h eating`}</span>
            <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400">
              {isFa ? `هدف: ${toPersianDigits(activeProtocol.fastHours)} ساعت` : `Goal: ${activeProtocol.fastHours}h`}
            </span>
          </div>

          <button
            type="button"
            onClick={startFasting}
            className="mt-3 w-full py-2.5 px-4 rounded-xl text-xs font-black bg-purple-600 hover:bg-purple-500 text-white shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
          >
            <Icon name="play" style={{ fontSize: 13 }} />
            <span>{isFa ? `شروع ناشتایی (${activeProtocol.shortFa})` : `Start Fast (${activeProtocol.shortFa})`}</span>
          </button>
        </div>
      ) : (
        /* Running State: Crisp timer, gauge & status */
        <>
          <div className="flex items-center justify-between gap-3 my-2.5">
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-bold text-[var(--label-3)] mb-0.5">
                {isGoalReached
                  ? (isFa ? '🎉 هدف زمان فست تکمیل شد!' : '🎉 Fast Goal Achieved!')
                  : isFasting
                  ? (isFa ? 'زمان باقی‌مانده فست:' : 'Fast remaining:')
                  : (isFa ? 'زمان باقی‌مانده پنجره غذا:' : 'Eating window remaining:')}
              </div>

              <div className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-[var(--label)]">
                {isFa
                  ? `${toPersianDigits(String(remH).padStart(2, '0'))}:${toPersianDigits(String(remM).padStart(2, '0'))}:${toPersianDigits(String(remS).padStart(2, '0'))}`
                  : `${String(remH).padStart(2, '0')}:${String(remM).padStart(2, '0')}:${String(remS).padStart(2, '0')}`}
              </div>

              <div className="text-[11px] text-[var(--label-2)] mt-1 flex items-center gap-1.5 font-medium">
                <span className={`w-1.5 h-1.5 rounded-full ${isFasting ? 'bg-purple-500 animate-pulse' : 'bg-emerald-500 animate-pulse'}`} />
                <span>
                  {isFa
                    ? `سپری شده: ${toPersianDigits(elpH)} ساعت و ${toPersianDigits(elpM)} دقیقه`
                    : `Elapsed: ${elpH}h ${elpM}m`}
                </span>
                <span className="text-[var(--label-3)]">•</span>
                <span>
                  {isFa
                    ? `هدف: ${toPersianDigits(targetHours)} ساعت`
                    : `Goal: ${targetHours}h`}
                </span>
              </div>
            </div>

            {/* Circular Progress Gauge */}
            <div className="relative shrink-0 flex items-center justify-center w-16 h-16">
              <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 68 68">
                <circle
                  cx="34"
                  cy="34"
                  r={radius}
                  className="text-black/5 dark:text-white/10"
                  strokeWidth="5"
                  stroke="currentColor"
                  fill="transparent"
                />
                <circle
                  cx="34"
                  cy="34"
                  r={radius}
                  className={`${isFasting ? 'text-purple-500' : 'text-emerald-500'} transition-all duration-500`}
                  strokeWidth="5"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xs font-black text-[var(--label)] leading-none">
                  {toPersianDigits(pct)}٪
                </span>
              </div>
            </div>
          </div>

          {/* Biological State Banner (Fasting Mode Only) */}
          {isFasting && (
            <div className={`mt-2 p-2 rounded-xl border flex items-center gap-2.5 text-xs ${autophagy.badgeBg}`}>
              <Icon name={autophagy.icon} style={{ fontSize: 16 }} className="shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-black text-[11px] ${autophagy.color}`}>
                    {isFa ? autophagy.titleFa : autophagy.titleEn}
                  </span>
                  <span className="text-[10px] opacity-75 font-bold shrink-0">
                    {isFa ? `فاز ${toPersianDigits(autophagy.phase)}/۵` : `Phase ${autophagy.phase}/5`}
                  </span>
                </div>
                <p className="text-[10px] opacity-90 m-0 mt-0.5 truncate">
                  {isFa ? autophagy.descFa : autophagy.descEn}
                </p>
              </div>
            </div>
          )}

          {/* Action Row */}
          <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/5 flex items-center gap-2">
            <button
              type="button"
              onClick={isFasting ? endFastAndEat : startFasting}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 ${
                isFasting
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs'
                  : 'bg-purple-600 hover:bg-purple-500 text-white shadow-xs'
              }`}
            >
              <Icon name={isFasting ? 'utensils' : 'timer'} style={{ fontSize: 13 }} />
              <span>
                {isFasting
                  ? (isFa ? 'پایان ناشتایی و شروع پنجره غذا' : 'End Fast & Start Eating')
                  : (isFa ? 'آغاز مجدد فستینگ' : 'Start Fasting')}
              </span>
            </button>

            <button
              type="button"
              onClick={resetFast}
              title={isFa ? 'تنظیم مجدد یا ریست' : 'Reset'}
              className="p-2 rounded-xl text-[var(--label-3)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
            >
              <Icon name="reset" style={{ fontSize: 14 }} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}
