import React from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'

/** Switch between a curated demo profile and a clean first-run profile. */
export default function PresenterModeCard({ lang = 'fa' }) {
  const isFa = lang === 'fa'
  const nav = useNavigate()
  const presenterMode = useStore(s => s.presenterMode)
  const presenterModeKind = useStore(s => s.presenterModeKind)
  const enterPresenterMode = useStore(s => s.enterPresenterMode)
  const exitPresenterMode = useStore(s => s.exitPresenterMode)
  const toast = useUI(s => s.toast)

  const handleEnter = (kind = 'sample') => {
    enterPresenterMode(kind)
    toast(isFa
      ? (kind === 'empty' ? 'حالت کاربر اولیه بدون داده فعال شد؛ اطلاعات واقعی محفوظ است.' : 'حالت پرزنت فعال شد؛ اطلاعات واقعی محفوظ است.')
      : (kind === 'empty' ? 'Empty first-run mode active; your real data is preserved.' : 'Lite Presenter Mode active; your real data is preserved.'))
    nav('/home')
  }

  const handleExit = () => {
    exitPresenterMode()
    toast(isFa ? 'به فضای شخصی و ادمین برگشتید.' : 'Returned to your personal & admin workspace')
  }

  if (presenterMode) {
    const empty = presenterModeKind === 'empty'
    return (
      <div className="mb-4 rounded-3xl border border-emerald-500/25 bg-emerald-500/[0.07] p-4 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              <Icon name={empty ? 'user' : 'play'} style={{ fontSize: 18 }} />
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-black text-[var(--label)]">
                {isFa ? (empty ? 'حالت کاربر اولیه بدون دیتا فعال است' : 'حالت پرزنت (نسخه لایت) فعال است') : (empty ? 'Empty First-Run User Mode is Active' : 'Lite Presenter Mode is Active')}
              </div>
              <div className="text-[11px] font-medium text-[var(--label-2)] mt-0.5">
                {isFa ? (empty ? 'حساب تازه با داده‌های خالی؛ اطلاعات واقعی شما حفظ شده است.' : 'نمایش داده‌های نمونهٔ منتخب در محیطی خلوت.') : (empty ? 'Fresh account with empty data. Your real account is preserved.' : 'Showing curated sample data with essential modules only.')}
              </div>
            </div>
          </div>
          <button type="button" onClick={handleExit} className="shrink-0 px-3.5 py-2 rounded-xl bg-[var(--primary-action)] text-[var(--on-primary)] text-[11.5px] font-extrabold active:scale-95 transition-transform cursor-pointer">
            {isFa ? 'خروج' : 'Exit'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mb-4 rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-4 shadow-xs">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-500/12 text-sky-600 dark:text-sky-400">
          <Icon name="sparkles" style={{ fontSize: 20 }} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="m-0 text-[14px] font-black text-[var(--label)]">{isFa ? 'حالت پرزنت و نمایش به دیگران' : 'Presenter & Demo Mode'}</h3>
            <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-700 dark:text-amber-300">{isFa ? 'حالت فعلی: شخصی و ادمین' : 'Current: Personal & Admin'}</span>
          </div>
          <p className="mt-1 mb-0 text-[11.5px] leading-relaxed text-[var(--label-2)]">
            {isFa ? 'نسخه‌ای خلوت برای معرفی برنامه؛ اطلاعات واقعی حساب شما در این حالت تغییر نمی‌کند.' : 'Choose a clean walkthrough with curated sample data or a fresh account with no user data. Your real account stays untouched.'}
          </p>
        </div>
      </div>
      <div className="mt-3.5 flex flex-col sm:flex-row items-center gap-2">
        <button type="button" onClick={() => handleEnter('sample')} className="w-full sm:flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-[var(--primary-action)] text-[var(--on-primary)] font-extrabold text-[12px] active:scale-[0.98] transition-transform cursor-pointer">
          <Icon name="play" style={{ fontSize: 14 }} />
          <span>{isFa ? 'نسخه لایت با داده نمونه' : 'Lite Mode with Sample Data'}</span>
        </button>
        <button type="button" onClick={() => handleEnter('empty')} className="w-full sm:flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--label)] font-bold text-[11.5px] active:scale-[0.98] transition-transform cursor-pointer">
          <Icon name="user" style={{ fontSize: 14 }} />
          <span>{isFa ? 'کاربر اولیه بدون دیتا' : 'Empty First-Run User'}</span>
        </button>
      </div>
    </div>
  )
}
