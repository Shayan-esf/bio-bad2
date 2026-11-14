import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { useStore } from '@store/core/useStore.js'
import BioTitanCharacterSvg from './BioTitanCharacterSvg.jsx'
import BioTitanAdminPanel from './BioTitanAdminPanel.jsx'
import {
  MASCOT_STATES,
  TITAN_STATES,
  resolveMascotState,
  resolveTitanState,
} from './lib/titan-states.js'

// Re-exported so existing imports (`BioTitanMascot.jsx`) keep resolving.
export { MASCOT_STATES, TITAN_STATES, resolveMascotState, resolveTitanState }

const TREND_CLASS = {
  good: 'bg-[var(--status-good-bg)] text-[var(--status-good-text)]',
  warn: 'bg-[var(--status-medium-bg)] text-[var(--status-medium-text)]',
  neutral: 'bg-[var(--surface-3)] text-[var(--label-2)]',
}

const TONE_TINT = {
  cyan: 'rgba(14,165,233,0.10)',
  mint: 'rgba(16,185,129,0.10)',
  blue: 'rgba(21,93,252,0.10)',
  purple: 'rgba(139,92,246,0.10)',
  amber: 'rgba(245,158,11,0.12)',
  peach: 'rgba(249,115,22,0.12)',
}

/**
 * BioTitan — the biometric companion.
 *
 * `variant="card"`      stand-alone surface (its own border/background).
 * `variant="embedded"`  no surface of its own: it sits flat inside a parent card,
 *                       so the report card stays one piece instead of card-in-card.
 */
export default function BioTitanMascot({
  bmi = 22,
  bfp = 18,
  gender = 'female',
  isFa = true,
  rateAnalysis = null,
  targetW = null,
  currentW = null,
  variant = 'card',
}) {
  const isFemale = gender === 'female'
  const embedded = variant === 'embedded'
  const calculatedKey = resolveTitanState(bmi, bfp, !isFemale)
  const user = useStore(s => s.user)
  const isAdmin = Boolean(user?.admin || user?.role === 'admin' || user?.isAdmin || user?.is_admin)
  const [adminPreviewKey, setAdminPreviewKey] = useState(null)
  const [reactionCount, setReactionCount] = useState(0)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const reduceMotion = useReducedMotion()

  const activeKey = isAdmin && adminPreviewKey ? adminPreviewKey : calculatedKey
  const current = MASCOT_STATES[activeKey] || MASCOT_STATES.athletic
  const baseSpeech = isFa ? (isFemale ? current.femaleSpeech : current.maleSpeech) : current.speechEn
  const metric = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))

  const trend = (() => {
    const delta = rateAnalysis?.avgWeeklyDelta
    if (delta == null || !Number.isFinite(Number(delta))) return null
    const d = Number(delta)
    const abs = metric(Math.abs(d))
    const unit = isFa ? 'کیلوگرم' : 'kg'
    if (Math.abs(d) < 0.1) {
      return { tone: 'neutral', icon: 'minus', text: isFa ? 'میانگین هفتگی باثبات' : 'Stable weekly average' }
    }
    const hasGoal = targetW != null && currentW != null && Number(targetW) !== Number(currentW)
    const wantsGain = hasGoal && Number(targetW) > Number(currentW)
    const toward = hasGoal && ((d < 0 && !wantsGain) || (d > 0 && wantsGain))
    if (hasGoal) {
      return toward
        ? { tone: 'good', icon: d > 0 ? 'trendingUp' : 'trendingDown', text: isFa ? `هفته‌ای حدود ${abs} ${unit} به هدف نزدیک‌تر` : `~${abs} ${unit}/week closer to goal` }
        : { tone: 'warn', icon: d > 0 ? 'trendingUp' : 'trendingDown', text: isFa ? `هفته‌ای حدود ${abs} ${unit} از هدف دورتر` : `~${abs} ${unit}/week away from goal` }
    }
    return {
      tone: 'neutral',
      icon: d > 0 ? 'trendingUp' : 'trendingDown',
      text: isFa ? `میانگین هفتگی: ${d > 0 ? '+' : '−'}${abs} ${unit}` : `Weekly avg: ${d > 0 ? '+' : '−'}${abs} ${unit}`,
    }
  })()

  const reactionLine = reactionCount === 0
    ? (isFa ? 'برای واکنش تایتان ضربه بزن' : 'Tap Titan for a reaction')
    : (isFa ? current.reactionsFa : current.reactionsEn)[(reactionCount - 1) % 3]

  const handlePointerMove = e => {
    if (reduceMotion || e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ rx: -y * 12, ry: x * 16 })
  }

  return (
    <section
      className={
        embedded
          ? 'relative text-start'
          : 'relative mb-4 overflow-hidden rounded-[24px] border border-[var(--sep)] bg-[var(--surface-2)] p-3 sm:p-4'
      }
      data-state={activeKey}
      aria-label={isFa ? 'تایتان بیومتریک' : 'BioTitan companion'}
    >
      {!embedded && (
        <div
          className="pointer-events-none absolute -top-20 -end-20 h-56 w-56 rounded-full opacity-20 blur-3xl transition-colors duration-700"
          style={{ backgroundColor: current.accent }}
          aria-hidden="true"
        />
      )}

      {/* Identity row: who the companion is right now */}
      <div className="relative z-10 mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="sparkles" tone={current.tone} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="m-0 truncate text-[13px] font-black text-[var(--label)]">
                {isFa ? 'تایتان بیومتریک' : 'BioTitan Companion'}
              </h3>
              <span className="rounded-full border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-0.5 text-[9.5px] font-extrabold whitespace-nowrap text-[var(--label-3)]">
                {isFemale ? (isFa ? 'دخترانه' : 'Female') : (isFa ? 'پسرانه' : 'Male')}
              </span>
            </div>
            <p className="m-0 mt-0.5 text-[10.5px] font-medium text-[var(--label-3)]">
              {isFa ? 'همراه سه‌بعدی متناسب با فرم بدن و روند تو' : 'A 3D companion tuned to your body and trend'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-black whitespace-nowrap"
            style={{ backgroundColor: `${current.accent}14`, borderColor: `${current.accent}35`, color: current.accent }}
          >
            <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: current.accent }} />
            {isFa ? current.labelFa : current.labelEn}
          </span>
          {isAdmin && adminPreviewKey && adminPreviewKey !== calculatedKey && (
            <button
              type="button"
              onClick={() => { setAdminPreviewKey(null); setReactionCount(0) }}
              className="h-8 cursor-pointer rounded-lg border border-[var(--sep)] bg-[var(--surface-card)] px-2 text-[10px] font-bold text-[var(--label-2)]"
            >
              {isFa ? 'داده واقعی' : 'Live'}
            </button>
          )}
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-[190px_minmax(0,1fr)]">
        {/* Character stage — a soft tinted backdrop instead of a boxed tile */}
        <div
          className={
            embedded
              ? 'relative mx-auto flex w-full max-w-[240px] flex-col items-center rounded-2xl p-2 sm:max-w-none'
              : 'relative mx-auto flex w-full max-w-[240px] flex-col items-center rounded-2xl border border-[var(--sep)] p-3 sm:max-w-none'
          }
          style={{ background: `radial-gradient(circle at 50% 30%, ${TONE_TINT[current.tone] || current.accent + '1f'} 0%, transparent 72%)` }}
        >
          <motion.button
            type="button"
            data-testid="titan-character-button"
            onClick={() => setReactionCount(c => c + 1)}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
            whileTap={reduceMotion ? undefined : { scale: 0.95 }}
            className="cursor-pointer rounded-2xl border-0 bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-blue)]"
            style={{ perspective: 700 }}
            aria-label={isFa ? 'ضربه به تایتان برای واکنش' : 'Tap Titan for a reaction'}
          >
            <motion.div
              animate={reduceMotion ? undefined : { rotateX: tilt.rx, rotateY: tilt.ry }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <BioTitanCharacterSvg
                key={activeKey}
                state={activeKey}
                gender={isFemale ? 'female' : 'male'}
                size={168}
                reactionKey={reduceMotion ? 0 : reactionCount}
              />
            </motion.div>
          </motion.button>

          <div className="mt-1 flex w-full items-center justify-center gap-1.5">
            <span className="rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-0.5 text-[9.5px] font-black tabular-nums whitespace-nowrap text-[var(--label-2)]">
              BMI {metric(bmi)}
            </span>
            <span className="rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-0.5 text-[9.5px] font-black tabular-nums whitespace-nowrap text-[var(--label-2)]">
              {isFa ? `چربی ${metric(bfp)}٪` : `BFP ${metric(bfp)}%`}
            </span>
          </div>

          <div className="mt-2 min-h-[18px] w-full text-center">
            <AnimatePresence>
              <motion.p
                key={reactionCount}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="m-0 text-[10px] font-extrabold"
                style={{ color: reactionCount ? current.accent : 'var(--label-3)' }}
                aria-live="polite"
              >
                {reactionLine}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        {/* Voice + nudge — the same column the card reads down, separated by a hairline */}
        <div
          className={
            embedded
              ? 'flex min-w-0 flex-col justify-between text-start sm:border-s sm:border-[var(--sep)] sm:ps-4'
              : 'flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--sep)] bg-[var(--surface-card)] p-3.5 text-start'
          }
        >
          <div>
            <div className="mb-1.5 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: current.accent }} />
              <span className="text-[10.5px] font-bold text-[var(--label-2)]">
                {isFa ? `پیام بایو-تایتان · ${current.subLabelFa}` : `BioTitan Voice · ${current.subLabelEn}`}
              </span>
            </div>
            <p className="m-0 text-[12px] font-medium leading-relaxed text-[var(--label)] sm:text-[12.5px]">
              «{baseSpeech}»
            </p>
            {trend && (
              <span className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black whitespace-nowrap ${TREND_CLASS[trend.tone]}`}>
                <Icon name={trend.icon} size={12} />
                {trend.text}
              </span>
            )}
          </div>

          <div className="mt-3 flex items-start gap-2.5 border-t border-[var(--sep)] pt-2.5">
            <CardIcon name={current.icon} tone={current.tone} size="sm" className="!w-7 !h-7 !text-[14px] !rounded-[9px] mt-0.5" />
            <div className="min-w-0">
              <div className="text-[10px] font-black text-[var(--label-2)]">
                {isFa ? 'تلنگر زیستی و انگیزه برای اقدام:' : 'Biometric action nudge:'}
              </div>
              <p className="m-0 mt-0.5 text-[11px] leading-relaxed text-[var(--label-2)]">
                {isFa ? current.nudgeFa : current.nudgeEn}
              </p>
            </div>
          </div>
        </div>
      </div>

      {isAdmin && (
        <BioTitanAdminPanel
          activeKey={activeKey}
          calculatedKey={calculatedKey}
          isFa={isFa}
          onSelect={key => { setAdminPreviewKey(key); setReactionCount(0) }}
        />
      )}
    </section>
  )
}
