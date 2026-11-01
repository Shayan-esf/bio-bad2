import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function NutritionTargetConfigCard({
  isFa,
  mode,
  setMode,
  onSaveTargets,
  currentWeight,
  ratio,
  setRatio,
  calculatedSmartProtein,
  manualProtein,
  setManualProtein,
  creatineTarget,
  setCreatineTarget,
}) {
  return (
    <div className="card p-5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs">
      <div className="flex items-center gap-2.5 mb-4">
        <CardIcon name="gear" tone="purple" size="md" />
        <div>
          <h3 className="m-0 text-[15px] font-bold text-[var(--label)]">
            {isFa ? 'نحوه محاسبه و اهداف روزانه' : 'Target Calculation'}
          </h3>
          <p className="m-0 text-[12px] text-[var(--label-2)]">
            {isFa ? 'تعیین مقدار هدف پروتئین و کراتین روزانه' : 'Set your daily goals'}
          </p>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--surface-2)] mb-4">
        <button
          type="button"
          onClick={() => { setMode('smart'); onSaveTargets(); }}
          className={`py-2 px-3 rounded-lg text-[12px] font-bold transition-all cursor-pointer ${
            mode === 'smart'
              ? 'bg-[var(--surface)] text-amber-500 shadow-xs'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          {isFa ? 'محاسبه هوشمند بر پایه وزن' : 'Smart (Weight-based)'}
        </button>
        <button
          type="button"
          onClick={() => { setMode('manual'); onSaveTargets(); }}
          className={`py-2 px-3 rounded-lg text-[12px] font-bold transition-all cursor-pointer ${
            mode === 'manual'
              ? 'bg-[var(--surface)] text-amber-500 shadow-xs'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          {isFa ? 'هدف عددی دستی' : 'Manual Target'}
        </button>
      </div>

      {/* Smart Mode Parameters */}
      {mode === 'smart' ? (
        <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 mb-4 flex flex-col gap-3">
          <div className="flex items-center justify-between text-[13px]">
            <span className="text-[var(--label-2)] font-medium">
              {isFa ? 'آخرین وزن ثبت‌شده:' : 'Current Bodyweight:'}
            </span>
            <span className="font-bold text-[var(--label)]">
              {currentWeight ? `${toPersianDigits(currentWeight)} ${isFa ? 'کیلوگرم' : 'kg'}` : (isFa ? 'ثبت‌نشده (پیش‌فرض ۸۰)' : 'None (default 80)')}
            </span>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1 text-[13px]">
              <span className="text-[var(--label-2)] font-medium">
                {isFa ? 'ضریب پروتئین به ازای هر کیلو وزن:' : 'Protein multiplier (g/kg):'}
              </span>
              <span className="font-bold text-amber-500 font-mono">
                {toPersianDigits(ratio)} {isFa ? 'گرم' : 'g'}
              </span>
            </div>
            <input
              type="range"
              min="1.2"
              max="3.0"
              step="0.1"
              value={ratio}
              onChange={e => { setRatio(parseFloat(e.target.value)); onSaveTargets(); }}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[var(--label-3)] mt-0.5">
              <span>{isFa ? '۱.۲ (حفظ)' : '1.2 (Maintenance)'}</span>
              <span>{isFa ? '۲.۰ (هایپرتروفی)' : '2.0 (Hypertrophy)'}</span>
              <span>{isFa ? '۳.۰ (کات شدید)' : '3.0 (Aggressive cut)'}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
            <span className="text-[12px] font-bold text-[var(--label)]">
              {isFa ? 'هدف محاسبه‌شده روزانه:' : 'Calculated Goal:'}
            </span>
            <span className="text-[16px] font-extrabold text-amber-500 font-mono">
              {toPersianDigits(calculatedSmartProtein)} {isFa ? 'گرم پروتئین' : 'g protein'}
            </span>
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 mb-4 flex flex-col gap-2">
          <label className="text-[13px] text-[var(--label-2)] font-medium">
            {isFa ? 'مقدار هدف پروتئین روزانه (گرم):' : 'Daily Protein Target (g):'}
          </label>
          <input
            type="number"
            value={manualProtein}
            onChange={e => { setManualProtein(e.target.value); onSaveTargets(); }}
            className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-black/10 dark:border-white/10 text-[14px] font-bold text-[var(--label)] outline-hidden focus:border-amber-500"
            placeholder="160"
          />
        </div>
      )}

      {/* Creatine Target Slider */}
      <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 mb-3">
        <div className="flex justify-between items-center mb-1 text-[13px]">
          <span className="text-[var(--label-2)] font-medium">
            {isFa ? 'هدف کراتین روزانه:' : 'Daily Creatine Target:'}
          </span>
          <span className="font-bold text-blue-500 font-mono">
            {toPersianDigits(creatineTarget)} {isFa ? 'گرم' : 'g'}
          </span>
        </div>
        <input
          type="range"
          min="3"
          max="10"
          step="1"
          value={creatineTarget}
          onChange={e => { setCreatineTarget(parseFloat(e.target.value)); onSaveTargets(); }}
          className="w-full accent-blue-500 cursor-pointer"
        />
      </div>
    </div>
  )
}
