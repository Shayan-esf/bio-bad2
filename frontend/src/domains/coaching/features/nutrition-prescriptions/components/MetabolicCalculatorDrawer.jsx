import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { ACTIVITY_LEVELS, CALORIE_GOALS } from '../constants/prescription-constants.js'

export default function MetabolicCalculatorDrawer({
  onSyncBiometrics,
  calcFormula,
  setCalcFormula,
  calcWeight,
  setCalcWeight,
  calcHeight,
  setCalcHeight,
  calcAge,
  setCalcAge,
  calcGender,
  setCalcGender,
  calcActivity,
  setCalcActivity,
  calcGoal,
  setCalcGoal,
  metabolicResults,
  onApplyResults,
}) {
  return (
    <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/25 space-y-3 text-xs">
      <div className="flex items-center justify-between border-b border-purple-500/20 pb-2.5 flex-wrap gap-2">
        <div className="font-extrabold text-purple-800 dark:text-purple-300 flex items-center gap-1.5">
          <Icon name="activity" size={15} />
          <span>فرمول متابولیک علمی (Mifflin-St Jeor & Katch-McArdle)</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onSyncBiometrics}
            className="px-2 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-700 dark:text-purple-300 text-[11px] font-bold cursor-pointer transition-colors flex items-center gap-1"
          >
            <Icon name="refreshCw" size={11} />
            <span>همگام با بیومتریک پرونده</span>
          </button>

          <div className="flex items-center gap-1 bg-[var(--surface)] p-1 rounded-xl border border-[var(--sep)] text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setCalcFormula('mifflin')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${
                calcFormula === 'mifflin' ? 'bg-purple-600 text-white' : 'text-[var(--label-2)]'
              }`}
            >
              Mifflin-St Jeor
            </button>
            <button
              type="button"
              onClick={() => setCalcFormula('katch')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${
                calcFormula === 'katch' ? 'bg-purple-600 text-white' : 'text-[var(--label-2)]'
              }`}
            >
              Katch-McArdle (LBM)
            </button>
          </div>
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
        <div>
          <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">وزن (kg):</label>
          <input
            type="number"
            value={calcWeight}
            onChange={e => setCalcWeight(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-bold text-[var(--label)] text-center text-xs"
          />
        </div>

        <div>
          <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">قد (cm):</label>
          <input
            type="number"
            value={calcHeight}
            onChange={e => setCalcHeight(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-bold text-[var(--label)] text-center text-xs"
          />
        </div>

        <div>
          <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">سن (سال):</label>
          <input
            type="number"
            value={calcAge}
            onChange={e => setCalcAge(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] font-mono font-bold text-[var(--label)] text-center text-xs"
          />
        </div>

        <div>
          <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">جنسیت:</label>
          <select
            value={calcGender}
            onChange={e => setCalcGender(e.target.value)}
            className="w-full px-2 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs font-bold"
          >
            <option value="">انتخاب کنید</option>
            <option value="male">مرد</option>
            <option value="female">زن</option>
          </select>
        </div>

        <div>
          <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">سطح فعالیت:</label>
          <select
            value={calcActivity}
            onChange={e => setCalcActivity(e.target.value)}
            className="w-full px-2 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs font-bold"
          >
            {ACTIVITY_LEVELS.map(a => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">استراتژی هدف:</label>
          <select
            value={calcGoal}
            onChange={e => setCalcGoal(e.target.value)}
            className="w-full px-2 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs font-bold"
          >
            {CALORIE_GOALS.map(g => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results bar */}
      <div className="flex items-center justify-between bg-[var(--surface)] p-2.5 rounded-xl border border-purple-500/20 flex-wrap gap-2">
        <div className="flex items-center gap-4 flex-wrap">
          <div>
            <span className="text-[10px] text-[var(--label-3)]">متابولیسم پایه (BMR):</span>
            <span className="font-mono font-black text-sm text-[var(--label)] ms-1.5">
              {metabolicResults?.bmr == null ? '\u2014' : toPersianDigits(metabolicResults.bmr)} kcal
            </span>
          </div>
          <div>
            <span className="text-[10px] text-[var(--label-3)]">کالری نگهداری (TDEE):</span>
            <span className="font-mono font-black text-sm text-[var(--label)] ms-1.5">
              {metabolicResults?.tdee == null ? '\u2014' : toPersianDigits(metabolicResults.tdee)} kcal
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-emerald-600">کالری هدف محاسبه‌شده:</span>
            <span className="font-mono font-black text-sm text-emerald-600 ms-1.5">
              {metabolicResults?.targetKcal == null ? '\u2014' : toPersianDigits(metabolicResults.targetKcal)} kcal
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onApplyResults}
          disabled={!metabolicResults}
          className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs cursor-pointer shadow-xs"
        >
          اعمال این کالری به عنوان تارگت رژیم
        </button>
      </div>
    </div>
  )
}
