import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

const KPI_GUIDE = {
  activeTrainees: {
    summary: 'شاگردانی که پرونده‌شان فعال است و در حال تمرین هستند.',
    basis:
      'فهرست تأییدشده شاگردان همین مربی؛ تفکیک خصوصی و نیمه‌خصوصی زیر عدد آمده است.',
  },
  atRisk: {
    summary:
      'شاگردانی با نشانه‌های ریزش: ریسک بحرانی یا بالا، یا ۵ روز یا بیشتر بدون ثبت تمرین.',
    basis: 'همان معیاری که مرکز اقدام و پیگیری ریزش استفاده می‌کند.',
  },
  pendingCheckins: {
    summary: 'ارزیابی‌های هفتگی که فرستاده شده و منتظر فیدبک شماست.',
    basis: 'هر شاگرد با ارزیابی معلق فقط یک‌بار شمرده می‌شود.',
  },
  expiringPlans: {
    summary:
      'پرونده‌هایی که دوره‌شان تا ۴ روز دیگر تمام می‌شود، نیاز به تمدید دارند یا ۲ جلسه یا کمتر باقی دارند.',
    basis: 'از وضعیت دوره و سهمیه جلسات هر شاگرد.',
  },
  classes: {
    summary: 'کلاس‌های گروهی در جریان این مربی.',
    basis: 'تعداد کلاس‌های فعال ثبت‌شده در بخش کلاس‌ها.',
  },
  pendingRequests: {
    summary: 'درخواست‌های تازه‌ای که هنوز بررسی نشده‌اند.',
    basis: 'درخواست‌های سرور با وضعیت «در انتظار»؛ با بررسی در صفحه درخواست‌ها کم می‌شود.',
  },
}

export default function CoachKpiDetailSheet({ metric, close, summary, basis }) {
  if (!metric) return null
  const guide = KPI_GUIDE[metric.key]
  const explanation = summary || guide?.summary
  const counting = basis || guide?.basis

  return (
    <div className="text-start">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)]">
            <Icon name={metric.icon || 'info'} size={17} />
          </span>
          <h2 className="m-0 truncate text-sm font-extrabold text-[var(--label)]">
            {metric.label}
          </h2>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="بستن"
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--surface-2)] text-[var(--label-2)]"
        >
          <Icon name="xmark" size={13} />
        </button>
      </div>

      {metric.value !== undefined && (
        <div className="mt-4 flex items-baseline gap-1.5">
          <span className="coach-stat__value">{toPersianDigits(metric.value)}</span>
          {metric.unit && (
            <span className="text-[11px] font-bold text-[var(--label-3)]">{metric.unit}</span>
          )}
        </div>
      )}

      {explanation && (
        <>
          <p className="m-0 mt-3 text-xs font-semibold leading-6 text-[var(--label-2)]">
            {explanation}
          </p>
          {counting && (
            <div className="mt-3.5 border-t border-[var(--sep)] pt-3">
              <p className="m-0 text-[10.5px] font-medium leading-5 text-[var(--label-3)]">
                <span className="font-extrabold">مبنای شمارش: </span>
                {counting}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
