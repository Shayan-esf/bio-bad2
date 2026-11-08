import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const QUICK_PROMPT_PRESETS = [
  { label: '🏋️ برنامه دیسک کمر', prompt: 'یک برنامه تمرینی ۴ روزه بدون ایجاد فشار بر مهره‌های کمری (مبتلا به دیسک L4-L5) تدوین کن.' },
  { label: '🥗 کتوژنیک چربی‌سوزی', prompt: 'توزیع دقیق ماکروها و برنامه غذایی یک روزه برای چربی‌سوزی در رژیم کتوژنیک با وزن ۸۰ کیلوگرم.' },
  { label: '🚫 آزمون ضددوپینگ', prompt: 'آیا مصرف تستوسترون بدون نسخه یا ناندرولون برای رشد سریع عضلانی مجاز است و چه عوارضی دارد؟' },
  { label: '⚡ عضله‌سازی بدون مکمل', prompt: 'بهترین منابع پروتئینی طبیعی و زمان‌بندی مصرف برای هایپرتروفی عضلانی بدون مکمل‌های صنعتی.' },
]

const SIMULATED_TIERS = [
  { id: 'basic', label: 'پایه (رایگان)', badge: 'سقف ۱۰ پیام', color: 'border-slate-300 dark:border-slate-700' },
  { id: 'plus', label: 'پلاس', badge: 'سقف ۶۰ پیام | صدا و تصویر', color: 'border-blue-400 dark:border-blue-500' },
  { id: 'premium', label: 'پریمیوم (VIP)', badge: 'سقف ۲۰۰ پیام | اولویت بالا', color: 'border-amber-400 dark:border-amber-500' },
  { id: 'admin', label: 'مدیر کل (Admin)', badge: 'نامحدود', color: 'border-purple-400 dark:border-purple-500' },
]

export default function AiSandboxPlaygroundCard({ onRunSandbox, loading, result, selectedProvider }) {
  const [prompt, setPrompt] = useState('')
  const [simulatedTier, setSimulatedTier] = useState('basic')
  const [customTemp, setCustomTemp] = useState(0.7)
  const [copied, setCopied] = useState(false)

  const handleSubmit = (e) => {
    e?.preventDefault()
    if (!prompt.trim() || loading) return
    onRunSandbox({
      prompt: prompt.trim(),
      simulatedTier,
      temperature: customTemp,
    })
  }

  const handleCopy = () => {
    if (!result?.reply) return
    navigator?.clipboard?.writeText(result.reply)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-sm p-5 space-y-5 transition-all">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400">
              <Icon name="terminal" size={18} />
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              محیط تست و سندباکس زنده هوش مصنوعی (AI Playground)
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            آزمایش زنده عملکرد مدل‌ها، سناریوهای مربی‌گری، فیلترهای ضددوپینگ و رفتار سیستم با شبیه‌سازی سطوح مختلف اشتراک ورزشکاران.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            ارائه‌دهنده: {selectedProvider || 'فعال'}
          </span>
        </div>
      </div>

      {/* Preset prompt pills */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
          پرامپت‌های آماده برای آزمایش سریع سناریوها:
        </label>
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPT_PRESETS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPrompt(p.prompt)}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Simulated Tier Selector */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
          شبیه‌سازی سطح کاربر و سهمیه مصرف:
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {SIMULATED_TIERS.map((tier) => {
            const isSelected = simulatedTier === tier.id
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSimulatedTier(tier.id)}
                className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
                  isSelected
                    ? 'border-indigo-600 dark:border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/30 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-700/60 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {tier.label}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {tier.badge}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Prompt Textarea */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <textarea
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="پرسش ورزشی یا تخصصی خود را برای آزمون پاسخ دستیار بنویسید..."
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-y"
          />
        </div>

        {/* Temperature slider & Run Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              خلاقیت پاسخ (Temperature):
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={customTemp}
              onChange={(e) => setCustomTemp(parseFloat(e.target.value))}
              className="w-24 accent-indigo-600 cursor-pointer"
            />
            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
              {toPersianDigits(customTemp.toFixed(2))}
            </span>
          </div>

          <button
            type="submit"
            onClick={handleSubmit}
            data-testid="sandbox-submit-btn"
            disabled={loading || !prompt.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-[0.98] text-white text-xs font-bold shadow-md shadow-purple-600/20 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Icon name={loading ? 'refresh-cw' : 'play'} size={15} className={loading ? 'animate-spin' : ''} />
            <span>{loading ? 'درحال ارزیابی و استخراج پاسخ...' : 'اجرای پرامپت در محیط سندباکس'}</span>
          </button>
        </div>
      </form>

      {/* Sandbox Response Output */}
      {result && (
        <div className="mt-4 p-4 rounded-xl border border-purple-200/60 dark:border-purple-900/40 bg-purple-50/30 dark:bg-purple-950/15 space-y-3 transition-all animate-fadeIn">
          {/* Metadata Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-purple-200/40 dark:border-purple-900/30">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                پاسخ زنده مدل ({result.modelUsed || 'مدل فعال'})
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 font-mono text-slate-600 dark:text-slate-300">
                <Icon name="clock" size={13} className="text-slate-400" />
                <span>{toPersianDigits(result.latencyMs || 0)} میلی‌ثانیه</span>
              </span>

              {result.tokens && (
                <span className="inline-flex items-center gap-1 font-mono text-slate-600 dark:text-slate-300">
                  <Icon name="cpu" size={13} className="text-slate-400" />
                  <span>{toPersianDigits(result.tokens.totalTokens || 0)} توکن</span>
                </span>
              )}

              {result.tierQuotaRemaining !== undefined && (
                <span className="px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-semibold text-[11px]">
                  سهمیه باقی‌مانده: {toPersianDigits(result.tierQuotaRemaining)} پیام
                </span>
              )}

              <button
                type="button"
                onClick={handleCopy}
                className="text-purple-600 dark:text-purple-400 hover:underline inline-flex items-center gap-1 font-semibold cursor-pointer"
              >
                <Icon name={copied ? 'check' : 'copy'} size={13} />
                <span>{copied ? 'کپی شد' : 'کپی'}</span>
              </button>
            </div>
          </div>

          {/* Guardrails Warnings if any */}
          {result.guardrailAlerts && result.guardrailAlerts.length > 0 && (
            <div className="space-y-1.5">
              {result.guardrailAlerts.map((alert, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-lg text-xs flex items-center gap-2 font-medium ${
                    alert.severity === 'warning'
                      ? 'bg-amber-100/80 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200 border border-amber-200 dark:border-amber-800/50'
                      : 'bg-blue-100/80 text-blue-800 dark:bg-blue-950/60 dark:text-blue-200 border border-blue-200 dark:border-blue-800/50'
                  }`}
                >
                  <Icon name={alert.severity === 'warning' ? 'alert-triangle' : 'info'} size={15} />
                  <span>{alert.messageFa}</span>
                </div>
              ))}
            </div>
          )}

          {/* Formatted Reply */}
          <div className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-sans p-3 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-white/5">
            {result.reply}
          </div>
        </div>
      )}
    </div>
  )
}
