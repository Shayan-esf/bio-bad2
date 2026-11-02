import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { SYMPTOM_GROUPS } from '../../lib/womens/womens-model.js'

/**
 * SymptomLogFlowModal
 * Comprehensive self-report flow across physical symptoms, mood, bleeding, discharge, sleep, and notes.
 */
export default function SymptomLogFlowModal({
  isOpen = false,
  day = 14,
  existingLog = null,
  onSave = () => {},
  onClose = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const [answers, setAnswers] = useState(() => existingLog?.answers || {})
  const [note, setNote] = useState(() => existingLog?.note || '')

  if (!isOpen) return null

  const handleToggle = (groupId, optionId, multi) => {
    setAnswers((prev) => {
      const current = prev[groupId] || []
      if (!multi) {
        return {
          ...prev,
          [groupId]: current.includes(optionId) ? [] : [optionId]
        }
      }
      if (optionId === 'none') {
        return {
          ...prev,
          [groupId]: current.includes('none') ? [] : ['none']
        }
      }
      const filtered = current.filter((x) => x !== 'none')
      const updated = filtered.includes(optionId)
        ? filtered.filter((x) => x !== optionId)
        : [...filtered, optionId]
      return {
        ...prev,
        [groupId]: updated
      }
    })
  }

  const handleSave = () => {
    const totalCount = Object.values(answers).reduce((sum, arr) => sum + (arr?.length || 0), 0)
    onSave({
      id: existingLog?.id || `log_${Date.now()}`,
      day,
      date: new Date().toISOString(),
      answers,
      note,
      symptomCount: totalCount
    })
    onClose()
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-start"
        >
          {/* Header */}
          <div className="p-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
            <div>
              <h3 className="text-[14.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
                {isFa ? `ثبت وضعیت روز ${toPersianDigits(day)} چرخه` : `Daily Log — Day ${day}`}
              </h3>
              <span className="text-[10.5px] text-[#777677] dark:text-slate-400 mt-0.5 block">
                {isFa ? 'خوداظهاری علائم، خلق، خواب و یادداشت' : 'Self-report symptoms, mood, and sleep'}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-300 active:scale-95 transition-transform"
            >
              <Icon name="x" size={16} />
            </button>
          </div>

          {/* Form scrollable body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {SYMPTOM_GROUPS.map((group) => {
              const selected = answers[group.id] || []
              return (
                <div key={group.id} className="space-y-1.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-slate-200">
                      {group.title}
                    </span>
                    {group.hint && (
                      <span className="text-[9.5px] text-slate-400 dark:text-slate-500">
                        {group.hint}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {group.options.map((opt) => {
                      const isSel = selected.includes(opt.id)
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleToggle(group.id, opt.id, group.multi)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                            isSel
                              ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/50 dark:border-white/5'
                          }`}
                        >
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}

            {/* Note input */}
            <div className="space-y-1 pt-2">
              <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-slate-200 block px-1">
                {isFa ? 'یادداشت شخصی این روز:' : 'Personal Note:'}
              </span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={isFa ? 'هر نکته دیگری درباره حس و حال، ورزش یا تغذیه امروز...' : 'Any details...'}
                rows={3}
                className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-white/10 p-3 text-[11.5px] text-[#0A090A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
              />
            </div>
          </div>

          {/* Footer Save */}
          <div className="p-3.5 border-t border-slate-100 dark:border-white/5 bg-slate-50/60 dark:bg-slate-800/30 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-[11.5px] font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 transition-colors"
            >
              {isFa ? 'انصراف' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-6 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-[12px] font-extrabold shadow-md active:scale-95 transition-all"
            >
              {isFa ? 'ثبت گزارش' : 'Save Report'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
