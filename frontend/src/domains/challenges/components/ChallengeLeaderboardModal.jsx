import React from 'react'
import { motion } from 'framer-motion'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { getCategoryMeta } from '../../../lib/challenges/challenges-model.js'

export default function ChallengeLeaderboardModal({ challenge, onClose }) {
  if (!challenge) return null
  const meta = getCategoryMeta(challenge.category)

  // Sort participants by progress percentage descending
  const participants = [...(challenge.participants || [])].sort(
    (a, b) => (b.progressPct || 0) - (a.progressPct || 0)
  )

  const getRankBadge = idx => {
    if (idx === 0) return { icon: '🥇', bg: 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40' }
    if (idx === 1) return { icon: '🥈', bg: 'bg-slate-400/20 text-slate-700 dark:text-slate-300 border-slate-400/40' }
    if (idx === 2) return { icon: '🥉', bg: 'bg-amber-700/20 text-amber-800 dark:text-amber-400 border-amber-700/40' }
    return { icon: toPersianDigits(idx + 1), bg: 'bg-black/5 dark:bg-white/5 text-[var(--label-2)] border-transparent' }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-md overflow-hidden rounded-[26px] bg-[var(--surface)] border border-[var(--border)] shadow-2xl flex flex-col max-h-[85vh]"
        dir="rtl"
      >
        <div className={`p-4 bg-gradient-to-br ${meta.gradient} border-b ${meta.border} flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <span className="text-xl">🏆</span>
            <div>
              <h3 className="text-sm font-black text-[var(--label)]">
                جدول برترین‌های چالش
              </h3>
              <p className="text-[11px] text-[var(--label-2)] truncate max-w-[240px]">
                {challenge.title}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center text-[var(--label)] hover:opacity-80"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-2 flex-1">
          {participants.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--label-2)]">
              هنوز شرکت‌کننده‌ای در این چالش لاگ ثبت نکرده است. اولین نفر باشید!
            </div>
          ) : (
            participants.map((p, idx) => {
              const badge = getRankBadge(idx)
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[var(--surface-sunken)]/60 border border-[var(--border)] text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs border ${badge.bg}`}
                    >
                      {badge.icon}
                    </div>
                    <div>
                      <div className="font-extrabold text-[var(--label)]">
                        {p.userName || 'ورزشکار بیوپاد'}
                      </div>
                      <div className="text-[10px] text-[var(--label-2)] mt-0.5">
                        مقدار ثبت‌شده: {toPersianDigits(p.currentVal || 0)} {challenge.targetUnit}
                      </div>
                    </div>
                  </div>

                  <div className="text-start">
                    <span className="font-black text-xs text-[var(--accent)]">
                      {toPersianDigits(p.progressPct || 0)}٪
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>

        <div className="p-3 border-t border-[var(--border)] text-center">
          <button
            onClick={onClose}
            className="w-full py-2 rounded-xl bg-[var(--surface-sunken)] text-xs font-bold text-[var(--label)]"
          >
            بستن
          </button>
        </div>
      </motion.div>
    </div>
  )
}
