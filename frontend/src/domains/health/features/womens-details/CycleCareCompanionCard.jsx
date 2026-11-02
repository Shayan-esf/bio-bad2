import { useState } from 'react'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { DAY_LOADS, RELIEF_ACTIONS } from '../../lib/womens/womens-model.js'

/**
 * CycleCareCompanionCard
 * Daily physical load rater, quick self-care relief checklist, and partner support ask.
 */
export default function CycleCareCompanionCard({
  activeLoad = 'normal',
  onSelectLoad = () => {},
  onNudgeCompanion = () => {},
  onOpenAskHelp
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [doneRelief, setDoneRelief] = useState({})
  const [sentMessage, setSentMessage] = useState(false)

  const isHeavy = activeLoad === 'hard' || activeLoad === 'rough'

  const toggleRelief = (id) => {
    setDoneRelief((prev) => ({
      ...prev,
      [id]: !prev[id]
    }))
  }

  const handleSendNudge = () => {
    if (onOpenAskHelp) {
      onOpenAskHelp()
      return
    }
    setSentMessage(true)
    onNudgeCompanion('امروز روز سختیه؛ نیاز به استراحت و همراهی دارم.')
    setTimeout(() => setSentMessage(false), 3000)
  }

  return (
    <div className="rounded-[24px] bg-gradient-to-br from-white to-pink-50/40 dark:from-slate-900 dark:to-pink-950/20 border border-pink-100 dark:border-pink-900/30 shadow-[0_2px_12px_rgba(255,143,166,0.05)] p-4 text-start mb-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-pink-100 dark:bg-pink-950/60 text-pink-600 dark:text-pink-300 flex items-center justify-center">
            <Icon name="heart" size={15} />
          </div>
          <div>
            <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? 'همراه و مراقبت این روزها' : 'Care & Companionship'}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400">
              {isFa ? 'سنجش بار روز و اقدامات تسکین‌بخش' : 'Daily load & relief actions'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSendNudge}
          className="px-3 py-1.5 rounded-xl bg-pink-500 hover:bg-pink-600 text-white text-[11px] font-bold active:scale-95 transition-all cursor-pointer shadow-xs"
        >
          {sentMessage
            ? isFa ? 'پیام فرستاده شد ✓' : 'Sent!'
            : isFa ? 'پیام به همراه' : 'Ask Companion'}
        </button>
      </div>

      {/* Daily load selection */}
      <div className="mb-3">
        <span className="text-[10.5px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
          {isFa ? 'امروز از نظر جسمی و روانی چقدر سخته؟' : 'How heavy is today?'}
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {DAY_LOADS.map((load) => {
            const isSel = load.id === activeLoad
            return (
              <button
                key={load.id}
                type="button"
                onClick={() => onSelectLoad(load.id)}
                className={`py-2 px-1 rounded-xl border text-center text-[11px] font-bold transition-all cursor-pointer ${
                  isSel
                    ? 'border-transparent shadow-xs text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200/50 dark:border-white/5'
                }`}
                style={{
                  backgroundColor: isSel ? load.color : undefined
                }}
              >
                {load.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Relief actions checklist */}
      <div>
        <span className="text-[10.5px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
          {isFa ? 'راهکارهای تسکین و حال‌خوب‌کن:' : 'Relief actions:'}
        </span>
        <div className="space-y-1.5">
          {RELIEF_ACTIONS.map((action) => {
            const isDone = !!doneRelief[action.id]
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => toggleRelief(action.id)}
                className={`w-full p-2.5 rounded-xl border flex items-center justify-between text-start transition-all cursor-pointer ${
                  isDone
                    ? 'bg-pink-50/60 dark:bg-pink-950/20 border-pink-200 dark:border-pink-900/40 opacity-70'
                    : 'bg-white dark:bg-slate-800 border-slate-200/60 dark:border-white/10'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon name={action.icon || 'shield'} size={14} className="text-pink-500" />
                  <span
                    className={`text-[11px] ${
                      isDone
                        ? 'line-through text-slate-400 font-medium'
                        : 'text-[#0A090A] dark:text-slate-200 font-semibold'
                    }`}
                  >
                    {action.label}
                  </span>
                </div>
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center text-[10px] ${
                    isDone
                      ? 'bg-pink-500 border-pink-500 text-white font-bold'
                      : 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700'
                  }`}
                >
                  {isDone && '✓'}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Prominent Support Request for Heavy Days */}
      {isHeavy && (
        <div className="mt-3.5 pt-3 border-t border-pink-100 dark:border-pink-900/30">
          <button
            type="button"
            onClick={handleSendNudge}
            className="w-full py-2.5 px-4 rounded-xl bg-pink-500 hover:bg-pink-600 text-white text-[12px] font-extrabold flex items-center justify-center gap-2 shadow-sm active:scale-98 transition-all cursor-pointer"
          >
            <Icon name="heart" size={15} />
            <span>{isFa ? 'از همراهت کمک بخواه' : 'Ask Companion for Support'}</span>
          </button>
        </div>
      )}
    </div>
  )
}
