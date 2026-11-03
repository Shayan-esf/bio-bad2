import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import StatAction3dWidget, { WIDGET_STATES } from '@shared/ui/StatAction3dWidget.jsx'
import { getActivityStatInsight } from '../lib/activity-stats-insights.js'

const STAT_TABS = [
  { key: 'total', labelFa: 'کل جلسات', icon: 'dumbbell' },
  { key: 'month', labelFa: 'این ماه', icon: 'calendar' },
  { key: 'adherence', labelFa: 'وفاداری', icon: 'flame' },
  { key: 'weight', labelFa: 'وزن', icon: 'scale' },
]

const COLOR_MAP = {
  blue: {
    bg: 'from-blue-500/10 via-sky-500/5 to-transparent',
    border: 'border-blue-500/25 dark:border-blue-400/20',
    badge: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    btn: 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20',
  },
  emerald: {
    bg: 'from-emerald-500/10 via-teal-500/5 to-transparent',
    border: 'border-emerald-500/25 dark:border-emerald-400/20',
    badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    btn: 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20',
  },
  amber: {
    bg: 'from-amber-500/10 via-orange-500/5 to-transparent',
    border: 'border-amber-500/25 dark:border-amber-400/20',
    badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    btn: 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/20',
  },
  purple: {
    bg: 'from-purple-500/10 via-violet-500/5 to-transparent',
    border: 'border-purple-500/25 dark:border-purple-400/20',
    badge: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    btn: 'bg-purple-600 hover:bg-purple-700 shadow-purple-500/20',
  },
}

const STATE_TO_QUOTE = {
  optimal: 'energetic',
  moderate: 'focused',
  attention: 'recovery',
}

export default function ActivityStatsDetailModal({
  isOpen,
  initialStatKey = 'total',
  workouts = [],
  monthW = 0,
  adherence = {},
  streak = 0,
  bwDelta30 = null,
  unit = 'kg',
  onClose,
  onNavigateHistory,
  onOpenWeighIns,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [activeKey, setActiveKey] = useState(initialStatKey)
  const [widgetState, setWidgetState] = useState('optimal')

  useEffect(() => {
    if (isOpen && initialStatKey) setActiveKey(initialStatKey)
  }, [isOpen, initialStatKey])

  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const insight = useMemo(
    () => getActivityStatInsight({
      statKey: activeKey,
      workouts,
      monthW,
      adherence,
      streak,
      bwDelta30,
      unit,
      mascotState: STATE_TO_QUOTE[widgetState] || 'energetic',
      isFa,
    }),
    [activeKey, workouts, monthW, adherence, streak, bwDelta30, unit, widgetState, isFa]
  )

  const themeStyle = COLOR_MAP[insight.color] || COLOR_MAP.emerald

  const cycleWidgetState = () => {
    const idx = WIDGET_STATES.findIndex((s) => s.id === widgetState)
    const nextIdx = (idx + 1) % WIDGET_STATES.length
    setWidgetState(WIDGET_STATES[nextIdx].id)
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center bg-black/70 backdrop-blur-md"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-stat-modal-title"
      >
        <motion.div
          initial={{ y: '100%', opacity: 0.5 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg rounded-t-[32px] sm:rounded-b-[32px] bg-white dark:bg-slate-900 border-t sm:border border-slate-200/90 dark:border-white/10 shadow-2xl p-4 sm:p-6 text-start relative overflow-hidden h-[90vh] sm:h-auto max-h-[92vh] flex flex-col"
        >
          {/* Top Bottom-Sheet Drag Handle */}
          <div className="w-12 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mb-3 shrink-0 sm:hidden" />

          {/* Header Row */}
          <div className="flex items-start justify-between gap-2 mb-3 shrink-0">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${themeStyle.badge}`}>
                  {insight.badge}
                </span>
                <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  {insight.status}
                </span>
              </div>
              <h3 id="activity-stat-modal-title" className="text-lg sm:text-xl font-black text-slate-900 dark:text-white m-0">
                {insight.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label={isFa ? 'بستن' : 'Close'}
            >
              <Icon name="xmark" size={16} />
            </button>
          </div>

          {/* Segmented Metric Tabs */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/70 mb-3.5 shrink-0">
            {STAT_TABS.map((tab) => {
              const active = tab.key === activeKey
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveKey(tab.key)}
                  className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  <Icon name={tab.icon} size={12} />
                  <span>{tab.labelFa}</span>
                </button>
              )
            })}
          </div>

          {/* Scrollable Body: 3D Action Widget & Scientific Insight */}
          <div className="flex-1 overflow-y-auto space-y-3.5 pe-1 text-[12px] leading-relaxed">
            {/* 3D Action Interactive Widget Card */}
            <div className={`rounded-3xl bg-gradient-to-b ${themeStyle.bg} border ${themeStyle.border} p-4 flex flex-col items-center relative overflow-hidden`}>
              {/* Guidance Bubble */}
              <motion.div
                key={`${activeKey}-${widgetState}`}
                initial={{ opacity: 0, y: -4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="w-full text-center px-3.5 py-2 rounded-2xl bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border border-slate-200/60 dark:border-white/10 text-[11.5px] font-bold text-slate-800 dark:text-slate-100 shadow-xs mb-1"
              >
                {insight.quote}
              </motion.div>

              {/* Central 3D Procedural Action Device */}
              <div className="my-1">
                <StatAction3dWidget
                  type={activeKey}
                  state={widgetState}
                  size={155}
                  onTap={cycleWidgetState}
                  interactive={true}
                />
              </div>

              {/* Activity / Performance State Pills */}
              <div className="flex items-center justify-center gap-2 mt-1">
                {WIDGET_STATES.map((st) => {
                  const sel = st.id === widgetState
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setWidgetState(st.id)}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                        sel
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm scale-103'
                          : 'bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      <span>{st.labelFa}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Metric Insight & Details Card */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-white/5 space-y-2.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                  {isFa ? 'وضعیت فعلی شما' : 'Current Value'}
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black text-slate-900 dark:text-white">
                    {insight.value}
                  </span>
                  <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                    {insight.unit}
                  </span>
                </div>
              </div>

              <p className="text-[12px] text-slate-600 dark:text-slate-300 leading-normal m-0">
                {insight.summary}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/50 dark:border-white/5">
                {insight.chips.map((c, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/50 dark:border-white/5">
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{c.label}</div>
                    <div className="text-[11.5px] font-bold text-slate-800 dark:text-slate-200 mt-0.5 truncate">{c.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Action Row */}
          <div className="mt-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 shrink-0 flex items-center gap-2">
            {(activeKey === 'total' || activeKey === 'month') && onNavigateHistory && (
              <button
                type="button"
                onClick={() => { onClose?.(); onNavigateHistory() }}
                className="py-3 px-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[12px] transition-all cursor-pointer flex items-center justify-center gap-1 shrink-0 active:scale-[0.98]"
              >
                <Icon name="clock" size={14} />
                <span>{isFa ? 'مشاهده تاریخچه' : 'View History'}</span>
              </button>
            )}

            {activeKey === 'weight' && onOpenWeighIns && (
              <button
                type="button"
                onClick={() => { onClose?.(); onOpenWeighIns() }}
                className="py-3 px-3.5 rounded-2xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 font-bold text-[12px] transition-all cursor-pointer flex items-center justify-center gap-1 shrink-0 active:scale-[0.98]"
              >
                <Icon name="scale" size={14} />
                <span>{isFa ? 'دفترچه توزین' : 'Weigh-ins'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className={`flex-1 py-3 rounded-2xl text-white font-bold text-[13px] shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-[0.99] ${themeStyle.btn}`}
            >
              <Icon name="check" size={16} />
              <span>{isFa ? 'متوجه شدم' : 'Got it'}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
