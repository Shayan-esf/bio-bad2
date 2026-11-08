import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { formatToman } from '@domains/coaching/lib/format.js'

export function CoachProfileCta({ isFa, price, isCurrent, pendingHere, pendingElsewhere, setShowRequestModal }) {
  return (
    <div className="space-y-2">
      {/* CTA Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-500/15 via-[var(--surface)] to-orange-500/10 shadow-xs p-3.5 sm:p-5">
        <span className="pointer-events-none absolute -top-8 end-4 w-28 h-28 rounded-full bg-amber-500/20 blur-2xl" />
        <div className="relative flex items-center justify-between gap-3 flex-wrap">
          <div className="min-w-0">
            <div className="text-[10px] sm:text-[10.5px] font-bold text-[var(--label-3)]">
              {isFa ? 'شروع مربیگری و برنامه تمرین و تغذیه آنلاین' : 'Monthly online coaching & nutrition plan'}
            </div>
            <div className="text-xl sm:text-2xl font-black text-[var(--label)] mt-1">
              {formatToman(price)}
              <span className="text-[11px] font-bold text-[var(--label-3)] ms-1">{isFa ? 'تومان' : 'Toman'}</span>
            </div>
            <p className="text-[10.5px] text-[var(--label-2)] font-medium m-0 mt-1">
              {isFa
                ? 'برنامه تمرینی اختصاصی در اپلیکیشن، همراهی مربی مجازی هوشمند، اصلاح فرم حرکات و پایش هفتگی'
                : 'A custom plan, form review, AI virtual coach, and weekly check-ins run by this coach'}
            </p>
          </div>
          <span className="flex items-center gap-1.5 text-[10px] font-black text-amber-700 dark:text-amber-300 bg-amber-500/12 px-2.5 py-1 rounded-full">
            <Icon name="shieldCheck" size={12} />
            {isFa ? 'تایید بیوپاد' : 'BioPad verified'}
          </span>
        </div>

        <div className="relative mt-3">
          {isCurrent ? (
            <div className="w-full py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-emerald-500/12 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-black text-[12px] flex items-center justify-center gap-2">
              <Icon name="checkCircle" size={15} />
              <span>{isFa ? 'این مربی، مربی اختصاصی شماست' : 'This coach is your dedicated coach'}</span>
            </div>
          ) : pendingHere ? (
            <div className="w-full py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-amber-500/12 border border-amber-500/30 text-amber-800 dark:text-amber-300 font-black text-[12px] flex items-center justify-center gap-2">
              <Icon name="hourglass" size={15} />
              <span>{isFa ? 'درخواست شما در صف بررسی این مربی است' : 'Your request is under review'}</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={pendingElsewhere}
              onClick={() => setShowRequestModal(true)}
              className="w-full py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-[12px] sm:text-[12.5px] shadow-md shadow-amber-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-amber-500"
            >
              <Icon name="chat" size={15} />
              <span>
                {pendingElsewhere
                  ? (isFa ? 'یک درخواست دیگر در جریان دارید' : 'You already have a pending request')
                  : (isFa ? 'درخواست پکیج یا کلاس از این مربی' : 'Request coaching / class')}
              </span>
            </button>
          )}
        </div>
      </div>

      <p className="text-[9.5px] sm:text-[10px] text-[var(--label-3)] font-medium text-center leading-relaxed px-2">
        {isFa
          ? 'پس از تایید مربی، برنامه اختصاصی در بخش تمرین فعال می‌شود و همراهی مربی مجازی هوشمند بیوپاد آغاز خواهد شد.'
          : 'Once the coach approves, your custom plan is activated in the app with AI companion guidance.'}
      </p>
    </div>
  )
}

