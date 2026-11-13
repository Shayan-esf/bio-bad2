import React from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import StatAction3dWidget from '@shared/ui/StatAction3dWidget.jsx'
import { COACH_TONES, tierUi } from './widget-tiers.js'

function TierEmblem({ tier, diameter = 38 }) {
  const iconSize = Math.round(diameter * 0.45)
  const lively = tier.effect === 'shimmer' || tier.effect === 'hologram'
  return (
    <div
      className="relative shrink-0 rounded-full overflow-hidden flex items-center justify-center"
      style={{
        width: diameter,
        height: diameter,
        background: `linear-gradient(135deg, ${tier.primaryLight}, ${tier.primary} 55%, ${tier.secondary})`,
        boxShadow: `0 3px 12px ${tier.glow}, inset 0 1.5px 2px rgba(255,255,255,0.55), inset 0 -2px 4px rgba(0,0,0,0.25)`,
      }}
      aria-hidden="true"
    >
      {lively && (
        <motion.div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(105deg, transparent 25%, rgba(255,255,255,0.55) 50%, transparent 75%)' }}
          animate={{ x: [-diameter, diameter] }}
          transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.2, ease: 'easeInOut' }}
        />
      )}
      <span className="relative text-white drop-shadow-xs flex items-center justify-center">
        <Icon name={tier.icon} size={iconSize} />
      </span>
    </div>
  )
}

function StageStrip({ achievement, isFa }) {
  const { stages, stageIndex, progressWithinStage } = achievement
  return (
    <div className="w-full flex items-center px-1 mt-1" role="list" aria-label={isFa ? 'مراحل دستاورد' : 'Achievement stages'}>
      {stages.map((stage, i) => {
        const connector = i < stages.length - 1
        const filled = i < stageIndex
        const active = i === stageIndex
        const nextTier = stages[i + 1]?.tier
        return (
          <React.Fragment key={stage.id}>
            <motion.div
              role="listitem"
              title={`${stage.name} · ${stage.epithet} · ${stage.requirement}`}
              className="relative shrink-0 rounded-full flex items-center justify-center"
              style={{
                width: active ? 30 : 24,
                height: active ? 30 : 24,
                background: stage.reached
                  ? `linear-gradient(140deg, ${stage.tier.primaryLight}, ${stage.tier.primary})`
                  : 'var(--surface-2, rgba(148,163,184,0.18))',
                color: stage.reached ? '#FFFFFF' : 'var(--label-muted, #94A3B8)',
                boxShadow: active ? `0 0 0 3px ${stage.tier.glowSoft}, 0 3px 10px ${stage.tier.glow}` : 'none',
                border: stage.reached ? 'none' : '1px solid rgba(148,163,184,0.35)',
              }}
              animate={active ? { scale: [1, 1.09, 1] } : { scale: 1 }}
              transition={active ? { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
            >
              <Icon name={stage.reached ? stage.tier.icon : 'lock'} size={active ? 14 : 11} />
            </motion.div>
            {connector && (
              <div className="relative flex-1 h-[3px] mx-1 rounded-full overflow-hidden" style={{ background: 'rgba(148,163,184,0.28)' }}>
                <motion.div
                  className="absolute inset-y-0 right-0 rounded-full"
                  style={{ background: `linear-gradient(to left, ${stage.tier.primary}, ${nextTier.primary})` }}
                  initial={false}
                  animate={{ width: filled ? '100%' : active ? `${Math.round(progressWithinStage * 100)}%` : '0%' }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                />
              </div>
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

export default function StatAchievementPanel({
  achievement,
  widgetType,
  quote,
  tone = 'energetic',
  onToneChange,
  isFa = true,
  size = 168,
}) {
  if (!achievement) return null
  const ui = tierUi(achievement.tierId)
  const percentText = isFa ? `${toPersianDigits(achievement.percent)}٪` : `${achievement.percent}%`

  return (
    <div className={`rounded-3xl bg-gradient-to-b ${ui.card} border ${ui.border} p-4 flex flex-col items-center relative overflow-hidden`}>
      <div className="w-full flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <TierEmblem tier={achievement.tier} />
          <div className="min-w-0">
            <div className="text-[12.5px] font-black text-slate-900 dark:text-white truncate">
              {achievement.stageLabel}
              <span className={`font-bold ${ui.text}`}> · {achievement.epithet}</span>
            </div>
            <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {achievement.headline}
            </div>
          </div>
        </div>
        <span className={`shrink-0 px-2 py-1 rounded-full text-[10.5px] font-black whitespace-nowrap ${ui.badge}`}>
          {percentText}
        </span>
      </div>

      <motion.div
        key={`${achievement.statKey}-${tone}`}
        initial={{ opacity: 0, y: -4, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full text-center px-3.5 py-2 rounded-2xl bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border border-slate-200/60 dark:border-white/10 text-[11.5px] font-bold text-slate-800 dark:text-slate-100 shadow-xs"
      >
        {quote}
      </motion.div>

      <div className="my-2 flex justify-center w-full">
        <StatAction3dWidget
          type={widgetType}
          tier={achievement.tierId}
          progress={achievement.progressWithinStage}
          burstKey={achievement.burstKey}
          size={size}
          title={isFa ? 'برای جشن مرحله ضربه بزنید' : 'Tap to celebrate this stage'}
        />
      </div>

      <StageStrip achievement={achievement} isFa={isFa} />

      <div className="w-full mt-3 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className={`text-[11px] font-black whitespace-nowrap ${ui.text}`}>{achievement.nextHint}</span>
          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {achievement.valueText} {achievement.unit}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-white/70 dark:bg-white/10 overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${ui.solid}`}
            initial={false}
            animate={{ width: `${achievement.percent}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        </div>
        <p className="text-[10.5px] text-slate-500 dark:text-slate-400 m-0 leading-relaxed">{achievement.basis}</p>
      </div>

      {onToneChange && (
        <div className="grid grid-cols-3 gap-1 p-1 mt-3 rounded-2xl bg-white/70 dark:bg-slate-800/70 w-full">
          {COACH_TONES.map((option) => {
            const selected = option.id === tone
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onToneChange(option.id)}
                aria-pressed={selected}
                className={`flex items-center justify-center gap-1 py-1.5 rounded-xl text-[10.5px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selected
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <Icon name={option.icon} size={11} />
                <span>{isFa ? option.labelFa : option.labelEn}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}