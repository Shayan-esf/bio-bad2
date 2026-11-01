import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CoachProfileSettingsHeader({
  activeTab,
  setActiveTab,
  onClose,
  pendingRequest,
  packages,
  honors,
  caseStudies,
}) {
  return (
    <>
{/* Header */}
<div className="flex items-center justify-between pb-3 border-b border-[var(--sep)]">
  <div>
    <h3 className="text-base font-black text-[var(--label)] m-0 flex items-center gap-2">
      <Icon name="pencil" size={16} />
      <span>تنظیمات پروفایل و تعرفه‌های مربی</span>
    </h3>
    <div className="text-xs text-[var(--label-3)] mt-0.5">
      مدیریت حساب، شخصی‌سازی پکیج‌ها و محصولات، و تاریخچه اشتراک‌ها
    </div>
  </div>
  <button
    type="button"
    onClick={onClose}
    className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:bg-[var(--surface-3)] cursor-pointer"
  >
    ✕
  </button>
</div>

{/* Pending Approval Banner */}
{pendingRequest && pendingRequest.status === 'pending' && (
  <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-start space-y-1">
    <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-black text-xs">
      <Icon name="hourglass" size={15} />
      <span>یک درخواست ویرایش پروفایل در صف بررسی ادمین دارید</span>
    </div>
    <p className="text-[11px] text-[var(--label-2)] leading-relaxed m-0">
      آخرین ویرایش شما در تاریخ {new Date(pendingRequest.submittedAt).toLocaleDateString('fa-IR')} ثبت شده است. پس از بررسی و تایید نهایی ادمین در پنل مدیریت، روی پروفایل عمومی اعمال خواهد شد.
    </p>
  </div>
)}

{/* Tab Switcher */}
<div className="flex items-center gap-1.5 p-1 bg-[var(--surface-2)] rounded-2xl border border-[var(--sep)] overflow-x-auto no-scrollbar">
  <button
    type="button"
    onClick={() => setActiveTab('packages')}
    className={`flex-1 min-w-[90px] py-2 px-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
      activeTab === 'packages'
        ? 'bg-amber-500 text-stone-950 shadow-xs'
        : 'text-[var(--label-2)] hover:text-[var(--label)]'
    }`}
  >
    <Icon name="tag" size={14} />
    <span>پکیج‌ها ({toPersianDigits(packages.length)})</span>
  </button>

  <button
    type="button"
    onClick={() => setActiveTab('honors')}
    className={`flex-1 min-w-[90px] py-2 px-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
      activeTab === 'honors'
        ? 'bg-amber-500 text-stone-950 shadow-xs'
        : 'text-[var(--label-2)] hover:text-[var(--label)]'
    }`}
  >
    <Icon name="trophy" size={14} />
    <span>افتخارات ({toPersianDigits(honors.length)})</span>
  </button>

  <button
    type="button"
    onClick={() => setActiveTab('case-studies')}
    className={`flex-1 min-w-[90px] py-2 px-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
      activeTab === 'case-studies'
        ? 'bg-amber-500 text-stone-950 shadow-xs'
        : 'text-[var(--label-2)] hover:text-[var(--label)]'
    }`}
  >
    <Icon name="sparkles" size={14} />
    <span>کیس‌استادی‌ها ({toPersianDigits(caseStudies.length)})</span>
  </button>

  <button
    type="button"
    onClick={() => setActiveTab('profile')}
    className={`flex-1 min-w-[90px] py-2 px-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
      activeTab === 'profile'
        ? 'bg-amber-500 text-stone-950 shadow-xs'
        : 'text-[var(--label-2)] hover:text-[var(--label)]'
    }`}
  >
    <Icon name="personCircle" size={14} />
    <span>پروفایل و گالری</span>
  </button>

  <button
    type="button"
    onClick={() => setActiveTab('socials')}
    className={`flex-1 min-w-[90px] py-2 px-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
      activeTab === 'socials'
        ? 'bg-amber-500 text-stone-950 shadow-xs'
        : 'text-[var(--label-2)] hover:text-[var(--label)]'
    }`}
  >
    <Icon name="link" size={14} />
    <span>شبکه‌های ارتباطی</span>
  </button>

  <button
    type="button"
    onClick={() => setActiveTab('history')}
    className={`flex-1 min-w-[90px] py-2 px-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
      activeTab === 'history'
        ? 'bg-amber-500 text-stone-950 shadow-xs'
        : 'text-[var(--label-2)] hover:text-[var(--label)]'
    }`}
  >
    <Icon name="clock" size={14} />
    <span>تاریخچه</span>
  </button>
</div>
    </>
  )
}
