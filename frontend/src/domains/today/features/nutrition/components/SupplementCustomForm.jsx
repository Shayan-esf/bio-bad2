import Icon from '@shared/ui/Icon.jsx'
import {
  QUICK_TIMING_PRESETS,
  QUICK_DOSAGE_PRESETS,
  QUICK_METHOD_PRESETS,
} from '../../../../nutrition/lib/supplements/supplement-catalog.js'

export default function SupplementCustomForm({
  isAddingCustom,
  setIsAddingCustom,
  submitCustom,
  customName,
  setCustomName,
  customDosage,
  setCustomDosage,
  customTiming,
  setCustomTiming,
  customMethod,
  setCustomMethod,
}) {
  return (
    <>
      {/* Action Strip: "افزودن مکمل" */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs font-bold text-[var(--label-2)]">
          جست و جوی مکمل
        </span>

        <button
          type="button"
          onClick={() => setIsAddingCustom(v => !v)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            isAddingCustom
              ? 'bg-purple-600 text-white border-purple-600'
              : 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25 hover:bg-purple-500/20'
          }`}
        >
          <Icon name={isAddingCustom ? 'xmark' : 'plus'} size={12} />
          <span>افزودن مکمل</span>
        </button>
      </div>

      {/* Form: افزودن مکمل سفارشی */}
      {isAddingCustom && (
        <form
          onSubmit={submitCustom}
          className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/25 space-y-3 animate-[fadeIn_0.15s_ease-out] text-xs"
        >
          <div className="font-black text-purple-800 dark:text-purple-300">
            افزودن مکمل سفارشی جدید:
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* نام مکمل */}
            <div className="space-y-1">
              <label className="font-bold text-[var(--label)] text-[11px] block">
                نام مکمل <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={customName}
                onChange={e => setCustomName(e.target.value)}
                placeholder="نام مکمل را وارد کنید..."
                required
                className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] font-bold text-xs focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* مقدار مصرف */}
            <div className="space-y-1">
              <label className="font-bold text-[var(--label)] text-[11px] block">
                مقدار مصرف
              </label>
              <input
                type="text"
                value={customDosage}
                onChange={e => setCustomDosage(e.target.value)}
                placeholder="مقدار مصرف مکمل را وارد کنید..."
                className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs focus:outline-none focus:border-purple-500 font-mono"
              />
              <div className="flex items-center gap-1 overflow-x-auto pt-0.5 scrollbar-none snap-x">
                {QUICK_DOSAGE_PRESETS.slice(0, 4).map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCustomDosage(p)}
                    className="shrink-0 snap-start text-[9.5px] px-1.5 py-0.5 rounded bg-[var(--surface)] text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* زمان مصرف */}
            <div className="space-y-1">
              <label className="font-bold text-[var(--label)] text-[11px] block">
                زمان مصرف
              </label>
              <input
                type="text"
                value={customTiming}
                onChange={e => setCustomTiming(e.target.value)}
                placeholder="زمان مصرف مکمل را وارد کنید..."
                className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs focus:outline-none focus:border-purple-500"
              />
              <div className="flex items-center gap-1 overflow-x-auto pt-0.5 scrollbar-none snap-x">
                {QUICK_TIMING_PRESETS.slice(0, 4).map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCustomTiming(p)}
                    className="shrink-0 snap-start text-[9.5px] px-1.5 py-0.5 rounded bg-[var(--surface)] text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* نحوه مصرف */}
            <div className="space-y-1">
              <label className="font-bold text-[var(--label)] text-[11px] block">
                نحوه مصرف
              </label>
              <input
                type="text"
                value={customMethod}
                onChange={e => setCustomMethod(e.target.value)}
                placeholder="نحوه مصرف مکمل را وارد کنید..."
                className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs focus:outline-none focus:border-purple-500"
              />
              <div className="flex items-center gap-1 overflow-x-auto pt-0.5 scrollbar-none snap-x">
                {QUICK_METHOD_PRESETS.slice(0, 3).map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCustomMethod(p)}
                    className="shrink-0 snap-start text-[9.5px] px-1.5 py-0.5 rounded bg-[var(--surface)] text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsAddingCustom(false)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs cursor-pointer shadow-xs"
            >
              ثبت مکمل سفارشی
            </button>
          </div>
        </form>
      )}
    </>
  )
}