import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

const metricStyles = {
  blue: {
    card: 'border-blue-200/80 bg-gradient-to-br from-blue-50/90 via-[var(--surface)] to-blue-50/30 dark:border-blue-400/20 dark:from-blue-400/[0.09] dark:to-transparent',
    icon: 'bg-blue-100 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300',
  },
  violet: {
    card: 'border-violet-200/80 bg-gradient-to-br from-violet-50/90 via-[var(--surface)] to-violet-50/30 dark:border-violet-400/20 dark:from-violet-400/[0.09] dark:to-transparent',
    icon: 'bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300',
  },
  teal: {
    card: 'border-teal-200/80 bg-gradient-to-br from-teal-50/90 via-[var(--surface)] to-teal-50/30 dark:border-teal-400/20 dark:from-teal-400/[0.09] dark:to-transparent',
    icon: 'bg-teal-100 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300',
  },
  orange: {
    card: 'border-orange-200/80 bg-gradient-to-br from-orange-50/90 via-[var(--surface)] to-orange-50/30 dark:border-orange-400/20 dark:from-orange-400/[0.09] dark:to-transparent',
    icon: 'bg-orange-100 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300',
  },
}

function MetricCard({ title, subtitle, value, unit, icon, tone, valueTitle }) {
  const styles = metricStyles[tone]

  return (
    <article
      className={`min-w-0 min-h-[104px] rounded-[20px] border p-3.5 sm:p-4 flex flex-col justify-between transition-colors ${styles.card}`}
      title={valueTitle}
    >
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-xs font-extrabold text-[var(--label)] sm:text-[13px]">
            {title}
          </div>
          <div className="mt-1 truncate text-[10px] font-medium text-[var(--label-3)] sm:text-[11px]">
            {subtitle}
          </div>
        </div>
        <span className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${styles.icon}`}>
          <Icon name={icon} size={15} />
        </span>
      </div>

      <div className="mt-2 flex min-w-0 items-baseline gap-1.5">
        <span className="min-w-0 truncate text-lg font-black leading-none tracking-tight text-[var(--label)] sm:text-xl">
          {value}
        </span>
        {unit ? <span className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">{unit}</span> : null}
      </div>
    </article>
  )
}

export default function ProgressPhotosMetricsGrid({
  totalPhotos = 0,
  totalDays = 0,
  latestDate = null,
  isFa = true,
}) {
  const photosPerDay = totalDays > 0 ? totalPhotos / totalDays : 0
  const formattedDate = latestDate ? fmtDate(latestDate, true) : (isFa ? 'ثبت نشده' : 'Not recorded')
  const average = isFa
    ? toPersianDigits(Number(photosPerDay.toFixed(1)))
    : Number(photosPerDay.toFixed(1))

  return (
    <div className="my-4 grid grid-cols-2 gap-2.5 sm:gap-3" dir={isFa ? 'rtl' : 'ltr'}>
      <MetricCard
        title={isFa ? 'کل تصاویر' : t('Photos')}
        subtitle={isFa ? 'تصویر ثبت‌شده' : 'Photos added'}
        value={isFa ? toPersianDigits(totalPhotos) : totalPhotos}
        unit={isFa ? 'عکس' : 'photos'}
        icon="image"
        tone="blue"
      />
      <MetricCard
        title={isFa ? 'روزهای پایش' : t('Days')}
        subtitle={isFa ? 'روز دارای ثبت' : 'Days with entries'}
        value={isFa ? toPersianDigits(totalDays) : totalDays}
        unit={isFa ? 'روز' : 'days'}
        icon="calendar"
        tone="violet"
      />
      <MetricCard
        title={isFa ? 'آخرین رکورد' : t('Latest')}
        subtitle={isFa ? 'تاریخ ثبت عکس' : 'Latest photo date'}
        value={formattedDate}
        icon="clock"
        tone="teal"
        valueTitle={formattedDate}
      />
      <MetricCard
        title={isFa ? 'میانگین روزانه' : 'Daily average'}
        subtitle={isFa ? 'عکس در هر روز پایش' : 'Photos per tracked day'}
        value={average}
        unit={isFa ? 'عکس' : 'photos'}
        icon="chart"
        tone="orange"
      />
    </div>
  )
}
