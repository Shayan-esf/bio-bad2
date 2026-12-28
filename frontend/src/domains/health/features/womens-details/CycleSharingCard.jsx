import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import {
  calculateCyclePhase,
  CYCLE_PHASES,
  SUPPORT_MESSAGES
} from '../../lib/womens/womens-model.js'

const SHARE_SCOPES = [
  {
    id: 'phase',
    labelFa: 'فاز و روز چرخه',
    labelEn: 'Phase & Cycle Day',
    noteFa: 'می‌بیند در کدام فاز چرخه هستی.',
    noteEn: 'Sees which phase you are in.',
    icon: 'sun'
  },
  {
    id: 'prediction',
    labelFa: 'پیش‌بینی پریود',
    labelEn: 'Period Prediction',
    noteFa: 'روز شروع پریود بعدی را می‌بیند.',
    noteEn: 'Sees next predicted period start.',
    icon: 'calendar'
  },
  {
    id: 'symptoms',
    labelFa: 'علائم ثبت‌شده',
    labelEn: 'Logged Symptoms',
    noteFa: 'درد، خلق و علائمی که ثبت کرده‌ای.',
    noteEn: 'Pain, mood, and daily logs.',
    icon: 'activity'
  },
  {
    id: 'notes',
    labelFa: 'یادداشت‌های شخصی',
    labelEn: 'Personal Notes',
    noteFa: 'متن یادداشت‌های آزادت را هم می‌خواند.',
    noteEn: 'Can read your free-form journal notes.',
    icon: 'editNote'
  }
]

const AVATAR_PALETTE = ['#FF4D6D', '#00B4D8', '#8B5CF6', '#10B981', '#FFB703']

function avatarColorFor(name = '') {
  let sum = 0
  for (let i = 0; i < name.length; i += 1) sum += name.charCodeAt(i)
  return AVATAR_PALETTE[sum % AVATAR_PALETTE.length]
}

function CycleAvatar({ name = '', avatar = null, size = 36 }) {
  const color = avatarColorFor(name)
  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name}
        width={size}
        height={size}
        className="rounded-full object-cover shrink-0"
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <div
      className="rounded-full flex items-center justify-center font-extrabold shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: `${color}29`,
        color,
        fontSize: `${Math.round(size * 0.42)}px`
      }}
    >
      {name ? name.charAt(0) : '؟'}
    </div>
  )
}

/**
 * 46x46 mini progress ring wrapping a 36px CycleAvatar (Delband `_MiniRing`).
 */
function FriendMiniRing({ day = 1, cycleLength = 28, name, avatar }) {
  const phaseKey = calculateCyclePhase(day, cycleLength)
  const phase = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.period
  const progress = Math.max(0, Math.min(1, day / Math.max(1, cycleLength)))
  const r = 20.5
  const circumference = 2 * Math.PI * r
  const dashOffset = circumference * (1 - progress)

  return (
    <div className="relative w-[46px] h-[46px] flex items-center justify-center shrink-0">
      <svg
        width="46"
        height="46"
        viewBox="0 0 46 46"
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="23"
          cy="23"
          r={r}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3"
          className="dark:stroke-slate-700"
        />
        <circle
          cx="23"
          cy="23"
          r={r}
          fill="none"
          stroke={phase.color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-700"
        />
      </svg>
      <CycleAvatar name={name} avatar={avatar} size={36} />
    </div>
  )
}

/**
 * Horizontal RTL strip of cycleLength day ticks with active day dot (Delband `_FriendCycleStripPainter`).
 */
function FriendCycleStrip({ day = 1, cycleLength = 28 }) {
  const width = 280
  const height = 34
  const gap = 2
  const count = Math.max(1, cycleLength)
  const tickW = (width - gap * (count - 1)) / count

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-[34px] block"
      role="img"
      aria-label={`Cycle strip day ${day} of ${cycleLength}`}
    >
      {Array.from({ length: count }).map((_, idx) => {
        const value = idx + 1
        // RTL: Day 1 on the right, Day N on the left
        const left = width - value * tickW - (value - 1) * gap
        const pKey = calculateCyclePhase(value, cycleLength)
        const pColor = (CYCLE_PHASES[pKey] || CYCLE_PHASES.period).color
        const isToday = value === day
        const isPast = value < day
        const barH = isToday ? height - 8 : height - 18
        const top = (height - 10 - barH) / 2 + 2

        return (
          <g key={value}>
            <rect
              x={left}
              y={top}
              width={Math.max(1.5, tickW)}
              height={barH}
              rx={tickW / 2}
              fill={pColor}
              fillOpacity={isToday ? 1 : isPast ? 0.5 : 0.2}
            />
            {isToday && (
              <circle
                cx={left + tickW / 2}
                cy={height - 3}
                r={2.4}
                fill={pColor}
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}

/**
 * Friend's cycle detail drawer gated strictly by their shared scopes (Delband `_FriendCycleDetail`).
 */
function FriendCycleDetail({ friend, phase, daysToPeriod, isFa }) {
  const scopes = friend.scopes || ['phase']
  const canPredict = scopes.includes('prediction')
  const canSeeSymptoms = scopes.includes('symptoms')
  const cycleLen = friend.cycleLength || 28

  return (
    <div className="mt-2.5 p-3 rounded-[16px] bg-white dark:bg-slate-900 border border-black/[0.04] dark:border-white/5">
      <FriendCycleStrip day={friend.day} cycleLength={cycleLen} />

      <div className="grid grid-cols-3 gap-2 mt-2.5 text-center">
        <div>
          <span className="text-[8.5px] text-[#777677] dark:text-slate-400 block">
            {t("Cycle day")}
          </span>
          <span className="text-[11px] font-extrabold text-[#0A090A] dark:text-white block mt-0.5">
            {isFa
              ? `${toPersianDigits(friend.day)} از ${toPersianDigits(cycleLen)}`
              : `${friend.day} of ${cycleLen}`}
          </span>
        </div>

        <div>
          <span className="text-[8.5px] text-[#777677] dark:text-slate-400 block">
            {t("Phase")}
          </span>
          <span
            className="text-[11px] font-extrabold block mt-0.5"
            style={{ color: phase.color }}
          >
            {phase.name}
          </span>
        </div>

        <div>
          <span className="text-[8.5px] text-[#777677] dark:text-slate-400 block">
            {canPredict ? (t("To period")) : (t("Forecast"))}
          </span>
          <span className="text-[11px] font-extrabold text-[#0A090A] dark:text-white block mt-0.5 truncate">
            {canPredict
              ? (isFa ? `${toPersianDigits(daysToPeriod)} روز` : `${daysToPeriod}d`)
              : (t("Not shared"))}
          </span>
        </div>
      </div>

      {/* Phase explanation box */}
      <div
        className="mt-2.5 p-[11px] rounded-[13px] flex items-start gap-2"
        style={{ backgroundColor: `${phase.color}12` }}
      >
        <div style={{ color: phase.color }} className="shrink-0 mt-0.5">
          <Icon name={phase.icon || 'sun'} size={14} />
        </div>
        <p className="text-[10px] leading-[1.85] text-[#0A090A] dark:text-slate-200 m-0">
          {phase.bodyNote}
        </p>
      </div>

      {/* Privacy lock indicator when symptoms are not shared */}
      {!canSeeSymptoms && (
        <div className="mt-2.5 flex items-center gap-1.5 text-[9.5px] text-[#777677] dark:text-slate-400">
          <Icon name="lock" size={12} className="shrink-0" />
          <span>
            {isFa
              ? `${friend.name} علائم روزانه‌اش را به اشتراک نگذاشته.`
              : `${friend.name} has not shared daily symptoms.`}
          </span>
        </div>
      )}
    </div>
  )
}

/**
 * CycleSharingCard («اشتراک و همراهی»)
 * 1:1 port of Delband `CycleSharingCard` from `cycle_sharing_card.dart`.
 */
export default function CycleSharingCard({
  companions = [],
  friends = [],
  onScopeChanged,
  onRemoveCompanion,
  onInvite = () => {},
  onNudgeFriend = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [activeTab, setActiveTab] = useState(0)
  const [expandedCompanionId, setExpandedCompanionId] = useState(null)
  const [expandedFriendId, setExpandedFriendId] = useState(null)
  const [showingCycleIds, setShowingCycleIds] = useState({})
  const [localCompanions, setLocalCompanions] = useState(companions)
  const [confirmRemoveId, setConfirmRemoveId] = useState(null)

  const listCompanions = typeof onScopeChanged === 'function' ? companions : localCompanions

  const toggleScope = (compId, scopeId) => {
    if (typeof onScopeChanged === 'function') {
      onScopeChanged(compId, scopeId)
      return
    }
    setLocalCompanions((prev) =>
      prev.map((c) => {
        if (c.id !== compId) return c
        const has = (c.scopes || []).includes(scopeId)
        const nextScopes = has
          ? c.scopes.filter((s) => s !== scopeId)
          : [...(c.scopes || []), scopeId]
        return { ...c, scopes: nextScopes }
      })
    )
  }

  const handleRemove = (comp) => {
    if (confirmRemoveId !== comp.id) {
      setConfirmRemoveId(comp.id)
      return
    }
    setConfirmRemoveId(null)
    if (typeof onRemoveCompanion === 'function') {
      onRemoveCompanion(comp)
    } else {
      setLocalCompanions((prev) => prev.filter((c) => c.id !== comp.id))
    }
    if (expandedCompanionId === comp.id) setExpandedCompanionId(null)
  }

  const toggleFriendCycle = (friendId) => {
    setShowingCycleIds((prev) => ({ ...prev, [friendId]: !prev[friendId] }))
  }

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-black/[0.04] dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={t("Sharing & Companions")}
        icon="shareNetwork"
        tone="pink"
        showOpen={false}
        className="mb-3!"
      />

      {/* 2. Segmented Tab Control */}
      <div className="grid grid-cols-2 p-1 rounded-[14px] bg-[#F7F7F7] dark:bg-slate-800/80 mb-3.5">
        <button
          type="button"
          onClick={() => setActiveTab(0)}
          className={`h-[34px] rounded-[11px] text-[10.5px] font-extrabold transition-all cursor-pointer ${
            activeTab === 0
              ? 'bg-white dark:bg-slate-700 text-[#0A090A] dark:text-white shadow-xs'
              : 'text-[#777677] dark:text-slate-400 hover:text-[#0A090A]'
          }`}
        >
          {isFa
            ? `اشتراک من (${toPersianDigits(listCompanions.length)})`
            : `My Share (${listCompanions.length})`}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab(1)}
          className={`h-[34px] rounded-[11px] text-[10.5px] font-extrabold transition-all cursor-pointer ${
            activeTab === 1
              ? 'bg-white dark:bg-slate-700 text-[#0A090A] dark:text-white shadow-xs'
              : 'text-[#777677] dark:text-slate-400 hover:text-[#0A090A]'
          }`}
        >
          {isFa
            ? `همراه‌های من (${toPersianDigits(friends.length)})`
            : `My Companions (${friends.length})`}
        </button>
      </div>

      {/* 3. Tab 0: My Sharing (Companions) */}
      {activeTab === 0 ? (
        <div>
          <p className="text-[10px] leading-relaxed text-[#777677] dark:text-slate-400 m-0 mb-3">
            {isFa
              ? 'تو تصمیم می‌گیری هر نفر دقیقاً چه چیزی ببیند؛ هر زمان می‌توانی سطح دسترسی را کم یا اشتراک را قطع کنی.'
              : 'You control exactly what each companion can see and can revoke access at any time.'}
          </p>

          <div className="space-y-2 mb-3">
            {listCompanions.length === 0 && (
              <div className="rounded-[16px] bg-[#F7F7F7] dark:bg-slate-800/60 p-4 text-center text-[11px] font-medium text-[#777677] dark:text-slate-400">
                {isFa
                  ? 'هنوز با کسی اشتراک نگذاشته‌ای. هر زمان خواستی یک همراه دعوت کن.'
                  : 'You have not shared your cycle with anyone yet. Invite a companion anytime.'}
              </div>
            )}
            {listCompanions.map((comp) => {
              const isOpen = expandedCompanionId === comp.id
              const compScopes = comp.scopes || []
              const summaryText = comp.pending
                ? (t("Pending invite"))
                : compScopes.length === 0
                ? (t("Nothing shared"))
                : compScopes
                    .map((s) => SHARE_SCOPES.find((item) => item.id === s)?.[isFa ? 'labelFa' : 'labelEn'] || s)
                    .join(' • ')

              return (
                <div
                  key={comp.id}
                  className="rounded-[18px] bg-[#F7F7F7] dark:bg-slate-800/60 overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedCompanionId(isOpen ? null : comp.id)}
                    className="w-full p-3 flex items-center gap-2.5 text-start cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] focus:outline-none"
                  >
                    <CycleAvatar name={comp.name} avatar={comp.avatar} size={38} />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white truncate">
                          {comp.name}
                        </span>
                        <span className="text-[9.5px] text-[#777677] dark:text-slate-400">
                          {comp.relation}
                        </span>
                        {comp.pending && (
                          <span className="px-1.5 py-0.5 rounded-[7px] bg-[#FFB703]/16 text-[#FFB703] text-[8.5px] font-extrabold">
                            {t("Pending")}
                          </span>
                        )}
                      </div>
                      <span className="text-[9.5px] text-[#777677] dark:text-slate-400 truncate block mt-0.5">
                        {summaryText}
                      </span>
                    </div>

                    <div
                      className={`text-[#777677] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    >
                      <Icon name="chevronDown" size={18} />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-3 pb-3 pt-1 border-t border-black/5 dark:border-white/5 space-y-1.5">
                      {SHARE_SCOPES.map((scope) => {
                        const isChecked = compScopes.includes(scope.id)
                        return (
                          <button
                            key={scope.id}
                            type="button"
                            onClick={() => toggleScope(comp.id, scope.id)}
                            className="w-full py-2 px-2.5 rounded-[12px] bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 flex items-center justify-between gap-2 text-start cursor-pointer"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div
                                className="w-7 h-7 rounded-[9px] flex items-center justify-center shrink-0"
                                style={{
                                  backgroundColor: isChecked ? 'rgba(255, 77, 109, 0.12)' : 'rgba(119, 118, 119, 0.08)',
                                  color: isChecked ? '#FF4D6D' : '#777677'
                                }}
                              >
                                <Icon name={scope.icon} size={14} />
                              </div>
                              <div className="min-w-0">
                                <span className="text-[10.5px] font-bold text-[#0A090A] dark:text-white block">
                                  {isFa ? scope.labelFa : scope.labelEn}
                                </span>
                                <span className="text-[8.5px] text-[#777677] dark:text-slate-400 block">
                                  {isFa ? scope.noteFa : scope.noteEn}
                                </span>
                              </div>
                            </div>

                            <div
                              className={`w-9 h-5 rounded-full transition-colors relative flex items-center px-0.5 shrink-0 ${
                                isChecked ? 'bg-[#FF4D6D]' : 'bg-slate-300 dark:bg-slate-600'
                              }`}
                            >
                              <div
                                className={`w-4 h-4 rounded-full bg-white transition-transform shadow-xs ${
                                  isChecked ? 'translate-x-4 rtl:-translate-x-4' : 'translate-x-0'
                                }`}
                              />
                            </div>
                          </button>
                        )
                      })}

                      <div className="pt-1 flex justify-end gap-2">
                        {confirmRemoveId === comp.id && (
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(null)}
                            className="text-[10px] font-bold text-[#777677] dark:text-slate-300 px-2.5 py-1.5 rounded-lg cursor-pointer"
                          >
                            {t("Cancel")}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemove(comp)}
                          className={`text-[10.5px] font-extrabold px-2.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors ${
                            confirmRemoveId === comp.id
                              ? 'bg-[#FF4D6D] text-white'
                              : 'text-[#FF4D6D] hover:bg-rose-50 dark:hover:bg-rose-950/30'
                          }`}
                        >
                          <Icon name={confirmRemoveId === comp.id ? 'check' : 'trash'} size={12} />
                          <span>
                            {confirmRemoveId === comp.id
                              ? (t("Confirm Revoke"))
                              : (t("Revoke Access"))}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <button
            type="button"
            onClick={onInvite}
            className="w-full h-[42px] rounded-[14px] border border-dashed border-[#FF4D6D]/40 bg-[#FF4D6D]/5 hover:bg-[#FF4D6D]/10 text-[#FF4D6D] text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Icon name="plus" size={15} />
            <span>{t("Invite New Companion")}</span>
          </button>
        </div>
      ) : (
        /* Tab 1: Friends sharing with me (Delband `_FriendsView`) */
        <div className="space-y-2.5">
          {friends.length === 0 && (
            <div className="rounded-[16px] bg-[#F7F7F7] dark:bg-slate-800/60 p-4 text-center text-[11px] font-medium text-[#777677] dark:text-slate-400">
              {isFa
                ? 'فعلاً هیچ همراهی چرخه‌اش را با تو به اشتراک نگذاشته است.'
                : 'No companions are sharing their cycle with you yet.'}
            </div>
          )}
          {friends.map((friend) => {
            const cycleLen = friend.cycleLength || 28
            const fPhaseKey = calculateCyclePhase(friend.day, cycleLen)
            const fPhase = CYCLE_PHASES[fPhaseKey] || CYCLE_PHASES.period
            const daysToPeriod = Math.max(0, cycleLen - friend.day + 1)
            const fScopes = friend.scopes || ['phase']
            const canPredict = fScopes.includes('prediction')
            const canSeeSymptoms = fScopes.includes('symptoms')
            const isOpen = expandedFriendId === friend.id
            const showingCycle = !!showingCycleIds[friend.id]

            const suggestion =
              friend.suggestion ||
              (fPhaseKey === 'period'
                ? 'روزهای سختی است؛ یک پیام گرم یا کیسه‌ی آب‌گرم خیلی می‌ارزد.'
                : fPhaseKey === 'follicular'
                ? 'انرژی‌اش بالاست — وقت خوبی برای برنامه‌ریزی کارهای مشترک.'
                : fPhaseKey === 'ovulation'
                ? 'پرانرژی‌ترین روزهایش است.'
                : fPhaseKey === 'luteal'
                ? 'کمی زودتر خسته می‌شود؛ برنامه را سبک بگیر.'
                : 'حساسیت و بی‌خوابی این روزها طبیعی است؛ صبوری بیشتری لازم دارد.')

            return (
              <div
                key={friend.id}
                className="rounded-[18px] bg-[#F7F7F7] dark:bg-slate-800/60 overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setExpandedFriendId(isOpen ? null : friend.id)}
                  className="w-full p-3 flex items-center gap-3 text-start cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] focus:outline-none"
                >
                  <FriendMiniRing
                    day={friend.day}
                    cycleLength={cycleLen}
                    name={friend.name}
                    avatar={friend.avatar}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white truncate">
                        {friend.name}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-full text-[8.5px] font-extrabold"
                        style={{ backgroundColor: `${fPhase.color}1F`, color: fPhase.color }}
                      >
                        {fPhase.name}
                      </span>
                    </div>
                    <span className="text-[9.5px] text-[#777677] dark:text-slate-400 block mt-0.5">
                      {canPredict
                        ? (isFa
                            ? `${friend.relation || 'همراه'} • روز ${toPersianDigits(friend.day)} • ${toPersianDigits(daysToPeriod)} روز تا پریود`
                            : `${friend.relation || 'Companion'} • Day ${friend.day} • ${daysToPeriod}d to period`)
                        : (isFa
                            ? `${friend.relation || 'همراه'} • روز ${toPersianDigits(friend.day)}`
                            : `${friend.relation || 'Companion'} • Day ${friend.day}`)}
                    </span>
                  </div>

                  <div
                    className={`text-[#777677] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  >
                    <Icon name="chevronDown" size={20} />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-3 pb-3 pt-0.5 space-y-2.5">
                    {/* Caring suggestion box */}
                    <div className="p-[11px] rounded-[14px] bg-white dark:bg-slate-900 flex items-start gap-2">
                      <div style={{ color: fPhase.color }} className="shrink-0 mt-0.5">
                        <Icon name="heart" size={15} />
                      </div>
                      <p className="text-[10.5px] leading-[1.8] text-[#0A090A] dark:text-slate-200 m-0">
                        {suggestion}
                      </p>
                    </div>

                    {/* Today's symptoms row (if permitted & non-empty) */}
                    {canSeeSymptoms && Array.isArray(friend.symptoms) && friend.symptoms.length > 0 && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-extrabold text-[#777677] dark:text-slate-400">
                          {t("Today's symptoms:")}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {friend.symptoms.map((sym, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-[3px] rounded-[8px] bg-white dark:bg-slate-900 text-[9.5px] font-bold text-[#0A090A] dark:text-slate-200"
                            >
                              {sym}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Cycle details toggle button */}
                    <button
                      type="button"
                      onClick={() => toggleFriendCycle(friend.id)}
                      className="w-full h-[36px] rounded-[12px] bg-white dark:bg-slate-900 border text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      style={{
                        color: fPhase.color,
                        borderColor: `${fPhase.color}40`
                      }}
                    >
                      <Icon name={showingCycle ? 'chevronUp' : 'activity'} size={15} />
                      <span>
                        {showingCycle
                          ? (t("Close cycle details"))
                          : (isFa ? `جزئیات چرخه‌ی ${friend.name}` : `${friend.name}'s cycle details`)}
                      </span>
                    </button>

                    {/* Expandable _FriendCycleDetail */}
                    {showingCycle && (
                      <FriendCycleDetail
                        friend={friend}
                        phase={fPhase}
                        daysToPeriod={daysToPeriod}
                        isFa={isFa}
                      />
                    )}

                    {/* Quick Nudge Chips */}
                    <div>
                      <span className="text-[10px] font-extrabold text-[#777677] dark:text-slate-400 block mb-2">
                        {t("Send a short message")}
                      </span>
                      <div className="flex gap-[7px] overflow-x-auto pb-1">
                        {SUPPORT_MESSAGES.map((msg, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => onNudgeFriend(friend, msg.text)}
                            className="px-[11px] h-[34px] rounded-[12px] bg-white dark:bg-slate-900 border border-black/[0.04] dark:border-white/10 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-1.5 text-[10px] font-bold text-[#0A090A] dark:text-slate-200 transition-all cursor-pointer active:scale-95 shrink-0"
                          >
                            <Icon name={msg.icon} size={14} style={{ color: fPhase.color }} />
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
      )}
    </div>
  )
}
