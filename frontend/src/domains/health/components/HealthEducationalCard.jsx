import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

const TONE_CONFIGS = {
  peach: {
    gradient: 'from-orange-500/[0.08] via-amber-500/[0.03] to-transparent',
    border: 'border-orange-500/25 dark:border-orange-400/20',
    glowColor: 'rgba(249, 115, 22, 0.15)',
    activeBorder: 'border-orange-500/40 dark:border-orange-400/30',
    itemActiveBg: 'bg-orange-50/50 dark:bg-orange-950/20',
    accentText: 'text-orange-600 dark:text-orange-400'
  },
  amber: {
    gradient: 'from-amber-500/[0.08] via-orange-500/[0.03] to-transparent',
    border: 'border-amber-500/25 dark:border-amber-400/20',
    glowColor: 'rgba(245, 158, 11, 0.15)',
    activeBorder: 'border-amber-500/40 dark:border-amber-400/30',
    itemActiveBg: 'bg-amber-50/50 dark:bg-amber-950/20',
    accentText: 'text-amber-600 dark:text-amber-400'
  },
  purple: {
    gradient: 'from-purple-500/[0.08] via-indigo-500/[0.03] to-transparent',
    border: 'border-purple-500/25 dark:border-purple-400/20',
    glowColor: 'rgba(147, 51, 234, 0.15)',
    activeBorder: 'border-purple-500/40 dark:border-purple-400/30',
    itemActiveBg: 'bg-purple-50/50 dark:bg-purple-950/20',
    accentText: 'text-purple-600 dark:text-purple-400'
  },
  cyan: {
    gradient: 'from-cyan-500/[0.08] via-sky-500/[0.03] to-transparent',
    border: 'border-cyan-500/25 dark:border-cyan-400/20',
    glowColor: 'rgba(6, 182, 212, 0.15)',
    activeBorder: 'border-cyan-500/40 dark:border-cyan-400/30',
    itemActiveBg: 'bg-cyan-50/50 dark:bg-cyan-950/20',
    accentText: 'text-cyan-600 dark:text-cyan-400'
  },
  mint: {
    gradient: 'from-emerald-500/[0.08] via-teal-500/[0.03] to-transparent',
    border: 'border-emerald-500/25 dark:border-emerald-400/20',
    glowColor: 'rgba(16, 185, 129, 0.15)',
    activeBorder: 'border-emerald-500/40 dark:border-emerald-400/30',
    itemActiveBg: 'bg-emerald-50/50 dark:bg-emerald-950/20',
    accentText: 'text-emerald-600 dark:text-emerald-400'
  },
  blue: {
    gradient: 'from-blue-500/[0.08] via-indigo-500/[0.03] to-transparent',
    border: 'border-blue-500/25 dark:border-blue-400/20',
    glowColor: 'rgba(2, 132, 199, 0.15)',
    activeBorder: 'border-blue-500/40 dark:border-blue-400/30',
    itemActiveBg: 'bg-blue-50/50 dark:bg-blue-950/20',
    accentText: 'text-blue-600 dark:text-blue-400'
  },
  rose: {
    gradient: 'from-rose-500/[0.08] via-pink-500/[0.03] to-transparent',
    border: 'border-rose-500/25 dark:border-rose-400/20',
    glowColor: 'rgba(244, 63, 94, 0.15)',
    activeBorder: 'border-rose-500/40 dark:border-rose-400/30',
    itemActiveBg: 'bg-rose-50/50 dark:bg-rose-950/20',
    accentText: 'text-rose-600 dark:text-rose-400'
  }
}

/**
 * HealthEducationalCard - Core unified clinical educational card.
 * Incorporates Delband's signature atmospheric mesh gradient, radial corner glow,
 * squircle CardIcon, optional video preview player, and smooth expandable accordion items.
 */
export default function HealthEducationalCard({
  title,
  subtitle,
  icon = 'bookOpen',
  tone = 'amber',
  items = [],
  video = null,
  initialExpandedIndex = 0,
  className = '',
  children = null
}) {
  const [expandedIndex, setExpandedIndex] = useState(initialExpandedIndex)
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)

  const cfg = TONE_CONFIGS[tone] || TONE_CONFIGS.amber

  return (
    <div
      className={`w-full relative overflow-hidden rounded-3xl p-5 border bg-white dark:bg-slate-900 ${cfg.border} shadow-xs text-start transition-all ${className}`}
    >
      {/* Signature Atmospheric Background Tint */}
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${cfg.gradient}`}
        aria-hidden="true"
      />

      {/* Signature Corner Glow */}
      <div
        className="pointer-events-none absolute -top-10 -end-10 w-44 h-44 rounded-full blur-3xl opacity-20"
        style={{ backgroundColor: cfg.glowColor }}
        aria-hidden="true"
      />

      {/* 1. Header Row */}
      <div className="flex items-center gap-3 mb-4 relative z-10">
        <CardIcon name={icon} tone={tone} size="md" />
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-black text-slate-900 dark:text-white m-0 tracking-tight truncate">
            {title}
          </h4>
          {subtitle && (
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium m-0 mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* 2. Optional Educational Video Preview Card */}
      {video && (
        <div className="mb-3.5 relative z-10 rounded-2xl overflow-hidden border border-slate-200/60 dark:border-white/10 shadow-xs bg-slate-900">
          <div
            onClick={() => {
              setIsVideoPlaying(!isVideoPlaying)
              if (video.onPlay) video.onPlay(!isVideoPlaying)
            }}
            className="relative w-full h-[135px] cursor-pointer group bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center overflow-hidden"
          >
            <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_30%_30%,rgba(245,158,11,0.4),transparent_60%)]" />
            <div className="absolute inset-0 bg-black/35 group-hover:bg-black/25 transition-colors" />

            <div className="relative w-12 h-12 rounded-full border-2 border-white/90 flex items-center justify-center text-white backdrop-blur-xs group-hover:scale-105 transition-transform shadow-lg">
              <Icon name="play" size={20} className="fill-white ms-0.5" />
            </div>

            {video.duration && (
              <div className="absolute bottom-2.5 start-2.5 px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-mono">
                {video.duration}
              </div>
            )}
          </div>

          {(video.title || video.subtitle) && (
            <div className="p-3 bg-white/90 dark:bg-slate-900/90 text-start border-t border-slate-200/50 dark:border-white/5">
              {video.subtitle && (
                <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500">
                  {video.subtitle}
                </div>
              )}
              {video.title && (
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                  {video.title}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 3. Items Accordion List */}
      {items && items.length > 0 && (
        <div className="space-y-2 relative z-10">
          {items.map((item, idx) => {
            const isExpanded = expandedIndex === idx
            const itemTitle = item.title || item.titleFa || item.q || item.question || item.headline
            const itemDesc = item.desc || item.descFa || item.a || item.answer || item.description || item.body

            return (
              <div
                key={item.id || idx}
                className={`rounded-2xl border transition-all overflow-hidden ${
                  isExpanded
                    ? `${cfg.itemActiveBg} ${cfg.activeBorder} shadow-2xs`
                    : 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200/60 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-start cursor-pointer select-none"
                >
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-snug">
                    {itemTitle}
                  </span>
                  <div
                    className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180 text-slate-700 dark:text-slate-200' : 'text-slate-400'
                    }`}
                  >
                    <Icon name="chevronDown" size={13} />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-3.5 pb-3 pt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/40 dark:border-white/5 font-normal">
                        {itemDesc}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      )}

      {/* 4. Custom Subchildren if provided */}
      {children && <div className="mt-3 relative z-10">{children}</div>}
    </div>
  )
}
