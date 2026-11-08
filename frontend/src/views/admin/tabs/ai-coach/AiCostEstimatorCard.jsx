import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { PROVIDER_METAS } from './ai-provider-metas.js'

// Estimated provider rates per 1,000,000 tokens in USD
const PROVIDER_RATES_PER_MILLION = {
  gemini: 0.075,
  openai: 0.150,
  anthropic: 0.800,
  deepseek: 0.140,
  thk: 0.140,
  custom: 0.000, // Self-hosted local Ollama
}

const USD_TO_TOMAN_RATE = 75000 // Approximate reference conversion

export default function AiCostEstimatorCard({ stats = {}, activeProvider = 'gemini' }) {
  const meta = PROVIDER_METAS[activeProvider] || PROVIDER_METAS.gemini
  const tokensToday = stats.tokensConsumedToday || 0
  const projectedMonthlyTokens = tokensToday * 30

  const ratePerMillion = PROVIDER_RATES_PER_MILLION[activeProvider] ?? 0.100
  const monthlyCostUsd = ((projectedMonthlyTokens / 1_000_000) * ratePerMillion)
  const monthlyCostToman = Math.round(monthlyCostUsd * USD_TO_TOMAN_RATE)

  const tierBreakdown = stats.tierBreakdown || {}
  const basicTokens = tierBreakdown.basic?.tokens || 0
  const plusTokens = tierBreakdown.plus?.tokens || 0
  const premiumTokens = tierBreakdown.premium?.tokens || 0
  const totalTierTokens = Math.max(1, basicTokens + plusTokens + premiumTokens)

  const basicShare = Math.round((basicTokens / totalTierTokens) * 100)
  const plusShare = Math.round((plusTokens / totalTierTokens) * 100)
  const premiumShare = Math.round((premiumTokens / totalTierTokens) * 100)

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-sm p-5 space-y-5 transition-all">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
              <Icon name="calculator" size={18} />
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              برآورد هوشمند هزینه‌ها و بودجه‌بندی توکن (Cost & Budget Estimator)
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            محاسبه هزینه دلاری و تومانی مصرف هوش مصنوعی بر اساس تعرفه هر ارائه‌دهنده و سهم مصرف هر سطح اشتراک.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
            تعرفه: {ratePerMillion === 0 ? 'رایگان (لوکال)' : `$${ratePerMillion} به ازای هر ۱M توکن`}
          </span>
        </div>
      </div>

      {/* KPI 3-Column Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl border border-slate-200/80 dark:border-white/5 bg-slate-50/50 dark:bg-slate-800/40">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            پیش‌بینی مصرف ماهانه توکن
          </div>
          <div className="text-lg font-bold font-mono text-slate-900 dark:text-slate-100 mt-1">
            {toPersianDigits(projectedMonthlyTokens.toLocaleString('fa-IR'))}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            بر مبنای میانگین مصرف امروز ({toPersianDigits(tokensToday.toLocaleString('fa-IR'))} توکن)
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200/80 dark:border-white/5 bg-slate-50/50 dark:bg-slate-800/40">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            هزینه ماهانه پیش‌بینی‌شده (USD)
          </div>
          <div className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
            ${monthlyCostUsd.toFixed(2)}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            موتور فعال: {meta.nameFa} ({meta.defaultModel})
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200/80 dark:border-white/5 bg-slate-50/50 dark:bg-slate-800/40">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            معادل تخمینی ریالی (تومان)
          </div>
          <div className="text-lg font-bold font-mono text-indigo-600 dark:text-indigo-400 mt-1">
            {toPersianDigits(monthlyCostToman.toLocaleString('fa-IR'))} تومان
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            با نرخ برابری پایه سیستم
          </div>
        </div>
      </div>

      {/* Tier Cost Share Progress Bar */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-800 dark:text-slate-200">
            توزیع سهم هزینه بین سطوح اشتراک:
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            پایه: {toPersianDigits(basicShare)}٪ | پلاس: {toPersianDigits(plusShare)}٪ | پریمیوم: {toPersianDigits(premiumShare)}٪
          </span>
        </div>

        <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 flex overflow-hidden">
          <div
            style={{ width: `${basicShare}%` }}
            className="bg-slate-400 dark:bg-slate-500 transition-all"
            title={`پایه: ${basicShare}%`}
          />
          <div
            style={{ width: `${plusShare}%` }}
            className="bg-blue-500 transition-all"
            title={`پلاس: ${plusShare}%`}
          />
          <div
            style={{ width: `${premiumShare}%` }}
            className="bg-amber-500 transition-all"
            title={`پریمیوم: ${premiumShare}%`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" />
            <span>سهم هزینه سطح پایه (رایگان): {toPersianDigits(basicShare)}٪</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
            <span>سهم هزینه سطح پلاس: {toPersianDigits(plusShare)}٪</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
            <span>سهم هزینه سطح پریمیوم (VIP): {toPersianDigits(premiumShare)}٪</span>
          </div>
        </div>
      </div>
    </div>
  )
}
