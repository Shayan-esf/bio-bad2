import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function CoachStatusBanners({
  activeCoach,
  ghostCoach,
  user,
  onOpenProfile,
  onOpenCoachSwitch,
  onExitGhost,
}) {
  const needsProfile =
    !ghostCoach &&
    (activeCoach?.status === 'pending' ||
      activeCoach?.showInDedicatedSheet === false ||
      activeCoach?.isNewDraft)

  const profileLabel =
    activeCoach?.status === 'pending'
      ? 'پروفایل مربی در انتظار تایید ادمین است'
      : 'پروفایل مربی نیازمند تکمیل و انتشار است'

  return (
    <div className="flex flex-col gap-2">
      {needsProfile && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <Icon
              name="hourglass"
              size={16}
              className="shrink-0 text-amber-600 dark:text-amber-400"
            />
            <div className="min-w-0">
              <div className="truncate text-[11.5px] font-extrabold text-[var(--label)]">
                {profileLabel}
              </div>
              <div className="truncate text-[10.5px] text-[var(--label-2)]">
                برای دیده‌شدن در فهرست مربیان، بیوگرافی و پکیج‌ها را کامل کنید.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenProfile}
            className="shrink-0 cursor-pointer rounded-xl bg-amber-500 px-3 py-1.5 text-[11px] font-black text-white transition-colors hover:bg-amber-600"
          >
            تکمیل پروفایل
          </button>
        </div>
      )}

      {ghostCoach && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-purple-500/25 bg-purple-500/[0.06] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <Icon name="person" size={16} className="shrink-0 text-purple-600 dark:text-purple-300" />
            <div className="min-w-0">
              <div className="truncate text-[11.5px] font-extrabold text-[var(--label)]">
                حالت گوست فعال · مشاهده پنل {ghostCoach.name}
              </div>
              <div className="truncate text-[10.5px] text-[var(--label-2)]">
                {ghostCoach.specialty || 'مربی رسمی بیوپاد'} · دسترسی مربیگری
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenCoachSwitch}
              className="cursor-pointer rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-1.5 text-[11px] font-bold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
            >
              تغییر مربی
            </button>
            <button
              type="button"
              onClick={onExitGhost}
              className="cursor-pointer rounded-xl bg-[var(--label)] px-3 py-1.5 text-[11px] font-black text-[var(--surface)] transition-opacity hover:opacity-90"
            >
              خروج و بازگشت به ادمین
            </button>
          </div>
        </div>
      )}

      {user?.admin && !ghostCoach && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5 text-[11px] font-bold text-[var(--label-2)]">
            <Icon name="fingerprint" size={15} className="shrink-0" />
            <span className="truncate">نمای عمومی ادمین · مشاهده پنل مربیان در حالت گوست</span>
          </div>
          <button
            type="button"
            onClick={onOpenCoachSwitch}
            className="shrink-0 cursor-pointer rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-1.5 text-[11px] font-bold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)]"
          >
            انتخاب مربی گوست
          </button>
        </div>
      )}
    </div>
  )
}
