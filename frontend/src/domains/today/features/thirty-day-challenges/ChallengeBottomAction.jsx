import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function ChallengeBottomAction({ plan, selectedDay, handleStartWorkout, isPremium = true, purchasePrice = 0, completed = false, onMarkComplete }) {
  const isPurchase = Number(purchasePrice) > 0
  const label = completed ? `روز ${toPersianDigits(selectedDay)} تکمیل شد` : plan.isRestDay && plan.restKind === 'recovery' ? 'اجرای ریکاوری اختیاری' : plan.isRestDay && plan.restKind ? 'ثبت روز استراحت' : isPurchase
    ? 'درخواست پکیج از مربی'
    : isPremium
      ? plan.isRestDay
        ? plan.restKind ? 'ثبت روز استراحت' : 'حرکات کششی ریکاوری'
        : `شروع روز ${toPersianDigits(selectedDay)}`
      : 'ارتقا به پریمیوم برای شروع'

  return (
    <footer
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pt-5"
      style={{
        paddingBottom: 'calc(14px + var(--sab))',
        backgroundImage:
          'linear-gradient(to top, var(--bg) 55%, color-mix(in srgb, var(--bg) 70%, transparent) 78%, transparent)',
      }}
    >
      <div className="pointer-events-auto mx-auto max-w-md">
        {onMarkComplete && (
          <button type="button" onClick={onMarkComplete} className="mb-2 w-full rounded-full bg-[var(--surface)] px-4 py-3 text-[13px] font-bold text-[var(--label)]">
            تمرین این روز را انجام داده‌ام؛ ثبت تکمیل
          </button>
        )}
        <button
          type="button"
          onClick={handleStartWorkout}
          disabled={completed}
          aria-label={label}
          className="flex h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-black text-white dark:bg-white dark:text-black text-[14px] font-black shadow-xl transition-transform active:scale-[0.98] disabled:cursor-default disabled:opacity-60 sm:text-base"
        >
          {isPurchase ? (
            <>
              <Icon name="gift" style={{ fontSize: 15 }} />
              <span className="flex flex-col items-start leading-tight">
                <span>{label}</span>
                <span className="text-[10px] font-bold opacity-80">
                  {toPersianDigits(Number(purchasePrice).toLocaleString('fa-IR'))} تومان
                </span>
              </span>
            </>
          ) : isPremium ? (
            <>
              <Icon name="play" style={{ fontSize: 14 }} />
              <span>{label}</span>
            </>
          ) : (
            <>
              <Icon name="crown" style={{ fontSize: 16 }} />
              <span>{label}</span>
            </>
          )}
        </button>
      </div>
    </footer>
  )
}
