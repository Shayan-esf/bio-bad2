import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  SHARE_SCOPES,
  MOCK_COMPANIONS,
  MOCK_FRIENDS,
  CYCLE_PHASES
} from '../../lib/womens/womens-model.js'

/**
 * CycleSharingCard
 * Privacy-scoped cycle sharing with companions & friends support nudges.
 */
export default function CycleSharingCard({
  onInvite = () => {},
  onNudgeFriend = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [activeTab, setActiveTab] = useState('mine') // 'mine' | 'friends'
  const [companions, setCompanions] = useState(MOCK_COMPANIONS)

  const toggleScope = (companionId, scopeId) => {
    setCompanions((prev) =>
      prev.map((c) => {
        if (c.id !== companionId) return c
        const has = c.scopes.includes(scopeId)
        return {
          ...c,
          scopes: has ? c.scopes.filter((s) => s !== scopeId) : [...c.scopes, scopeId]
        }
      })
    )
  }

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* Header with Tab switcher */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
          {isFa ? 'همراهی و اشتراک چرخه' : 'Cycle Sharing'}
        </h4>

        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('mine')}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
              activeTab === 'mine'
                ? 'bg-white dark:bg-slate-700 text-[#0A090A] dark:text-white shadow-2xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {isFa ? 'اشتراک من' : 'My Sharing'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('friends')}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
              activeTab === 'friends'
                ? 'bg-white dark:bg-slate-700 text-[#0A090A] dark:text-white shadow-2xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {isFa ? 'دوستان من' : 'Friends'}
          </button>
        </div>
      </div>

      {activeTab === 'mine' ? (
        <div className="space-y-3">
          {companions.map((comp) => (
            <div
              key={comp.id}
              className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-white/5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white block">
                    {comp.name}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    {comp.relation}
                  </span>
                </div>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md">
                  {isFa ? 'متصل' : 'Connected'}
                </span>
              </div>

              {/* Scope Toggles */}
              <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-slate-200/50 dark:border-white/5">
                {SHARE_SCOPES.map((sc) => {
                  const isChecked = comp.scopes.includes(sc.id)
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => toggleScope(comp.id, sc.id)}
                      className={`p-1.5 rounded-lg text-[10px] border flex items-center justify-between transition-all cursor-pointer ${
                        isChecked
                          ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-600 font-bold'
                          : 'bg-transparent text-slate-400 border-transparent opacity-60'
                      }`}
                    >
                      <span>{sc.label}</span>
                      <span>{isChecked ? '✓' : '—'}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={onInvite}
            className="w-full py-2.5 rounded-xl border border-dashed border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-300 text-[11px] font-bold flex items-center justify-center gap-1.5 hover:bg-rose-50/50 dark:hover:bg-rose-950/20 active:scale-95 transition-all cursor-pointer"
          >
            <Icon name="plus" size={13} />
            <span>{isFa ? 'دعوت همراه تازه (پارتنر یا پزشک)' : 'Invite Companion'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {MOCK_FRIENDS.map((fr) => {
            const phase = CYCLE_PHASES[fr.phase] || CYCLE_PHASES.follicular
            return (
              <div
                key={fr.id}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-white/5 flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white">
                      {fr.name}
                    </span>
                    <span
                      className="text-[9.5px] font-bold px-2 py-0.5 rounded-md"
                      style={{ backgroundColor: phase.bg, color: phase.color }}
                    >
                      {isFa ? phase.titleFa : phase.titleEn}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 block">
                    {isFa ? `روز ${toPersianDigits(fr.day)} چرخه` : `Day ${fr.day}`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onNudgeFriend(fr.name, 'مراقب خودت باش')}
                  className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10.5px] font-bold border border-slate-200/60 dark:border-white/10 active:scale-95 transition-all shadow-2xs"
                >
                  {isFa ? 'ارسال انرژی ✨' : 'Nudge'}
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
