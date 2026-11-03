import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function ChallengeBottomAction({ plan, selectedDay, handleStartWorkout, isPremium = true }) {
  return (
    <footer className="fixed bottom-0 inset-x-0 z-30 p-4 bg-gradient-to-t from-[#F4F4F6] via-[#F4F4F6]/90 to-transparent dark:from-black dark:via-black/90 pointer-events-none">
      <div className="max-w-md mx-auto pointer-events-auto">
        <button
          type="button"
          onClick={handleStartWorkout}
          className={`w-full h-13 rounded-full active:scale-[0.98] text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer ${
            isPremium
              ? 'bg-black hover:bg-zinc-900'
              : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-purple-500/25'
          }`}
        >
          {isPremium ? (
            <>
              <span>{plan.isRestDay ? 'مشاهده حرکات کششی ریکاوری' : `شروع روز ${toPersianDigits(selectedDay)}`}</span>
              <span className="text-xs">▶</span>
            </>
          ) : (
            <>
              <Icon name="sparkles" style={{ fontSize: 16 }} />
              <span>ارتقا به پریمیوم برای شروع چالش</span>
            </>
          )}
        </button>
      </div>
    </footer>
  )
}