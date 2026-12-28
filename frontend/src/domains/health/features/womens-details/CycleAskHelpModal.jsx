import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { ASK_FOR_HELP_MESSAGES } from '../../lib/womens/womens-model.js'

/**
 * CycleAskHelpModal («از کی کمک می‌خوای؟»)
 * 1:1 port of Delband `_AskSheet` from `cycle_care_cards.dart`.
 */
export default function CycleAskHelpModal({
  isOpen = false,
  companions = [],
  onClose = () => {},
  onSend = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const recipients = useMemo(
    () => (companions || []).filter((c) => !c.pending),
    [companions]
  )

  const [selectedId, setSelectedId] = useState(recipients[0]?.id || '')
  const [selectedMsg, setSelectedMsg] = useState(null)

  useEffect(() => {
    if (isOpen) {
      setSelectedId(recipients[0]?.id || '')
      setSelectedMsg(null)
    }
  }, [isOpen, recipients])

  if (!isOpen) return null

  const activeRecipient = recipients.find((c) => c.id === selectedId) || recipients[0]

  const handleConfirm = () => {
    if (!selectedMsg || !activeRecipient) return
    onSend(activeRecipient.name, selectedMsg.text)
    onClose()
  }

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-xs"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          onClick={(e) => e.stopPropagation()}
          dir={isFa ? 'rtl' : 'ltr'}
          className="w-full max-w-[440px] rounded-t-[28px] bg-white dark:bg-slate-900 border-t border-slate-200/70 dark:border-white/10 shadow-2xl px-5 pt-3 pb-7 text-start max-h-[88vh] overflow-y-auto"
        >
          {/* Handle bar */}
          <div className="w-10 h-1 rounded-full bg-[#ECECEE] dark:bg-slate-700 mx-auto mb-4" />

          {/* 1. Recipient selector */}
          <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0 mb-2.5">
            {t("Who do you want to ask?")}
          </h4>

          <div className="flex flex-wrap gap-[7px] mb-4">
            {recipients.length === 0 ? (
              <div className="w-full rounded-[14px] bg-[#F7F7F7] dark:bg-slate-800/80 px-3.5 py-3 text-[11px] font-medium text-[#777677] dark:text-slate-300">
                {isFa
                  ? 'هنوز همراه فعالی اضافه نکرده‌ای. ابتدا از بخش «اشتراک و همراهی» یک همراه دعوت کن.'
                  : 'No active companions yet. Invite a companion from Sharing & Companions first.'}
              </div>
            ) : recipients.map((comp) => {
              const isSelected = comp.id === activeRecipient?.id
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => setSelectedId(comp.id)}
                  className={`px-[11px] py-2 rounded-[13px] border text-[10px] transition-all cursor-pointer active:scale-95 ${
                    isSelected
                      ? 'bg-[#FF4D6D]/12 border-[#FF4D6D] text-[#FF4D6D] font-extrabold'
                      : 'bg-[#F7F7F7] dark:bg-slate-800 border-transparent text-[#777677] dark:text-slate-300 font-medium'
                  }`}
                >
                  {`${comp.name} • ${comp.relation}`}
                </button>
              )
            })}
          </div>

          {/* 2. Message selector */}
          <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0 mb-1">
            {t("What should I say?")}
          </h4>
          <p className="text-[9.5px] text-[#777677] dark:text-slate-400 m-0 mb-2.5">
            {isFa
              ? 'نوشتنش وقتی حالت خوب نیست، خودش یک کار اضافه است.'
              : 'Writing a message from scratch when you feel awful is extra work.'}
          </p>

          <div className="space-y-[7px] mb-3.5">
            {ASK_FOR_HELP_MESSAGES.map((msg, idx) => {
              const isSelected = selectedMsg?.text === msg.text
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedMsg(msg)}
                  className={`w-full p-3 rounded-[15px] border flex items-center gap-2.5 text-start transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#FF4D6D]/8 border-[#FF4D6D]/40'
                      : 'bg-[#F7F7F7] dark:bg-slate-800/80 border-transparent'
                  }`}
                >
                  <div className="text-[#FF4D6D] shrink-0">
                    <Icon name={msg.icon} size={15} />
                  </div>
                  <span className="text-[10.5px] leading-[1.8] text-[#0A090A] dark:text-slate-100 flex-1">
                    {msg.text}
                  </span>
                </button>
              )
            })}
          </div>

          {/* 3. Send button */}
          <button
            type="button"
            disabled={!selectedMsg || !activeRecipient}
            onClick={handleConfirm}
            className="w-full h-[48px] rounded-[16px] text-[12.5px] font-extrabold transition-all cursor-pointer disabled:cursor-not-allowed disabled:bg-[#ECECEE] dark:disabled:bg-slate-800 disabled:text-[#777677] bg-[#FF4D6D] hover:bg-[#f23f60] text-white active:scale-[0.99]"
          >
            {!selectedMsg
              ? (t("Select a message"))
              : (isFa ? `فرستادن به ${activeRecipient?.name}` : `Send to ${activeRecipient?.name}`)}
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
