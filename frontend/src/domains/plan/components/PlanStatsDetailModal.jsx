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
  { key: 'routines', labelFa: 'روتین‌ها', labelEn: 'Routines', img: '/img/plan-3d/routines.webp' },
  { key: 'exercises', labelFa: 'حرکات', labelEn: 'Exercises', img: '/img/plan-3d/exercises.webp' },
  { key: 'sets', labelFa: 'ست‌ها', labelEn: 'Sets', img: '/img/plan-3d/sets.webp' },
  { key: 'duration', labelFa: 'زمان', labelEn: 'Time', img: '/img/plan-3d/duration.webp' },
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
  const activeTab = STAT_TABS.find((t) => t.key === activeKey) || STAT_TABS[0]

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center bg-black/60 backdrop-blur-sm"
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
          className="w-full max-w-lg rounded-t-[28px] sm:rounded-b-[28px] bg-white dark:bg-[#14151c] border-t sm:border border-black/[0.06] dark:border-white/[0.08] shadow-2xl p-4 sm:p-5 text-start relative overflow-hidden h-[90vh] sm:h-auto max-h-[92vh] flex flex-col"
        >
          {/* Top Bottom-Sheet Drag Handle */}
          <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/15 mx-auto mb-3 shrink-0 sm:hidden" />

          {/* Clean Header Row with 3D Icon Tile */}
          <div className="flex items-center justify-between gap-3 mb-3.5 shrink-0">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-11 h-11 rounded-[15px] bg-black/[0.035] dark:bg-white/[0.06] flex items-center justify-center shrink-0">
                <img
                  src={activeTab.img}
                  alt=""
                  aria-hidden="true"
                  className="w-8 h-8 object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 id="plan-stat-modal-title" className="text-[17px] font-black text-[#0A090A] dark:text-white leading-snug truncate m-0">
                  {insight.title}
                </h3>
                <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                  <span className={`text-[10.5px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${themeStyle.badge}`}>
                    {insight.badge}
                  </span>
                  <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 truncate">
                    {insight.status}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.07] dark:hover:bg-white/[0.12] text-[#52525B] dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label={isFa ? 'بستن' : 'Close'}
            >
              <Icon name="xmark" size={16} />
            </button>
          </div>

          {/* Segmented Metric Tabs with 3D Mini Icons */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-[16px] bg-black/[0.04] dark:bg-white/[0.06] mb-3.5 shrink-0">
            {STAT_TABS.map((tab) => {
              const active = tab.key === activeKey
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveKey(tab.key)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-1.5 rounded-[12px] text-[11.5px] font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-[#0A090A] dark:text-white shadow-xs'
                      : 'text-[#64748B] dark:text-slate-400 hover:text-[#0A090A] dark:hover:text-white'
                  }`}
                >
                  <img
                    src={tab.img}
                    alt=""
                    aria-hidden="true"
                    className={`w-4 h-4 object-contain shrink-0 transition-opacity ${active ? 'opacity-100' : 'opacity-65'}`}
                  />
                  <span className="truncate">{isFa ? tab.labelFa : tab.labelEn}</span>
                </button>
              )
            })}
          </div>

          {/* Scrollable Body: 3D Action Widget & Scientific Insight */}
          <div className="flex-1 overflow-y-auto space-y-3.5 pe-0.5 text-[12px] leading-relaxed">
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
            <div className="p-4 rounded-[20px] bg-black/[0.03] dark:bg-white/[0.045] space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400">
                  {isFa ? 'مقدار فعلی برنامه' : 'Current Value'}
                </span>
                <div className="flex items-baseline gap-1 tabular-nums">
                  <span className="text-[26px] font-black leading-none text-[#0A090A] dark:text-white">
                    {insight.value}
                  </span>
                  <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400">
                    {insight.unit}
                  </span>
                </div>
              </div>

              <p className="text-[12px] text-[#52525B] dark:text-slate-300 leading-relaxed m-0">
                {insight.summary}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {insight.chips.map((c, i) => (
                  <div key={i} className="px-3 py-2.5 rounded-[14px] bg-white/85 dark:bg-white/[0.05]">
                    <div className="text-[10.5px] font-medium text-[#64748B] dark:text-slate-400 truncate">{c.label}</div>
                    <div className="text-[12.5px] font-extrabold text-[#0A090A] dark:text-slate-100 mt-0.5 truncate">{c.value}</div>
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

          {/* Bottom Primary Black Action Button */}
          <div className="mt-3.5 pt-3 border-t border-black/[0.05] dark:border-white/[0.06] shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[48px] py-3 rounded-[16px] bg-[#0A090A] hover:bg-[#222022] dark:bg-white dark:hover:bg-slate-100 text-white dark:text-[#0A090A] font-extrabold text-[14px] transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-[0.985]"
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
