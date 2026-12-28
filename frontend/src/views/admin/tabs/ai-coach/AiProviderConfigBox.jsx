import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import AiModelFields from './AiModelFields.jsx'
import AiTestResultBox from './AiTestResultBox.jsx'

export default function AiProviderConfigBox({
  config, selectedMeta, selectedProvider, showKey, setShowKey, currentKey, setCurrentKey, onPasteKey,
  currentBaseUrl, setCurrentBaseUrl, currentModel, setCurrentModel, testResult, testing, saving,
  onTest, onSave,
}) {
  const hasSavedKey = Boolean(config?.providers?.[selectedProvider]?.hasKey || config?.providers?.[selectedProvider]?.key)

  return (
    <div
      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-sm p-5 transition-all"
      style={{ borderTopWidth: 4, borderTopColor: selectedMeta.color }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/5 mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full inline-block"
              style={{ backgroundColor: selectedMeta.color }}
            />
            پیکربندی کلید و دسترسی: {selectedMeta.nameFa}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            کلید وارد شده در سرور به صورت رمزنگاری‌شده نگهداری شده و در تحلیل‌های دستیار هوشمند و سیستم استفاده می‌شود.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasSavedKey && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              <Icon name="check" size={13} />
              <span>کلید ثبت‌شده در دیتابیس</span>
            </span>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {/* API Key Input */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              کلید دسترسی (API Key)
            </label>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold cursor-pointer"
              >
                {showKey ? 'مخفی کردن کلید' : 'نمایش کلید'}
              </button>
              <button
                type="button"
                onClick={onPasteKey}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                الصاق از کلیپ‌بورد
              </button>
            </div>
          </div>

          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={currentKey}
              onChange={e => setCurrentKey(e.target.value)}
              placeholder={hasSavedKey ? 'برای حفظ کلید فعلی خالی بگذارید' : selectedMeta.keyPlaceholder}
              className="w-full text-start py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-slate-900 dark:text-slate-100 font-mono text-sm tracking-wide direction-ltr focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-mono">
            فرمت مورد انتظار: {selectedMeta.keyPrefix}
          </div>
        </div>

        <AiModelFields
          selectedMeta={selectedMeta}
          currentBaseUrl={currentBaseUrl}
          setCurrentBaseUrl={setCurrentBaseUrl}
          currentModel={currentModel}
          setCurrentModel={setCurrentModel}
        />

        {testResult && <AiTestResultBox testResult={testResult} />}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-white/5">
          <button
            type="button"
            onClick={() => onTest()}
            disabled={testing || !currentKey.trim()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Icon name="activity" size={14} className={testing ? 'animate-spin' : ''} />
            <span>{testing ? 'درحال آزمون اتصال و تاخیر...' : 'تست اتصال زنده (Ping)'}</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSave(false)}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer disabled:opacity-50"
            >
              <span>{saving ? 'درحال ذخیره...' : 'ذخیره کلید این ارائه‌دهنده'}</span>
            </button>

            <button
              type="button"
              onClick={() => onSave(true)}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-md transition-all cursor-pointer disabled:opacity-50 hover:brightness-110 active:scale-[0.98]"
              style={{ backgroundColor: selectedMeta.color }}
            >
              <Icon name="sparkles" size={14} />
              <span>انتخاب به عنوان ارائه‌دهنده فعال سراسری</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
