import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  SHARE_SCOPES,
  MOCK_COMPANIONS,
  MOCK_FRIENDS,
  CYCLE_PHASES,
  SUPPORT_MESSAGES
} from '../../lib/womens/womens-model.js'

/**
 * CycleSharingCard («همراهی»)
 * 1:1 port of Flutter `CycleSharingCard` from `cycle_sharing_card.dart`.
 * Dual-tab interface:
 * 1. «اشتراک من»: Companions with granular privacy scopes (switches), invite button, disconnect action.
 * 2. «همراه‌های من»: Friends' cycles, suggestions, today's symptoms, and one-tap support messages (nudges).
 */
export default function CycleSharingCard({
  companions: initialCompanions = MOCK_COMPANIONS,
  friends = MOCK_FRIENDS,
  onInvite = () => {},
  onNudge: propOnNudge,
  onNudgeFriend
}) {
  const onNudge = onNudgeFriend || propOnNudge || (() => {})
  const isFa = baseLang(getLang()) === 'fa'
  const [showingMine, setShowingMine] = useState(true)
  const [companions, setCompanions] = useState(initialCompanions)
  const [openCompanion, setOpenCompanion] = useState(null)
  const [openFriend, setOpenFriend] = useState(null)
  const [showingFriendCycle, setShowingFriendCycle] = useState({})
  const [sentNudge, setSentNudge] = useState(null)

  const toggleScope = (compId, scopeId) => {
    setCompanions((prev) =>
      prev.map((c) => {
        if (c.id !== compId) return c
        const has = c.scopes.includes(scopeId)
        return {
          ...c,
          scopes: has
            ? c.scopes.filter((s) => s !== scopeId)
            : [...c.scopes, scopeId]
        }
      })
    )
  }

  const removeCompanion = (compId) => {
    setCompanions((prev) => prev.filter((c) => c.id !== compId))
  }

  const handleNudge = (friend, msg) => {
    setSentNudge({ friendName: friend.name, text: msg.text })
    onNudge(friend, msg)
    setTimeout(() => setSentNudge(null), 3000)
  }

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header with Tab Switcher */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
          {isFa ? 'همراهی' : 'Cycle Sharing'}
        </h4>

        <div className="p-[3px] rounded-[12px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800 flex items-center">
          <button
            type="button"
            onClick={() => setShowingMine(true)}
            className={`px-3 py-1.5 rounded-[10px] text-[10px] font-extrabold transition-all cursor-pointer focus:outline-none ${
              showingMine
                ? 'bg-white dark:bg-slate-700 text-[#FF4D6D] shadow-2xs'
                : 'text-[#777677] dark:text-slate-400'
            }`}
          >
            {isFa ? 'اشتراک من' : 'My Sharing'}
          </button>

          <button
            type="button"
            onClick={() => setShowingMine(false)}
            className={`px-3 py-1.5 rounded-[10px] text-[10px] font-extrabold transition-all cursor-pointer focus:outline-none ${
              !showingMine
                ? 'bg-white dark:bg-slate-700 text-[#FF4D6D] shadow-2xs'
                : 'text-[#777677] dark:text-slate-400'
            }`}
          >
            {isFa ? 'همراه‌های من' : 'My Companions'}
          </button>
        </div>
      </div>

      {/* Toast Alert */}
      {sentNudge && (
        <div className="mb-3 p-2.5 rounded-[12px] bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 text-emerald-700 dark:text-emerald-300 text-[10.5px] font-bold flex items-center justify-between">
          <span>{`پیام «${sentNudge.text}» برای «${sentNudge.friendName}» فرستاده شد.`}</span>
          <Icon name="check" size={13} />
        </div>
      )}

      {/* 2. Tab 1: My Sharing */}
      {showingMine ? (
        <div className="space-y-3">
          <p className="text-[10.5px] leading-[1.8] text-[#777677] dark:text-slate-400 m-0">
            {isFa
              ? 'هرکس فقط همان چیزی را می‌بیند که برایش روشن کرده‌ای. هر زمان می‌توانی خاموشش کنی.'
              : 'Each person sees only what you enable for them. You can toggle off anytime.'}
          </p>

          <div className="space-y-2.5">
            {companions.map((comp) => {
              const isOpen = openCompanion === comp.id
              return (
                <div
                  key={comp.id}
                  className="rounded-[18px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800/60 overflow-hidden transition-all"
                >
                  {/* Card Header Bar */}
                  <div
                    onClick={() => setOpenCompanion(isOpen ? null : comp.id)}
                    className="p-3 flex items-center gap-2.5 cursor-pointer select-none"
                  >
                    {/* Avatar */}
                    <div className="w-[38px] h-[38px] rounded-full bg-rose-100 dark:bg-rose-950/40 text-[#FF4D6D] flex items-center justify-center font-black text-[13px] shrink-0">
                      {comp.name.slice(0, 1)}
                    </div>

                    {/* Name & Relation */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white truncate">
                          {comp.name}
                        </span>

                        {comp.pending && (
                          <span className="px-1.5 py-0.5 rounded-[6px] bg-[#FFB703]/16 text-[#B07800] text-[8px] font-extrabold shrink-0">
                            {isFa ? 'در انتظار تأیید' : 'Pending'}
                          </span>
                        )}
                      </div>

                      <span className="text-[9.5px] text-[#777677] dark:text-slate-400 block mt-0.5">
                        {isFa
                          ? `${comp.relation} • ${toPersianDigits(comp.scopes.length)} مورد به اشتراک گذاشته شده`
                          : `${comp.relation} • ${comp.scopes.length} scopes shared`}
                      </span>
                    </div>

                    {/* Expand Arrow */}
                    <div
                      className="text-[#777677] transition-transform duration-200"
                      style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                    >
                      <Icon name="chevronDown" size={18} />
                    </div>
                  </div>

                  {/* Accordion Privacy Scope Switches */}
                  {isOpen && (
                    <div className="px-3 pb-3 pt-1 border-t border-slate-200/50 dark:border-white/5 space-y-2">
                      {SHARE_SCOPES.map((sc) => {
                        const isChecked = comp.scopes.includes(sc.id)
                        const scIcon = (() => {
                          if (sc.id === 'phase') return 'activity'
                          if (sc.id === 'prediction') return 'calendar'
                          if (sc.id === 'symptoms') return 'droplet'
                          return 'book'
                        })()

                        return (
                          <div
                            key={sc.id}
                            className="flex items-center justify-between gap-2 py-1"
                          >
                            <div className="flex items-center gap-2">
                              <div
                                style={{
                                  color: isChecked ? '#FF4D6D' : '#777677'
                                }}
                              >
                                <Icon name={scIcon} size={15} />
                              </div>

                              <div>
                                <span
                                  className={`text-[11px] font-bold block ${
                                    isChecked
                                      ? 'text-[#0A090A] dark:text-white'
                                      : 'text-[#777677] dark:text-slate-400'
                                  }`}
                                >
                                  {sc.label}
                                </span>
                                <span className="text-[9px] leading-tight text-[#777677] dark:text-slate-400 block">
                                  {sc.desc}
                                </span>
                              </div>
                            </div>

                            {/* Toggle Switch */}
                            <label className="relative inline-flex items-center cursor-pointer shrink-0">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleScope(comp.id, sc.id)}
                                className="sr-only peer"
                              />
                              <div className="w-9 h-5 bg-[#ECECEE] dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#FF4D6D]" />
                            </label>
                          </div>
                        )
                      })}

                      {/* Remove Connection Button */}
                      <div className="pt-2 text-end">
                        <button
                          type="button"
                          onClick={() => removeCompanion(comp.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#FF4D6D] hover:underline cursor-pointer focus:outline-none"
                        >
                          <Icon name="linkOff" size={14} />
                          <span>{isFa ? 'قطع اشتراک' : 'Disconnect'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Invite New Companion Button */}
          <button
            type="button"
            onClick={onInvite}
            className="w-full h-11 rounded-[14px] border border-[#F3D9DF] dark:border-rose-900/50 text-[#FF4D6D] hover:bg-rose-50/50 dark:hover:bg-rose-950/20 text-[12px] font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer focus:outline-none"
          >
            <Icon name="personAdd" size={16} />
            <span>{isFa ? 'دعوت همراه تازه' : 'Invite New Companion'}</span>
          </button>
        </div>
      ) : (
        /* 3. Tab 2: Friends' Cycles */
        <div className="space-y-3">
          <p className="text-[10.5px] leading-[1.8] text-[#777677] dark:text-slate-400 m-0">
            {isFa
              ? 'کسانی که چرخه‌شان را با تو به اشتراک گذاشته‌اند. فقط همان بخشی را می‌بینی که خودشان روشن کرده‌اند.'
              : 'People who share their cycle with you. You only see what they chose to share.'}
          </p>

          <div className="space-y-2.5">
            {friends.map((friend) => {
              const phaseKey = friend.phase || 'follicular'
              const phase = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.follicular
              const isOpen = openFriend === friend.id
              const isDetailsOpen = !!showingFriendCycle[friend.id]

              const suggestion = (() => {
                if (phaseKey === 'period') return 'امروز روز استراحت اوست؛ یک چای یا دمنوش گرم حالش را بهتر می‌کند.'
                if (phaseKey === 'pms') return 'روزهای حساس پیش از قاعدگی است؛ هوایش را داشته باش و صبور باش.'
                if (phaseKey === 'ovulation') return 'انرژی و روحیه‌اش عالی است؛ بهترین زمان برای معاشرت و قرار کاری.'
                return 'فاز پرانرژی استروژن؛ حال جسمی و فکری‌اش روبه‌راه است.'
              })()

              return (
                <div
                  key={friend.id}
                  className="rounded-[18px] overflow-hidden transition-all text-start"
                  style={{ backgroundColor: `${phase.color}0F` }}
                >
                  {/* Card Header Bar */}
                  <div
                    onClick={() => setOpenFriend(isOpen ? null : friend.id)}
                    className="p-3 flex items-center gap-2.5 cursor-pointer select-none"
                  >
                    {/* Phase Mini Avatar */}
                    <div
                      className="w-[38px] h-[38px] rounded-full flex items-center justify-center font-black text-[13px] shrink-0 border"
                      style={{
                        backgroundColor: `${phase.color}1F`,
                        borderColor: phase.color,
                        color: phase.color
                      }}
                    >
                      {friend.name.slice(0, 1)}
                    </div>

                    {/* Friend Name & Phase Badge */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[12.5px] font-extrabold text-[#0A090A] dark:text-white truncate">
                          {friend.name}
                        </span>

                        <span
                          className="px-2 py-0.5 rounded-[7px] text-[8.5px] font-extrabold shrink-0"
                          style={{
                            backgroundColor: `${phase.color}24`,
                            color: phase.color
                          }}
                        >
                          {phase.name}
                        </span>
                      </div>

                      <span className="text-[9.5px] text-[#777677] dark:text-slate-400 block mt-0.5">
                        {isFa
                          ? `${friend.relation || 'دوست'} • روز ${toPersianDigits(friend.day || 14)}`
                          : `${friend.relation || 'Friend'} • Day ${friend.day || 14}`}
                      </span>
                    </div>

                    {/* Expand Arrow */}
                    <div
                      className="text-[#777677] transition-transform duration-200"
                      style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                    >
                      <Icon name="chevronDown" size={18} />
                    </div>
                  </div>

                  {/* Accordion Detail */}
                  {isOpen && (
                    <div className="px-3 pb-3 pt-1 space-y-2.5">
                      {/* Suggestion Box */}
                      <div className="p-3 rounded-[14px] bg-white dark:bg-slate-800 flex items-start gap-2 shadow-2xs">
                        <div style={{ color: phase.color }} className="shrink-0 mt-0.5">
                          <Icon name="volunteerActivism" size={15} />
                        </div>
                        <p className="text-[10.5px] leading-[1.8] text-[#0A090A] dark:text-slate-200 m-0">
                          {suggestion}
                        </p>
                      </div>

                      {/* Expand Cycle Details Button */}
                      <button
                        type="button"
                        onClick={() =>
                          setShowingFriendCycle((prev) => ({
                            ...prev,
                            [friend.id]: !prev[friend.id]
                          }))
                        }
                        className="w-full h-9 rounded-[12px] bg-white dark:bg-slate-800 border text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer focus:outline-none"
                        style={{
                          borderColor: `${phase.color}40`,
                          color: phase.color
                        }}
                      >
                        <Icon name={isDetailsOpen ? 'chevronUp' : 'activity'} size={14} />
                        <span>
                          {isDetailsOpen
                            ? (isFa ? 'بستن جزئیات چرخه' : 'Close Details')
                            : (isFa ? `جزئیات چرخه‌ی ${friend.name}` : `${friend.name}’s Cycle Details`)}
                        </span>
                      </button>

                      {isDetailsOpen && (
                        <div className="p-2.5 rounded-[12px] bg-white/70 dark:bg-slate-800/70 border border-slate-100 dark:border-white/5 text-[10px] text-[#777677] dark:text-slate-300">
                          {isFa
                            ? `چرخه ۲۸ روزه • روز ${toPersianDigits(friend.day || 14)} در فاز ${phase.name} • پیش‌بینی زمان پریود بعدی: حدود ۱۴ روز دیگر`
                            : `28-day cycle • Day ${friend.day || 14} in ${phase.name}`}
                        </div>
                      )}

                      {/* Nudge Support Chips */}
                      <div>
                        <span className="text-[10px] font-extrabold text-[#777677] dark:text-slate-400 block mb-1.5">
                          {isFa ? 'یک پیام کوتاه بفرست' : 'Send a Quick Note'}
                        </span>

                        <div className="flex flex-wrap gap-1.5">
                          {SUPPORT_MESSAGES.map((msg) => (
                            <button
                              key={msg.id}
                              type="button"
                              onClick={() => handleNudge(friend, msg)}
                              className="px-3 py-1.5 rounded-[12px] bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-2xs border border-slate-100 dark:border-white/5 flex items-center gap-1.5 text-[10px] font-bold text-[#0A090A] dark:text-white transition-all cursor-pointer focus:outline-none"
                            >
                              <div style={{ color: phase.color }}>
                                <Icon name={msg.icon || 'heart'} size={13} />
                              </div>
                              <span>{msg.text}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
