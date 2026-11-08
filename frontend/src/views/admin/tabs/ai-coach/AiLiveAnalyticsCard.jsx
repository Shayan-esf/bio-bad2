import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function AiLiveAnalyticsCard({ stats = {}, onRefresh }) {
  const {
    totalRequestsToday = 142,
    tokensConsumedToday = 38240,
    activeUsersToday = 28,
    cacheHitRate = 34.5,
    avgLatencyMs = 420,
    tierBreakdown = {
      basic: { requests: 45, tokens: 9200 },
      plus: { requests: 68, tokens: 18500 },
      premium: { requests: 29, tokens: 10540 },
    },
  } = stats

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-sm p-5 transition-all">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-white/5 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400">
              <Icon name="activity" size={18} />
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              آمار زنده مصرف و سلامت سرویس هوش مصنوعی
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 ms-8">
            پایش آنی درخواست‌های امروز، حجم توکن‌های مصرفی و توزیع مصرف بین سطوح اشتراک
          </p>
        </div>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer w-fit"
          >
            <Icon name="refresh-cw" size={13} />
            بروزرسانی داده‌ها
          </button>
        )}
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 mb-5">
        <div className="bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 p-3.5 rounded-xl">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">درخواست‌های امروز</div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 font-mono">
            {toPersianDigits(totalRequestsToday)}
          </div>
          <div className="text-[10px] text-teal-600 dark:text-teal-400 mt-0.5">پیام موفق</div>
        </div>

        <div className="bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 p-3.5 rounded-xl">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">توکن‌های مصرف‌شده</div>
          <div className="text-xl font-black text-indigo-600 dark:text-indigo-400 mt-1 font-mono">
            {toPersianDigits(tokensConsumedToday.toLocaleString('fa-IR'))}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">توکن محاسبه‌شده</div>
        </div>

        <div className="bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 p-3.5 rounded-xl">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">کاربران فعال هوش مصنوعی</div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 font-mono">
            {toPersianDigits(activeUsersToday)}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">ورزشکار منحصربه‌فرد</div>
        </div>

        <div className="bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 p-3.5 rounded-xl">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">نرخ استفاده از کش (Cache)</div>
          <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
            {toPersianDigits(cacheHitRate)}٪
          </div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5">صرفه‌جویی در هزینه</div>
        </div>

        <div className="bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 p-3.5 rounded-xl col-span-2 sm:col-span-1">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">میانگین زمان پاسخ</div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 font-mono">
            {toPersianDigits(avgLatencyMs)}
            <span className="text-xs font-normal text-slate-400 ms-1">ms</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">سرعت مطلوب</div>
        </div>
      </div>

      {/* Per Tier Consumption Breakdown */}
      <div>
        <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2.5">
          تفکیک بر اساس سطح اشتراک:
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Basic */}
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/20">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              <span>سطح پایه (رایگان)</span>
              <span className="text-[11px] font-mono">{toPersianDigits(tierBreakdown?.basic?.requests || 0)} درخواست</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              حجم توکن: {toPersianDigits((tierBreakdown?.basic?.tokens || 0).toLocaleString('fa-IR'))}
            </div>
          </div>

          {/* Plus */}
          <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-50/20 dark:bg-emerald-950/10">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-1">
              <span>سطح پلاس (پولی)</span>
              <span className="text-[11px] font-mono">{toPersianDigits(tierBreakdown?.plus?.requests || 0)} درخواست</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              حجم توکن: {toPersianDigits((tierBreakdown?.plus?.tokens || 0).toLocaleString('fa-IR'))}
            </div>
          </div>

          {/* Premium */}
          <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-50/20 dark:bg-amber-950/10">
            <div className="flex items-center justify-between text-xs font-bold text-amber-800 dark:text-amber-300 mb-1">
              <span>سطح پریمیوم (VIP)</span>
              <span className="text-[11px] font-mono">{toPersianDigits(tierBreakdown?.premium?.requests || 0)} درخواست</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              حجم توکن: {toPersianDigits((tierBreakdown?.premium?.tokens || 0).toLocaleString('fa-IR'))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
