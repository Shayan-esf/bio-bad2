import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { DEFAULT_WOMENS_MODULES } from '../../lib/womens/womens-model.js'
import CycleSettingsTab from './CycleSettingsTab.jsx'

/**
 * CycleModulesConfigModal
 * Two-tab control center:
 * 1. Personalize displayed modules.
 * 2. Physiological cycle & pregnancy baseline parameters.
 */
export default function CycleModulesConfigModal({
  isOpen = false,
  modulesConfig = {},
  cycleLength = 28,
  periodLength = 5,
  mode = 'track',
  pregnancyWeek = 14,
  dueDate = '۱۵ آبان ۱۴۰۵',
  onSave = () => {},
  onClose = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [activeTab, setActiveTab] = useState('modules')
  const [localConfig, setLocalConfig] = useState(() => ({ ...modulesConfig }))
  const [localCycleLength, setLocalCycleLength] = useState(cycleLength)
  const [localPeriodLength, setLocalPeriodLength] = useState(periodLength)
  const [localMode, setLocalMode] = useState(mode)
  const [localPregnancyWeek, setLocalPregnancyWeek] = useState(pregnancyWeek)
  const [localDueDate, setLocalDueDate] = useState(dueDate)

  useEffect(() => {
    if (!isOpen) return
    setLocalConfig({ ...modulesConfig })
    setLocalCycleLength(cycleLength)
    setLocalPeriodLength(periodLength)
    setLocalMode(mode)
    setLocalPregnancyWeek(pregnancyWeek)
    setLocalDueDate(dueDate)
  }, [isOpen, modulesConfig, cycleLength, periodLength, mode, pregnancyWeek, dueDate])

  if (!isOpen) return null

  const handleToggle = (id) => {
    setLocalConfig((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const handleResetDefaults = () => {
    const defaults = {}
    for (const [k, v] of Object.entries(DEFAULT_WOMENS_MODULES)) {
      defaults[k] = v.defaultOn
    }
    setLocalConfig(defaults)
    setLocalCycleLength(28)
    setLocalPeriodLength(5)
    setLocalMode('track')
  }

  const handleSaveAndClose = () => {
    onSave(localConfig, {
      cycleLength: localCycleLength,
      periodLength: localPeriodLength,
      mode: localMode,
      pregnancyWeek: localPregnancyWeek,
      dueDate: localDueDate
    })
    onClose()
  }

  const categories = [
    { key: 'core', labelFa: 'ماژول‌های پایه و ناوبری' },
    { key: 'tracking', labelFa: 'ثبت و تقویم' },
    { key: 'analysis', labelFa: 'تحلیل، پیش‌بینی و باروری' },
    { key: 'athletics', labelFa: 'دستورات ورزشی و تطبیق' },
    { key: 'care', labelFa: 'مراقبت، همراه و هشدارها' },
    { key: 'pregnancy', labelFa: 'بارداری و رشد جنین' },
    { key: 'lifestyle', labelFa: 'مکمل و سبک زندگی' }
  ]

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[85vh] text-start"
        >
          {/* Header */}
          <div className="p-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
            <div>
              <h3 className="text-[14.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
                {isFa ? 'تنظیمات و شخصی‌سازی ماژول‌ها' : 'Settings & Modules'}
              </h3>
              <p className="text-[11px] text-[#777677] dark:text-slate-400 m-0 mt-0.5">
                {isFa ? 'پیکربندی پارامترهای بیولوژیک و کارت‌های فعال' : 'Configure cycle parameters & cards'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-300 active:scale-95 transition-transform"
            >
              <Icon name="x" size={16} />
            </button>
          </div>

          {/* Tabs Selector */}
          <div className="grid grid-cols-2 p-1.5 m-3 bg-slate-100 dark:bg-slate-800/80 rounded-xl gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('modules')}
              className={`py-1.5 rounded-lg text-[11.5px] font-extrabold transition-all cursor-pointer ${
                activeTab === 'modules'
                  ? 'bg-white dark:bg-slate-700 text-rose-500 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
              }`}
            >
              {isFa ? 'ماژول‌های صفحه' : 'Modules'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`py-1.5 rounded-lg text-[11.5px] font-extrabold transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-white dark:bg-slate-700 text-rose-500 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
              }`}
            >
              {isFa ? 'تنظیمات چرخه و بارداری' : 'Cycle Settings'}
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-4">
            {activeTab === 'modules' ? (
              categories.map((cat) => {
                const items = Object.values(DEFAULT_WOMENS_MODULES).filter(
                  (m) => m.category === cat.key
                )
                if (!items.length) return null

                return (
                  <div key={cat.key} className="space-y-1.5">
                    <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 px-1 m-0">
                      {isFa ? cat.labelFa : cat.key}
                    </h4>
                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-1.5 border border-slate-100 dark:border-white/5 space-y-1">
                      {items.map((mod) => {
                        const isOn = localConfig[mod.id] ?? mod.defaultOn
                        return (
                          <button
                            key={mod.id}
                            type="button"
                            onClick={() => handleToggle(mod.id)}
                            className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-white dark:hover:bg-slate-800 transition-colors text-start cursor-pointer"
                          >
                            <span className="text-[11.5px] font-semibold text-[#0A090A] dark:text-slate-200">
                              {isFa ? mod.labelFa : mod.id}
                            </span>
                            <div
                              className={`w-9 h-5 rounded-full transition-colors relative flex items-center px-0.5 ${
                                isOn ? 'bg-rose-500' : 'bg-slate-300 dark:bg-slate-600'
                              }`}
                            >
                              <div
                                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                                  isOn ? 'translate-x-4 rtl:-translate-x-4' : 'translate-x-0'
                                }`}
                              />
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })
            ) : (
              <CycleSettingsTab
                mode={localMode}
                setMode={setLocalMode}
                cycleLength={localCycleLength}
                setCycleLength={setLocalCycleLength}
                periodLength={localPeriodLength}
                setPeriodLength={setLocalPeriodLength}
                pregnancyWeek={localPregnancyWeek}
                setPregnancyWeek={setLocalPregnancyWeek}
                dueDate={localDueDate}
                setDueDate={setLocalDueDate}
              />
            )}
          </div>

          {/* Footer */}
          <div className="p-3.5 border-t border-slate-100 dark:border-white/5 bg-slate-50/60 dark:bg-slate-800/30 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="px-3 py-2 rounded-xl text-[11px] font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 transition-colors"
            >
              {isFa ? 'پیش‌فرض' : 'Reset'}
            </button>

            <button
              type="button"
              onClick={handleSaveAndClose}
              className="px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-[12px] font-extrabold shadow-md active:scale-95 transition-all cursor-pointer"
            >
              {isFa ? 'ذخیره تنظیمات' : 'Save Changes'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
