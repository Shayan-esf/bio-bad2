import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

function Shortcut({ icon, label, caption, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5 text-start transition-colors hover:border-[var(--label-3)]"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--label-2)] ring-1 ring-[var(--sep)] transition-colors group-hover:text-[var(--label)]">
        <Icon name={icon} size={16} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[11.5px] font-extrabold text-[var(--label)]">{label}</span>
        <span className="block truncate text-[10px] font-medium text-[var(--label-3)]">{caption}</span>
      </span>
    </button>
  )
}

export default function CoachShortcutGrid({
  onAddTrainee,
  onOpenBundlesCompare,
  onOpenCheckins,
  onOpenAtRisk,
  onOpenClasses,
  onOpenDietBank,
  onOpenSupplementBank,
  onOpenRequests,
  onOpenWorkoutBank,
}) {
  return (
    <section className="coach-card">
      <h2 className="coach-section-title">شورتکات‌های کلیدی</h2>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <Shortcut icon="plus" label="ثبت شاگرد" caption="افزودن شاگرد جدید" onClick={onAddTrainee} />
        <Shortcut
          icon="clipboard"
          label="بررسی ارزیابی‌ها"
          caption="ارزیابی‌های معلق"
          onClick={onOpenCheckins}
        />
        <Shortcut icon="warning" label="پیگیری ریزش" caption="شاگردان در خطر" onClick={onOpenAtRisk} />
        <Shortcut icon="dumbbell" label="کلاس‌ها" caption="سانس‌ها و ظرفیت" onClick={onOpenClasses} />
        <Shortcut
          icon="barbell"
          label="بانک برنامه تمرینی"
          caption="اسپلیت‌ها و حرکات"
          onClick={onOpenWorkoutBank}
        />
        <Shortcut
          icon="apple"
          label="بانک رژیم"
          caption="الگوهای تغذیه ورزشی"
          onClick={onOpenDietBank}
        />
        <Shortcut
          icon="pill"
          label="بانک مکمل"
          caption="استک‌ها و کاتالوگ"
          onClick={onOpenSupplementBank}
        />
        <Shortcut
          icon="layers"
          label="پکیج ۳۶۰ و مقایسه"
          caption="باندل کامل و مقایسه برنامه‌ها"
          onClick={onOpenBundlesCompare}
        />
        <Shortcut icon="bell" label="درخواست‌ها" caption="صف تایید شاگرد" onClick={onOpenRequests} />
      </div>
    </section>
  )
}
