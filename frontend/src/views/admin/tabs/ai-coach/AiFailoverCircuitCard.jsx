import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { PROVIDER_METAS } from './ai-provider-metas.js'

export default function AiFailoverCircuitCard({
  circuitBreaker = {},
  fallbackProvider = 'thk',
  onUpdateFallback,
  onResetCircuit,
  resetting = false,
}) {
  const providersList = Object.entries(PROVIDER_METAS)

  const getStateBadge = (state) => {
    switch (state) {
      case 'OPEN':
        return {
          label: 'قطع خطا (OPEN)',
          color: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200 border-rose-300 dark:border-rose-800',
          dot: 'bg-rose-500',
        }
      case 'HALF_OPEN':
        return {
          label: 'در حال تست (HALF_OPEN)',
          color: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200 border-amber-300 dark:border-amber-800',
          dot: 'bg-amber-500',
        }
      case 'CLOSED':
      default:
        return {
          label: 'سالم (CLOSED)',
          color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800',
          dot: 'bg-emerald-500',
        }
    }
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-sm p-5 space-y-5 transition-all">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">
              <Icon name="shield-alert" size={18} />
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              کنترل سلامت و سرکیت‌بریکر ارائه‌دهندگان (Circuit Breaker)
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            سیستم هوشمند قطع خودکار ترافیک در صورت بروز خطاهای متوالی سرور برای جلوگیری از تاخیر و سوییچ به ارائه‌دهنده پشتیبان.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            data-testid="reset-all-circuits-btn"
            onClick={() => onResetCircuit('all')}
            disabled={resetting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer disabled:opacity-50"
          >
            <Icon name="refresh-cw" size={13} className={resetting ? 'animate-spin' : ''} />
            <span>بازنشانی مدار تمامی ارائه‌دهندگان</span>
          </button>
        </div>
      </div>

      {/* Fallback Provider selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-700/60 bg-slate-50/50 dark:bg-slate-800/40">
        <div>
          <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
            ارائه‌دهنده پشتیبان جایگزین (Failover Fallback):
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            در صورت بروز خطا یا قطع ارائه‌دهنده اصلی، درخواست‌ها بدون قطعی به این سرویس هدایت می‌شوند.
          </div>
        </div>

        <select
          value={fallbackProvider}
          onChange={(e) => onUpdateFallback?.(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          {providersList.map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.nameFa} ({meta.defaultModel})
            </option>
          ))}
        </select>
      </div>

      {/* Provider Circuit Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {providersList.map(([key, meta]) => {
          const metrics = circuitBreaker[key] || {}
          const state = metrics.state || 'CLOSED'
          const badge = getStateBadge(state)
          const consecutiveFailures = metrics.consecutiveFailures || 0
          const lastError = metrics.lastError

          return (
            <div
              key={key}
              className="p-3.5 rounded-xl border border-slate-200/80 dark:border-white/5 bg-slate-50/40 dark:bg-slate-800/30 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                    style={{ backgroundColor: meta.color }}
                  />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {meta.nameFa}
                  </span>
                </div>

                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold border ${badge.color}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                  <span>{badge.label}</span>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <div>
                  خطاهای متوالی:{' '}
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                    {toPersianDigits(consecutiveFailures)} / ۳
                  </span>
                </div>
                <div>
                  موفقیت‌ها:{' '}
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {toPersianDigits(metrics.successCount || 0)}
                  </span>
                </div>
              </div>

              {lastError && (
                <div className="text-[10px] text-rose-600 dark:text-rose-400 font-mono truncate bg-rose-50/60 dark:bg-rose-950/40 p-1.5 rounded">
                  خطا: {lastError}
                </div>
              )}

              <button
                type="button"
                data-testid={`reset-circuit-${key}`}
                onClick={() => onResetCircuit(key)}
                disabled={resetting}
                className="w-full py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer flex items-center justify-center gap-1 disabled:opacity-50"
              >
                <Icon name="refresh-cw" size={11} />
                <span>بازنشانی سرکیت</span>
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
