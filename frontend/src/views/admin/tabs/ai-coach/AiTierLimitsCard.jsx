import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const TIER_THEMES = {
  basic: {
    border: 'border-slate-300 dark:border-slate-700',
    badgeBg: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    icon: 'user',
    accent: 'text-slate-600 dark:text-slate-400',
  },
  plus: {
    border: 'border-emerald-500/40 dark:border-emerald-500/30',
    badgeBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    icon: 'sparkles',
    accent: 'text-emerald-600 dark:text-emerald-400',
  },
  premium: {
    border: 'border-amber-500/40 dark:border-amber-500/30',
    badgeBg: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    icon: 'crown',
    accent: 'text-amber-600 dark:text-amber-400',
  },
}

export default function AiTierLimitsCard({
  tierLimits = {},
  planTiers = [],
  updateTierLimit,
}) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-sm p-5 transition-all">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-white/5 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
              <Icon name="layers" size={18} />
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              مدیریت سقف مصرف، اعتبار و توکن سطوح اشتراک
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 ms-8">
            تعیین خودکار دسترسی‌ها، اعتبار ماهانه و سقف پیام‌های هوش مصنوعی برای هر سطح کاربری
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 w-fit">
          <Icon name="zap" size={14} />
          اعمال زنده بر چت کاربران
        </span>
      </div>

      {/* Grid of Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {planTiers.map(tier => {
          const tierId = tier.id
          const limits = tierLimits[tierId] || {}
          const theme = TIER_THEMES[tierId] || TIER_THEMES.basic

          return (
            <div
              key={tierId}
              className={`flex flex-col justify-between rounded-xl border ${theme.border} bg-slate-50/50 dark:bg-slate-800/40 p-4 transition-all hover:shadow-md`}
            >
              <div>
                {/* Tier Card Top Bar */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/50 dark:border-white/5 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={theme.accent}>
                      <Icon name={theme.icon} size={18} />
                    </span>
                    <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                      {tier.titleFa || tierId}
                    </span>
                  </div>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${theme.badgeBg}`}>
                    {tier.badgeFa || tierId}
                  </span>
                </div>

                {/* Numeric Limit Controls */}
                <div className="space-y-3.5">
                  {/* Daily Message Cap */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      سقف پیام روزانه (پیام/روز)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="1000"
                        value={limits.dailyMessageCap ?? 10}
                        onChange={e => updateTierLimit(tierId, 'dailyMessageCap', Number(e.target.value))}
                        className="w-full text-start py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      <span className="absolute end-3 top-2.5 text-[11px] text-slate-400 pointer-events-none">
                        پیام
                      </span>
                    </div>
                  </div>

                  {/* Max Response Tokens */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      سقف طول پاسخ (Max Tokens)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="256"
                        max="8192"
                        step="256"
                        value={limits.maxTokens ?? 1024}
                        onChange={e => updateTierLimit(tierId, 'maxTokens', Number(e.target.value))}
                        className="w-full text-start py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      <span className="absolute end-3 top-2.5 text-[11px] text-slate-400 pointer-events-none">
                        توکن
                      </span>
                    </div>
                  </div>

                  {/* Monthly Credit */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      سقف اعتبار ماهانه توکن
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="2000000"
                        step="5000"
                        value={limits.monthlyCredit ?? 10000}
                        onChange={e => updateTierLimit(tierId, 'monthlyCredit', Number(e.target.value))}
                        className="w-full text-start py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      <span className="absolute end-3 top-2.5 text-[11px] text-slate-400 pointer-events-none">
                        توکن/ماه
                      </span>
                    </div>
                  </div>
                </div>

                {/* Feature Toggles */}
                <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-white/5 space-y-2">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                    قابلیت‌های مجاز هوش مصنوعی:
                  </div>

                  <label className="flex items-center justify-between text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
                    <span className="flex items-center gap-1.5">
                      <Icon name="bot" size={14} className="text-slate-400" />
                      مربی هوشمند اختصاصی
                    </span>
                    <input
                      type="checkbox"
                      checked={limits.allowAiCoach ?? true}
                      onChange={e => updateTierLimit(tierId, 'allowAiCoach', e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
                    <span className="flex items-center gap-1.5">
                      <Icon name="mic" size={14} className="text-slate-400" />
                      گفتگو و پیام‌های صوتی
                    </span>
                    <input
                      type="checkbox"
                      checked={limits.allowVoice ?? false}
                      onChange={e => updateTierLimit(tierId, 'allowVoice', e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
                    <span className="flex items-center gap-1.5">
                      <Icon name="eye" size={14} className="text-slate-400" />
                      بینایی و آنالیز فرم حرکت
                    </span>
                    <input
                      type="checkbox"
                      checked={limits.allowVision ?? false}
                      onChange={e => updateTierLimit(tierId, 'allowVision', e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              {/* Status summary footer */}
              <div className="mt-4 pt-2.5 border-t border-slate-200/40 dark:border-white/5 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>سقف مصرف روزانه:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {limits.dailyMessageCap === 0 ? 'نامحدود' : `${toPersianDigits(limits.dailyMessageCap || 0)} پیام`}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
