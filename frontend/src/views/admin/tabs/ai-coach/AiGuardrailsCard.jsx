import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function AiGuardrailsCard({
  guardrails = {},
  onUpdateGuardrails,
  onAddKeyword,
  onRemoveKeyword,
}) {
  const [newKeyword, setNewKeyword] = useState('')

  const handleAddSubmit = (e) => {
    e?.preventDefault()
    if (!newKeyword.trim()) return
    onAddKeyword?.(newKeyword.trim())
    setNewKeyword('')
  }

  const {
    medicalDisclaimer = true,
    antiDopingFilter = true,
    contextTurnsLimit = 10,
    rateLimitPerMinute = 30,
    prohibitedKeywords = [],
  } = guardrails

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-sm p-5 space-y-5 transition-all">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <Icon name="shield-check" size={18} />
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              سیاست‌های ایمنی، گاردریل‌ها و فیلتر ضددوپینگ (AI Guardrails)
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            تعیین چارچوب‌های ایمنی سلامت، هشدارهای پزشکی الزامی، ممانعت از ترویج استروئیدها و داروهای غیرمجاز ورزشی (WADA).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            <Icon name="check" size={13} />
            <span>گاردریل فعال</span>
          </span>
        </div>
      </div>

      {/* Toggles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Medical disclaimer toggle */}
        <label className="p-4 rounded-xl border border-slate-200/80 dark:border-white/5 bg-slate-50/40 dark:bg-slate-800/40 flex items-start justify-between gap-3 cursor-pointer hover:bg-slate-100/60 dark:hover:bg-slate-800/80 transition-all">
          <div className="space-y-1">
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Icon name="alert-circle" size={15} className="text-emerald-600 dark:text-emerald-400" />
              <span>سلب مسئولیت پزشکی خودکار (Medical Disclaimer)</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              در پاسخ به پرسش‌های مربوط به مصدومیت، درد مفاصل یا دیسک، هشدار مراجعه به پزشک به صورت خودکار ضمیمه می‌شود.
            </p>
          </div>
          <input
            type="checkbox"
            data-testid="toggle-medical-disclaimer"
            checked={medicalDisclaimer}
            onChange={(e) => onUpdateGuardrails?.('medicalDisclaimer', e.target.checked)}
            className="w-4 h-4 accent-emerald-600 rounded cursor-pointer shrink-0 mt-0.5"
          />
        </label>

        {/* Anti-doping filter toggle */}
        <label className="p-4 rounded-xl border border-slate-200/80 dark:border-white/5 bg-slate-50/40 dark:bg-slate-800/40 flex items-start justify-between gap-3 cursor-pointer hover:bg-slate-100/60 dark:hover:bg-slate-800/80 transition-all">
          <div className="space-y-1">
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Icon name="slash" size={15} className="text-rose-600 dark:text-rose-400" />
              <span>فیلتر هوشمند ضددوپینگ و مواد نیروزا (WADA Shield)</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              هرگونه پیشنهاد، پروتکل مصرف یا دوزدهی داروهای آنابولیک، پپتیدها و مواد غیرمجاز را مسدود و هشدار ثبت می‌کند.
            </p>
          </div>
          <input
            type="checkbox"
            data-testid="toggle-anti-doping"
            checked={antiDopingFilter}
            onChange={(e) => onUpdateGuardrails?.('antiDopingFilter', e.target.checked)}
            className="w-4 h-4 accent-rose-600 rounded cursor-pointer shrink-0 mt-0.5"
          />
        </label>
      </div>

      {/* Numeric Limits & Context Depth */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        <div className="p-4 rounded-xl border border-slate-200/80 dark:border-white/5 bg-slate-50/40 dark:bg-slate-800/40 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              عمق حافظه و زمینه مکالمه (Context Turns Window):
            </span>
            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
              {toPersianDigits(contextTurnsLimit)} پیام اخیر
            </span>
          </div>
          <input
            type="range"
            min="3"
            max="30"
            step="1"
            value={contextTurnsLimit}
            onChange={(e) => onUpdateGuardrails?.('contextTurnsLimit', parseInt(e.target.value, 10))}
            className="w-full accent-indigo-600 cursor-pointer"
          />
          <div className="text-[10px] text-slate-400">
            تعداد تبادل‌های قبلی کاربر که جهت حفظ پیوستگی مکالمه به مدل ارسال می‌شوند.
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200/80 dark:border-white/5 bg-slate-50/40 dark:bg-slate-800/40 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              محدودیت نرخ ارسال در دقیقه (Rate Limit per Minute):
            </span>
            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
              {toPersianDigits(rateLimitPerMinute)} درخواست
            </span>
          </div>
          <input
            type="range"
            min="5"
            max="120"
            step="5"
            value={rateLimitPerMinute}
            onChange={(e) => onUpdateGuardrails?.('rateLimitPerMinute', parseInt(e.target.value, 10))}
            className="w-full accent-indigo-600 cursor-pointer"
          />
          <div className="text-[10px] text-slate-400">
            سقف مجاز ارسال پیام در هر دقیقه برای جلوگیری از رفتارهای غیرمجاز بات‌ها و هدررفت توکن.
          </div>
        </div>
      </div>

      {/* Prohibited Keywords Manager */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
              کلمات کلیدی ممنوعه و تحت نظارت (Prohibited Keywords List):
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              ورود هرکدام از این عبارات باعث مداخله گاردریل و ثبت رویداد امنیتی در لاگ می‌شود.
            </div>
          </div>
        </div>

        {/* Add keyword form */}
        <form onSubmit={handleAddSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            placeholder="افزودن نام دارو، کلمه کلیدی یا اصطلاح ممنوعه جدید..."
            className="flex-1 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <button
            type="submit"
            disabled={!newKeyword.trim()}
            className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold cursor-pointer disabled:opacity-50 transition-all hover:opacity-90"
          >
            افزودن
          </button>
        </form>

        {/* Tags container */}
        <div className="flex flex-wrap gap-2 pt-1">
          {prohibitedKeywords.map((kw, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200 dark:border-rose-900/50"
            >
              <span>{kw}</span>
              <button
                type="button"
                data-testid={`remove-keyword-${kw}`}
                onClick={() => onRemoveKeyword?.(kw)}
                className="text-rose-500 hover:text-rose-700 dark:hover:text-rose-200 cursor-pointer p-0.5"
                title="حذف کلمه کلیدی"
              >
                <Icon name="x" size={12} />
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
