import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CoachProfileSettingsHeader({
  activeTab,
  setActiveTab,
  onClose,
  pendingRequest,
  packages = [],
  honors = [],
  caseStudies = [],
  careerTimeline = [],
}) {
  const tabs = [
    { id: 'packages', label: 'پکیج‌ها', icon: 'tag', count: packages.length },
    { id: 'honors', label: 'افتخارات', icon: 'trophy', count: honors.length },
    { id: 'case-studies', label: 'کیس‌استادی‌ها', icon: 'sparkles', count: caseStudies.length },
    { id: 'career', label: 'سوابق باشگاه‌ها', icon: 'briefcase', count: careerTimeline.length },
    { id: 'profile', label: 'مشخصات و گالری', icon: 'personCircle' },
    { id: 'socials', label: 'شبکه‌های ارتباطی', icon: 'link' },
    { id: 'history', label: 'تاریخچه', icon: 'clock' },
  ]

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
    className="w-9 h-9 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)] flex items-center justify-center transition-all cursor-pointer border border-[var(--sep)] shrink-0"
    title="بستن"
  >
    <Icon name="xmark" size={16} />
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

{/* Tab Switcher - Single Tier */}
<div className="flex items-center gap-1.5 p-1.5 bg-[var(--surface-2)] rounded-2xl border border-[var(--sep)] overflow-x-auto no-scrollbar w-full">
  {tabs.map((tab) => {
    const isActive = activeTab === tab.id
    return (
      <button
        key={tab.id}
        type="button"
        onClick={() => setActiveTab(tab.id)}
        className={`flex-1 min-w-max py-2.5 px-3.5 sm:px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 select-none ${
          isActive
            ? 'bg-amber-500 text-stone-950 font-black shadow-xs'
            : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)]/70'
        }`}
      >
        <Icon name={tab.icon} size={14} />
        <span>{tab.label}</span>
        {typeof tab.count === 'number' && (
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded-full font-black leading-none ${
              isActive
                ? 'bg-stone-950/20 text-stone-950'
                : 'bg-[var(--surface-3)] text-[var(--label-2)]'
            }`}
          >
            {toPersianDigits(tab.count)}
          </span>
        )}
      </button>
    )
  })}
</div>
    </>
  )
}
