import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { ASK_FOR_HELP_MESSAGES, MOCK_COMPANIONS } from '../../lib/womens/womens-model.js'

/**
 * CycleAskHelpModal
 * Pre-composed companion support request sheet for high-strain or high-pain days.
 */
export default function CycleAskHelpModal({
  isOpen = false,
  onClose = () => {},
  onSend = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [selectedCompanion, setSelectedCompanion] = useState(MOCK_COMPANIONS[0]?.id || '')
  const [selectedMessage, setSelectedMessage] = useState(ASK_FOR_HELP_MESSAGES[0]?.id || '')
  const [customText, setCustomText] = useState('')

  if (!isOpen) return null

  const handleSend = () => {
    const companionObj = MOCK_COMPANIONS.find((c) => c.id === selectedCompanion) || MOCK_COMPANIONS[0]
    const messageObj = ASK_FOR_HELP_MESSAGES.find((m) => m.id === selectedMessage)
    const textToSend = customText.trim() || messageObj?.text || ''

    onSend(companionObj?.name || 'همراه', textToSend)
    onClose()
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200 dark:border-white/10 shadow-2xl p-4 text-start max-h-[85vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-100 dark:border-white/5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 flex items-center justify-center">
                <Icon name="heart" size={15} />
              </div>
              <div>
                <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
                  {isFa ? 'از همراهت کمک بخواه' : 'Ask Companion for Support'}
                </h4>
                <span className="text-[10px] text-[#777677] dark:text-slate-400 block">
                  {isFa ? 'پیام‌های از پیش‌آماده برای روزهای سخت' : 'Pre-written requests for rough days'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 flex items-center justify-center"
            >
              <Icon name="x" size={14} />
            </button>
          </div>

          {/* Select Companion */}
          <div className="mb-3">
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              {isFa ? 'از کی کمک می‌خوای؟' : 'Send to who?'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {MOCK_COMPANIONS.map((comp) => {
                const isSel = comp.id === selectedCompanion
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => setSelectedCompanion(comp.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                      isSel
                        ? 'bg-rose-500 border-rose-500 text-white shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200/50 dark:border-white/5 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {comp.name}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Select Message */}
          <div className="mb-3">
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              {isFa ? 'انتخاب متن پیام:' : 'Select message:'}
            </span>
            <div className="space-y-1.5">
              {ASK_FOR_HELP_MESSAGES.map((msg) => {
                const isSel = msg.id === selectedMessage
                return (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => {
                      setSelectedMessage(msg.id)
                      setCustomText('')
                    }}
                    className={`w-full p-2.5 rounded-xl border text-start flex items-start gap-2 transition-all cursor-pointer ${
                      isSel
                        ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-400 text-rose-800 dark:text-rose-200'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/50 dark:border-white/5 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Icon name={msg.icon} size={14} className="mt-0.5 shrink-0 text-rose-500" />
                    <span className="text-[11px] font-medium leading-relaxed">
                      {msg.text}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Custom Note */}
          <div className="mb-4">
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
              {isFa ? 'یا متن دلخواهت را بنویس:' : 'Or custom message:'}
            </span>
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder={isFa ? 'مثال: لطفاً برای ناهار یک سوپ گرم بگیر...' : 'Write custom request...'}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/60 dark:border-white/10 text-[11.5px] font-medium text-[#0A090A] dark:text-white outline-none focus:border-rose-500"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 rounded-xl text-[11px] font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400"
            >
              {isFa ? 'انصراف' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleSend}
              className="px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-[11.5px] font-extrabold shadow-md active:scale-95 transition-all cursor-pointer"
            >
              {isFa ? 'ارسال درخواست' : 'Send Request'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
