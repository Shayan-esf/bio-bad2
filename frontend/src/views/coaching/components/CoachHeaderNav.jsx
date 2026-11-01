import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { clearGhostCoach } from '@domains/coaching/lib/trainer/trainer.js'

export default function CoachHeaderNav({
  ghostCoach,
  user,
  setShowCoachSwitchModal,
  setShowChallengeModal,
  setShowProfileModal,
  activeMainTab,
  setActiveMainTab,
  pendingRequestsCount,
  nav,
  toast,
}) {
  return (
    <>
      {/* Ghost Impersonation Banner (Visible when admin is viewing as a coach) */}
      {ghostCoach && (
        <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-r from-purple-900/95 via-indigo-950/95 to-slate-900/95 text-white border border-purple-500/40 shadow-xl flex items-center justify-between gap-3 flex-wrap animate-[fadeIn_0.15s_ease-out]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-purple-500/25 text-purple-300 flex items-center justify-center text-lg font-black shrink-0 border border-purple-400/30">
              👁
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-500/30 text-purple-200 border border-purple-400/40">
                  حالت گوست فعال (Ghost Mode)
                </span>
                <span className="text-sm font-black truncate">
                  در حال مشاهده پنل: استاد {ghostCoach.name}
                </span>
              </div>
              <p className="text-[11px] text-purple-200/80 m-0 mt-0.5 truncate">
                تخصص: {ghostCoach.specialty || 'بدنسازی و فیتنس'} · شناسه: {ghostCoach.id} · دسترسی مربیگری
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => setShowCoachSwitchModal(true)}
              className="px-3 py-1.5 rounded-xl bg-purple-500/30 hover:bg-purple-500/50 active:scale-95 text-purple-100 font-bold text-xs border border-purple-400/30 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Icon name="arrowLeftRight" size={13} />
              <span>تغییر مربی</span>
            </button>

            <button
              type="button"
              onClick={() => {
                clearGhostCoach()
                toast('از حالت گوست خارج شدید.')
                nav('/admin?tab=coaches')
              }}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-xs border border-white/20 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Icon name="xmark" size={12} />
              <span>خروج و بازگشت به ادمین</span>
            </button>
          </div>
        </div>
      )}

      {/* Admin Quick Ghost Mode Trigger */}
      {user?.admin && !ghostCoach && (
        <div className="p-2.5 px-3.5 rounded-2xl bg-purple-500/[0.08] dark:bg-purple-950/20 border border-purple-500/20 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300 font-bold min-w-0 truncate">
            <span>👁</span>
            <span className="truncate">پنل مربیان در نمای عمومی ادمین · مشاهده پنل مربیان در حالت گوست:</span>
          </div>
          <button
            type="button"
            onClick={() => setShowCoachSwitchModal(true)}
            className="px-2.5 py-1 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] shrink-0 border-0 cursor-pointer"
          >
            انتخاب مربی گوست
          </button>
        </div>
      )}

      {/* Top Header Card */}
      <div className="p-3.5 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[var(--surface)] to-transparent border border-amber-500/20 shadow-xs flex items-center justify-between flex-wrap gap-3 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md flex items-center justify-center font-black shrink-0">
            <Icon name="dumbbell" size={20} className="sm:scale-120" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <h1 className="text-sm sm:text-xl font-black text-[var(--label)] m-0 truncate">
                {ghostCoach ? `پنل مربیگری: ${ghostCoach.name}` : 'پنل مدیریت مربی و باشگاه ورزشی'}
              </h1>
              {ghostCoach && (
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-600 dark:text-purple-300 border border-purple-500/30">
                  گوست
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-[var(--label-3)] m-0 mt-0.5 sm:mt-1 truncate">
              {ghostCoach
                ? `مشاهده به عنوان ${ghostCoach.name} · ${ghostCoach.specialty || 'مربی رسمی بیوپاد'}`
                : 'مدیریت هوشمند شاگردان VIP، سانس‌های کلاسی و تدوین برنامه‌های ورزشی و تغذیه'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowChallengeModal(true)}
            className="p-1.5 sm:p-2 px-3 rounded-xl bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25 border border-indigo-500/30 cursor-pointer transition-colors flex items-center gap-1.5 text-xs font-bold"
            title="تعریف چالش جدید برای شاگردان"
          >
            <span>🏆</span>
            <span className="hidden sm:inline">تعریف چالش شاگردان</span>
          </button>

          <button
            type="button"
            onClick={() => setShowProfileModal(true)}
            className="p-1.5 sm:p-2 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-[var(--sep)] cursor-pointer transition-colors flex items-center gap-1.5 text-xs font-bold"
            title="تنظیمات پروفایل و پکیج‌های مربی"
          >
            <Icon name="gear" size={15} />
            <span className="hidden sm:inline">تنظیمات مربیگری</span>
          </button>

          <button
            type="button"
            onClick={() => nav(-1)}
            className="p-1.5 sm:p-2 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-[var(--sep)] cursor-pointer transition-colors"
            title="بازگشت"
          >
            <Icon name="arrowLeft" size={16} />
          </button>
        </div>
      </div>

      {/* Main Mode Navigation Tabs */}
      <div className="p-1 sm:p-2 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setActiveMainTab('dashboard')}
            className={`py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
              activeMainTab === 'dashboard'
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md font-black'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 font-bold border border-transparent'
            }`}
          >
            <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${activeMainTab === 'dashboard' ? 'bg-white/20 text-white' : 'text-amber-500 bg-amber-500/10'}`}>
              <Icon name="dumbbell" size={13} />
            </div>
            <span className="text-xs sm:text-sm whitespace-nowrap">
              داشبورد و کلاس‌ها
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('requests')}
            className={`py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
              activeMainTab === 'requests'
                ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md font-black'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 font-bold border border-transparent'
            }`}
          >
            <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${activeMainTab === 'requests' ? 'bg-white/20 text-white' : 'text-emerald-500 bg-emerald-500/10'}`}>
              <Icon name="bell" size={13} />
            </div>
            <span className="text-xs sm:text-sm whitespace-nowrap">
              درخواست‌ها
            </span>
            {pendingRequestsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-black animate-pulse">
                {toPersianDigits(pendingRequestsCount)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('trainee_dossier')}
            className={`py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
              activeMainTab === 'trainee_dossier'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md font-black'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 font-bold border border-transparent'
            }`}
          >
            <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${activeMainTab === 'trainee_dossier' ? 'bg-white/20 text-white' : 'text-purple-500 bg-purple-500/10'}`}>
              <Icon name="fileText" size={13} />
            </div>
            <span className="text-xs sm:text-sm whitespace-nowrap">
              پرونده شاگرد
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('program_bank')}
            className={`py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
              activeMainTab === 'program_bank'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md font-black'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 font-bold border border-transparent'
            }`}
          >
            <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${activeMainTab === 'program_bank' ? 'bg-white/20 text-white' : 'text-indigo-500 bg-indigo-500/10'}`}>
              <Icon name="bookmark" size={13} />
            </div>
            <span className="text-xs sm:text-sm whitespace-nowrap">
              بانک برنامه‌ها
            </span>
          </button>
        </div>
      </div>
    </>
  )
}
