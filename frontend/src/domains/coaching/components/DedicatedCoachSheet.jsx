import { t } from '@shared/lib/i18n/i18n.js'
import React from 'react'
import CoachWhistle3dSvg from '@shared/ui/CoachWhistle3dSvg.jsx'
import CoachBrowsePanel from './CoachBrowsePanel.jsx'

export default function DedicatedCoachSheet({ S, update, toast, close, isFa = true, user = null }) {
  return (
    <div
      className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-[var(--bg,var(--surface-2))] animate-in fade-in duration-200"
      dir="rtl"
    >
      <div className="relative w-full max-w-3xl mx-auto min-h-full bg-[var(--surface)] shadow-2xl">
        <div className="p-4 sm:p-5 text-start select-none flex flex-col min-h-full">
          <div className="flex items-center justify-between pb-3.5 border-b border-black/5 dark:border-white/10 mb-3.5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/25 shadow-xs">
                <CoachWhistle3dSvg size={32} idPrefix="coachSheet" />
              </div>
              <div>
                <h2 className="text-[16px] font-black text-[var(--label)] leading-tight flex items-center gap-2">
                  <span>{t("BioPad Dedicated Coaches")}</span>
                </h2>
                <div className="text-[11px] text-[var(--label-3)] mt-0.5">
                  {isFa
                    ? 'انتخاب مربی حرفه‌ای، طراحی برنامه اختصاصی، رژیم علمی و نظارت مستمر'
                    : 'Certified coaches for tailored workouts, nutrition & biometric tracking'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={close}
              className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
            >
              ✕
            </button>
          </div>

          <CoachBrowsePanel S={S} update={update} toast={toast} close={close} isFa={isFa} user={user} />
        </div>
      </div>
    </div>
  )
}
