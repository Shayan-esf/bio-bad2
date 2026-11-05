import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { setGhostCoach, clearGhostCoach } from '@domains/coaching/lib/trainer/trainer.js'

export default function GhostCoachSwitchModal({
  isOpen,
  onClose,
  ghostCoach,
  setGhostCoachState,
  availableCoaches,
  toast,
}) {
  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none"
      dir="rtl"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-[var(--surface,#1c1c1e)] border border-[var(--sep)] text-[var(--label)] shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-[scaleUp_0.15s_ease-out]"
      >
        <div className="p-4 border-b border-[var(--sep)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon name="person" size={17} className="text-[var(--label-2)]" />
            <h3 className="text-base font-extrabold m-0">انتخاب مربی در حالت گوست</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] flex items-center justify-center border-0 cursor-pointer"
          >
            <Icon name="xmark" size={13} />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-2.5 flex-1 overscroll-contain">
          {availableCoaches.map(c => {
            const isCurrent = ghostCoach?.id === c.id
            return (
              <div
                key={c.id}
                onClick={() => {
                  setGhostCoach(c)
                  setGhostCoachState(c)
                  onClose()
                  toast(`به پنل مربیگری «${c.name}» سوئیچ شد.`)
                }}
                className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isCurrent
                    ? 'bg-purple-500/15 border-purple-500/40 text-[var(--label)]'
                    : 'bg-[var(--surface-2)] border-[var(--sep)] hover:border-purple-500/30'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold flex items-center justify-center shrink-0 border border-purple-500/20">
                    <Icon name="dumbbell" size={18} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs sm:text-sm font-extrabold truncate">{c.name}</span>
                      {isCurrent && (
                        <span className="text-[9.5px] font-bold px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-600 dark:text-purple-300">
                          فعال
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[var(--label-2)] truncate mt-0.5">
                      {c.specialty || 'مربی رسمی'} · {toPersianDigits(c.activeTrainees || 0)} شاگرد
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border-0 cursor-pointer transition-transform active:scale-95 shrink-0 ${
                    isCurrent
                      ? 'bg-purple-600 text-white'
                      : 'bg-[var(--surface-3)] text-[var(--label)] hover:bg-purple-600 hover:text-white'
                  }`}
                >
                  {isCurrent ? 'درحال مشاهده' : 'مشاهده پنل'}
                </button>
              </div>
            )
          })}
        </div>

        {ghostCoach && (
          <div className="p-3 border-t border-[var(--sep)] bg-[var(--surface-2)]">
            <button
              type="button"
              onClick={() => {
                clearGhostCoach()
                setGhostCoachState(null)
                onClose()
                toast('از حالت گوست خارج شدید.')
              }}
              className="w-full py-2 rounded-xl border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 font-bold text-xs cursor-pointer hover:bg-red-500/20 transition-colors"
            >
              خروج از حالت گوست مربیگری
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
