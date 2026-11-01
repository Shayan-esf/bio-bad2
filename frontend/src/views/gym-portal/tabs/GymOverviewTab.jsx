import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'

export default function GymOverviewTab({ gym, onSelectTab }) {
  const isPending = gym.approvalStatus === 'pending_review'
  const isRejected = gym.approvalStatus === 'rejected'
  const isApproved = gym.approvalStatus === 'approved' || !gym.approvalStatus

  const services = gym.services || {}

  const currentAttendance = gym.currentAttendance || 34
  const hallCapacity = gym.hallCapacity || 80
  const occupancyPct = Math.min(100, Math.round((currentAttendance / hallCapacity) * 100))

  return (
    <div className="flex flex-col gap-3.5 font-sans text-start">
      {/* Approval Status Alert Banner */}
      {isPending && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 shadow-xs">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Icon name="clock" size={20} />
          </div>
          <div className="flex-1">
            <div className="text-xs sm:text-sm font-black text-amber-700 dark:text-amber-300">
              پیش‌نویس تغییرات در صف تایید ادمین بیوپاد
            </div>
            <p className="text-[11px] sm:text-xs text-[var(--label-2)] mt-0.5 leading-relaxed">
              تغییرات شما ثبت شده است. پس از تایید توسط تیم بیوپاد، در کاتالوگ و اپلیکیشن ورزشکاران اعمال خواهد شد.
            </p>
            <button
              onClick={() => onSelectTab('profile')}
              className="mt-2 text-xs font-bold text-amber-700 dark:text-amber-300 underline underline-offset-4 cursor-pointer inline-flex items-center gap-1"
            >
              <span>مشاهده و ویرایش فیلدها</span>
              <Icon name="arrowLeft" size={12} />
            </button>
          </div>
        </div>
      )}

      {isRejected && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 shadow-xs">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <Icon name="warning" size={20} />
          </div>
          <div className="flex-1">
            <div className="text-xs sm:text-sm font-black text-rose-700 dark:text-rose-300">
              پیش‌نویس قبلی تایید نشد
            </div>
            <p className="text-[11px] sm:text-xs text-[var(--label-2)] mt-0.5 leading-relaxed">
              علت رد: {gym.rejectionReason || 'اطلاعات ارسالی نیازمند بازنگری و اصلاح است.'}
            </p>
            <button
              onClick={() => onSelectTab('profile')}
              className="mt-2 text-xs font-bold text-rose-700 dark:text-rose-300 underline underline-offset-4 cursor-pointer inline-flex items-center gap-1"
            >
              <span>اصلاح و ارسال دوباره</span>
              <Icon name="arrowLeft" size={12} />
            </button>
          </div>
        </div>
      )}

      {isApproved && (
        <div className="p-3 sm:p-3.5 rounded-2xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-between flex-wrap gap-2 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
              <Icon name="checkCircle" size={16} />
            </div>
            <div>
              <div className="text-xs font-black text-teal-700 dark:text-teal-300">
                پروفایل باشگاه زنده و تایید شده است
              </div>
              <div className="text-[10px] sm:text-[11px] text-[var(--label-3)]">
                سرویس‌های گیت و رختکن هوشمند آنلاین و متصل هستند.
              </div>
            </div>
          </div>
          <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-teal-500/20 text-teal-700 dark:text-teal-300">
            فعال در شبکه بیوپاد
          </span>
        </div>
      )}

      {/* Main KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {/* Trainees Card */}
        <div className="p-3 sm:p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-3)]">
            <span className="text-xs font-bold">ورزشکاران بیوپاد</span>
            <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Icon name="users" size={15} />
            </div>
          </div>
          <div className="mt-2.5">
            <span className="text-xl sm:text-2xl font-black text-[var(--label)]">
              {toPersianDigits(184)}
            </span>
            <span className="text-[11px] text-[var(--label-3)] ms-1">عضو فعال</span>
          </div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-1">
            ↑ ۱۲٪ رشد در این ماه
          </div>
        </div>

        {/* Attendance Card */}
        <div className="p-3 sm:p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-3)]">
            <span className="text-xs font-bold">حاضرین در سالن</span>
            <div className="w-7 h-7 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Icon name="chartLine" size={15} />
            </div>
          </div>
          <div className="mt-2.5">
            <span className="text-xl sm:text-2xl font-black text-teal-600 dark:text-teal-400">
              {toPersianDigits(currentAttendance)}
            </span>
            <span className="text-[11px] text-[var(--label-3)] ms-1">
              از {toPersianDigits(hallCapacity)}
            </span>
          </div>
          <div className="mt-1.5 flex flex-col gap-0.5">
            <div className="w-full bg-[var(--surface-2)] h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  occupancyPct > 85 ? 'bg-rose-500' : occupancyPct > 65 ? 'bg-amber-500' : 'bg-teal-500'
                }`}
                style={{ width: `${occupancyPct}%` }}
              />
            </div>
            <div className="text-[9px] text-[var(--label-3)] text-end">{toPersianDigits(occupancyPct)}٪ پر</div>
          </div>
        </div>

        {/* Coaches Card */}
        <div className="p-3 sm:p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-3)]">
            <span className="text-xs font-bold">مربیان سالن</span>
            <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Icon name="person" size={15} />
            </div>
          </div>
          <div className="mt-2.5">
            <span className="text-xl sm:text-2xl font-black text-[var(--label)]">
              {toPersianDigits(Array.isArray(gym.coaches) ? gym.coaches.length : 3)}
            </span>
            <span className="text-[11px] text-[var(--label-3)] ms-1">مربی</span>
          </div>
          <div className="text-[10px] text-[var(--label-2)] mt-1 font-medium">
            میانگین ۱۹ شاگرد هر مربی
          </div>
        </div>

        {/* Supplement Income Card */}
        <div className="p-3 sm:p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-3)]">
            <span className="text-xs font-bold">پورسانت مکمل</span>
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Icon name="sparkles" size={15} />
            </div>
          </div>
          <div className="mt-2.5">
            <span className="text-lg sm:text-xl font-black text-amber-600 dark:text-amber-400">
              {formatToman(4176000)}
            </span>
          </div>
          <div className="text-[10px] text-amber-600 dark:text-amber-400 font-bold mt-1">
            ۱۲٪ پورسانت ماه جاری
          </div>
        </div>
      </div>

      {/* BioPad Hardware & Services Status */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Icon name="bolt" size={14} />
            </div>
            <h3 className="text-xs sm:text-sm font-black text-[var(--label)]">وضعیت سخت‌افزارهای بیوپاد در مجموعه</h3>
          </div>
          <button
            onClick={() => onSelectTab('services')}
            className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer flex items-center gap-0.5"
          >
            <span>مدیریت</span>
            <Icon name="arrowLeft" size={12} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5">
          <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <Icon name="qr" size={16} />
              </div>
              <div>
                <div className="text-xs font-bold text-[var(--label)]">گیت تردد هوشمند</div>
                <div className="text-[10px] text-[var(--label-3)]">
                  {services.smartGate?.todayScans ? `${toPersianDigits(services.smartGate.todayScans)} تردد امروز` : '۴۲ تردد امروز'}
                </div>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              آنلاین
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Icon name="key" size={16} />
              </div>
              <div>
                <div className="text-xs font-bold text-[var(--label)]">کمدهای هوشمند RFID</div>
                <div className="text-[10px] text-[var(--label-3)]">
                  {toPersianDigits(services.smartLockers?.occupied || 14)} از {toPersianDigits(services.smartLockers?.total || 48)} اشغال
                </div>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400">
              فعال
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Icon name="sparkles" size={16} />
              </div>
              <div>
                <div className="text-xs font-bold text-[var(--label)]">بوفه سلامت و مکمل</div>
                <div className="text-[10px] text-[var(--label-3)]">
                  ۴۶ سفارش موفق این ماه
                </div>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
              در حال فروش
            </span>
          </div>
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-2.5">
        <button
          onClick={() => onSelectTab('profile')}
          className="p-3 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] hover:border-teal-500/40 flex flex-col items-center justify-center gap-1.5 text-center transition-all cursor-pointer shadow-xs active:scale-95"
        >
          <div className="w-10 h-10 rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Icon name="edit" size={19} />
          </div>
          <span className="text-xs font-black text-[var(--label)]">ویرایش پروفایل</span>
          <span className="text-[10px] text-[var(--label-3)]">ساعات و کاتالوگ</span>
        </button>

        <button
          onClick={() => onSelectTab('classes')}
          className="p-3 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] hover:border-emerald-500/40 flex flex-col items-center justify-center gap-1.5 text-center transition-all cursor-pointer shadow-xs active:scale-95"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Icon name="calendar" size={19} />
          </div>
          <span className="text-xs font-black text-[var(--label)]">زمان‌بندی کلاس‌ها</span>
          <span className="text-[10px] text-[var(--label-3)]">برنامه سانس و مربیان</span>
        </button>

        <button
          onClick={() => onSelectTab('coaches')}
          className="p-3 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] hover:border-indigo-500/40 flex flex-col items-center justify-center gap-1.5 text-center transition-all cursor-pointer shadow-xs active:scale-95"
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Icon name="users" size={19} />
          </div>
          <span className="text-xs font-black text-[var(--label)]">شاگردان و مربیان</span>
          <span className="text-[10px] text-[var(--label-3)]">آمار و ظرفیت کوچ‌ها</span>
        </button>

        <button
          onClick={() => onSelectTab('sales')}
          className="p-3 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] hover:border-amber-500/40 flex flex-col items-center justify-center gap-1.5 text-center transition-all cursor-pointer shadow-xs active:scale-95"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Icon name="chartLine" size={19} />
          </div>
          <span className="text-xs font-black text-[var(--label)]">گزارش فروش مکمل</span>
          <span className="text-[10px] text-[var(--label-3)]">پورسانت و سفارشات</span>
        </button>

        <button
          onClick={() => onSelectTab('services')}
          className="p-3 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] hover:border-blue-500/40 flex flex-col items-center justify-center gap-1.5 text-center transition-all cursor-pointer shadow-xs active:scale-95 col-span-2 sm:col-span-1"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Icon name="gear" size={19} />
          </div>
          <span className="text-xs font-black text-[var(--label)]">تنظیمات گیت و کمد</span>
          <span className="text-[10px] text-[var(--label-3)]">سخت‌افزار بیوپاد</span>
        </button>
      </div>
    </div>
  )
}
