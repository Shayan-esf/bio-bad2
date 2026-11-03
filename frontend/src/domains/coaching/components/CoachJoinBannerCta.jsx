import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function CoachJoinBannerCta({ onOpenApply, isFa = true }) {
  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-amber-600/5 border border-amber-500/30 p-4 sm:p-5 shadow-sm text-start font-sans">
      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center text-xl font-black shrink-0 shadow-md">
            🥋
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/35">
                {isFa ? 'همکاری با مربیان' : 'Coach recruitment'}
              </span>
              <h4 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
                {isFa ? 'آیا شما هم مربی یا متخصص ورزشی هستید؟' : 'Are you a certified fitness coach?'}
              </h4>
            </div>
            <p className="text-[11px] text-[var(--label-2)] m-0 mt-1 max-w-xl">
              {isFa
                ? 'به کادر مربیان رسمی بیوپاد بپیوندید؛ شاگردان هدفمند جذب کنید و از پنل هوشمند پرونده‌سازی، طراحی تمرین و پایش بیومتریک ما بهره‌مند شوید.'
                : 'Join the official BioPod coach network to connect with VIP trainees and manage workout plans.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenApply}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 active:scale-95 text-white font-black text-xs border-0 cursor-pointer shadow-md transition-all flex items-center justify-center gap-1.5 shrink-0"
        >
          <Icon name="pencil" size={13} />
          <span>{isFa ? 'درخواست مربی شدن' : 'Apply as Coach'}</span>
        </button>
      </div>
    </div>
  )
}
