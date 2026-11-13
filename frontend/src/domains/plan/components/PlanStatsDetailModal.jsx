import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import StatAchievementPanel from '@shared/ui/stat-widgets/StatAchievementPanel.jsx'
import StatAchievementUgcPanel from '@shared/ui/stat-widgets/StatAchievementUgcPanel.jsx'
import { tierUi } from '@shared/ui/stat-widgets/widget-tiers.js'
import { getPlanStatInsight } from '../lib/plan-stats-insights.js'
import { getPlanAchievement } from '../lib/plan-achievements.js'

const STAT_TABS = [
  { key: 'routines', labelFa: 'روتین‌ها', icon: 'clipboard' },
  { key: 'exercises', labelFa: 'حرکات', icon: 'dumbbell' },
  { key: 'sets', labelFa: 'ست‌ها', icon: 'repeat' },
  { key: 'duration', labelFa: 'زمان', icon: 'clock' },
]

export default function PlanStatsDetailModal({
  isOpen,
  initialStatKey = 'routines',
  stats = {},
  onClose,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [activeKey, setActiveKey] = useState(initialStatKey)
  const [tone, setTone] = useState('energetic')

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
    () => getPlanStatInsight({
      statKey: activeKey,
      stats,
      mascotState: tone,
      isFa,
    }),
    [activeKey, stats, tone, isFa]
  )

  const achievement = useMemo(
    () => getPlanAchievement({ statKey: activeKey, stats, isFa }),
    [activeKey, stats, isFa]
  )

  const themeStyle = tierUi(achievement.tierId)

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center bg-black/70 backdrop-blur-md"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="plan-stat-modal-title"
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
              <h3 id="plan-stat-modal-title" className="text-lg sm:text-xl font-black text-slate-900 dark:text-white m-0">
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
            {/* Tiered achievement widget: stage ladder, progress ring and unlock burst */}
            <StatAchievementPanel
              achievement={achievement}
              widgetType={activeKey}
              quote={insight.quote}
              tone={tone}
              onToneChange={setTone}
              isFa={isFa}
              size={168}
            />

            {/* Metric Insight & Details Card */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-white/5 space-y-2.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                  {isFa ? 'مقدار فعلی برنامه' : 'Current Value'}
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

            {/* User-generated achievement log: note, stamp, photo and a shareable card */}
            <StatAchievementUgcPanel
              scope="plan"
              achievement={achievement}
              metricLabel={insight.title}
              valueText={insight.value}
              unitText={insight.unit}
              isFa={isFa}
            />
          </div>

          {/* Bottom Action Button */}
          <div className="mt-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className={`w-full py-3 rounded-2xl text-white font-bold text-[13px] shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-[0.99] ${themeStyle.btn}`}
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
