// Card sections of the nutrition analytics screen, lifted verbatim from the view body.
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'

export function MealDistributionCard({ mealDistribution, isFa }) {
  return (
    <div className="card card-spec p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <CardIcon name="apple" tone="orange" size="md" />
          <div>
            <h3 className="text-base font-black text-[var(--label)] m-0">
              {isFa ? 'توزیع انرژی در وعده‌های روزانه' : 'Meal Energy Distribution'}
            </h3>
            <span className="text-xs text-[var(--label-2)]">
              {isFa ? 'سهم کالری و پروتئین در صبحانه، ناهار، شام و میان‌وعده' : 'Calorie and protein pacing throughout the day'}
            </span>
          </div>
        </div>

        <span className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold ${mealDistribution.mpsOptimized ? 'bg-emerald-500/15 text-emerald-600' : 'bg-amber-500/15 text-amber-600'}`}>
          {mealDistribution.mpsOptimized
            ? (isFa ? 'توزیع آنابولیک بهینه' : 'MPS Optimized')
            : (isFa ? 'تمرکز در یک وعده' : 'Unbalanced')}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2 py-2">
        <div className="flex flex-col">
          <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'صبحانه' : 'Breakfast'}</span>
          <span className="text-sm font-black text-[var(--label)] mt-0.5">
            {isFa ? toPersianDigits(mealDistribution.breakfast.kcal) : mealDistribution.breakfast.kcal}
            <span className="text-[10px] text-[var(--label-3)] font-normal ms-0.5">kcal</span>
          </span>
          <span className="text-[10px] text-[var(--label-3)] font-semibold mt-0.5">
            {isFa ? `${toPersianDigits(mealDistribution.breakfast.pct)}٪` : `${mealDistribution.breakfast.pct}%`}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'ناهار' : 'Lunch'}</span>
          <span className="text-sm font-black text-[var(--label)] mt-0.5">
            {isFa ? toPersianDigits(mealDistribution.lunch.kcal) : mealDistribution.lunch.kcal}
            <span className="text-[10px] text-[var(--label-3)] font-normal ms-0.5">kcal</span>
          </span>
          <span className="text-[10px] text-[var(--label-3)] font-semibold mt-0.5">
            {isFa ? `${toPersianDigits(mealDistribution.lunch.pct)}٪` : `${mealDistribution.lunch.pct}%`}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'شام' : 'Dinner'}</span>
          <span className="text-sm font-black text-[var(--label)] mt-0.5">
            {isFa ? toPersianDigits(mealDistribution.dinner.kcal) : mealDistribution.dinner.kcal}
            <span className="text-[10px] text-[var(--label-3)] font-normal ms-0.5">kcal</span>
          </span>
          <span className="text-[10px] text-[var(--label-3)] font-semibold mt-0.5">
            {isFa ? `${toPersianDigits(mealDistribution.dinner.pct)}٪` : `${mealDistribution.dinner.pct}%`}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'میان‌وعده' : 'Snacks'}</span>
          <span className="text-sm font-black text-[var(--label)] mt-0.5">
            {isFa ? toPersianDigits(mealDistribution.snack.kcal) : mealDistribution.snack.kcal}
            <span className="text-[10px] text-[var(--label-3)] font-normal ms-0.5">kcal</span>
          </span>
          <span className="text-[10px] text-[var(--label-3)] font-semibold mt-0.5">
            {isFa ? `${toPersianDigits(mealDistribution.snack.pct)}٪` : `${mealDistribution.snack.pct}%`}
          </span>
        </div>
      </div>

      <div className="h-2 rounded-full overflow-hidden flex w-full bg-black/10 dark:bg-white/10 mt-1">
        <div style={{ width: `${mealDistribution.breakfast.pct}%`, backgroundColor: '#F59E0B' }} title="Breakfast" />
        <div style={{ width: `${mealDistribution.lunch.pct}%`, backgroundColor: '#10B981' }} title="Lunch" />
        <div style={{ width: `${mealDistribution.dinner.pct}%`, backgroundColor: '#3B82F6' }} title="Dinner" />
        <div style={{ width: `${mealDistribution.snack.pct}%`, backgroundColor: '#8B5CF6' }} title="Snacks" />
      </div>
    </div>
  )
}

export function MacroPrecisionCard({ stats, targetProtein, targetCarbs, targetFat, isFa }) {
  return (
    <div className="card card-spec p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <CardIcon name="dumbbell" tone="blue" size="md" />
          <div>
            <h3 className="text-base font-black text-[var(--label)] m-0">
              {isFa ? 'درشت‌مغذی‌ها و هایپرتروفی' : 'Macronutrient Precision'}
            </h3>
            <span className="text-xs text-[var(--label-2)]">
              {isFa ? 'تفکیک دقیق پروتئین، کربوهیدرات و چربی بر اساس وزن بدن' : 'Targeted macros calibrated to your bodyweight'}
            </span>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-xl text-xs font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          {stats.proteinPerKg >= 1.6
            ? (isFa ? 'آنابولیک بهینه' : 'Optimal Anabolic')
            : (isFa ? 'زیر هدف' : 'Below Target')}
        </span>
      </div>

      <div className="flex items-baseline justify-between py-2 border-b border-black/[0.04] dark:border-white/[0.05]">
        <div>
          <span className="text-2xl font-black text-[var(--label)]">
            {isFa ? `${toPersianDigits(stats.proteinPerKg)} g/kg` : `${stats.proteinPerKg} g/kg`}
          </span>
          <span className="text-xs text-[var(--label-3)] ms-2">
            {isFa ? `(هدف بهینه: ۱.۶ - ۲.۲)` : `(Goal: 1.6 - 2.2)`}
          </span>
        </div>
        <div className="text-xs font-black text-[var(--label-1)]">
          {isFa ? `${toPersianDigits(stats.avgProtein)}g / ${toPersianDigits(targetProtein)}g` : `${stats.avgProtein}g / ${targetProtein}g`}
        </div>
      </div>

      <div className="flex flex-col gap-2.5 mt-3">
        <div>
          <div className="flex items-center justify-between text-xs font-bold mb-1">
            <span className="flex items-center gap-1.5 text-blue-500">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              {isFa ? 'کربوهیدرات (سوخت گلیکوژن)' : 'Carbohydrates'}
            </span>
            <span className="text-[var(--label-2)]">
              {isFa ? `${toPersianDigits(stats.avgCarbs)}g / ${toPersianDigits(targetCarbs)}g` : `${stats.avgCarbs}g / ${targetCarbs}g`}
              <span className="text-[10px] text-[var(--label-3)] ms-1">({stats.carbPct}%)</span>
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, targetCarbs > 0 ? (stats.avgCarbs / targetCarbs) * 100 : 50)}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-bold mb-1">
            <span className="flex items-center gap-1.5 text-emerald-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              {isFa ? 'پروتئین (ترمیم عضلانی)' : 'Protein'}
            </span>
            <span className="text-[var(--label-2)]">
              {isFa ? `${toPersianDigits(stats.avgProtein)}g / ${toPersianDigits(targetProtein)}g` : `${stats.avgProtein}g / ${targetProtein}g`}
              <span className="text-[10px] text-[var(--label-3)] ms-1">({stats.proteinPct}%)</span>
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, targetProtein > 0 ? (stats.avgProtein / targetProtein) * 100 : 50)}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-bold mb-1">
            <span className="flex items-center gap-1.5 text-amber-500">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              {isFa ? 'چربی سالم (هورمونی)' : 'Healthy Fats'}
            </span>
            <span className="text-[var(--label-2)]">
              {isFa ? `${toPersianDigits(stats.avgFat)}g / ${toPersianDigits(targetFat)}g` : `${stats.avgFat}g / ${targetFat}g`}
              <span className="text-[10px] text-[var(--label-3)] ms-1">({stats.fatPct}%)</span>
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, targetFat > 0 ? (stats.avgFat / targetFat) * 100 : 50)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-3.5">
        <div className="h-2 rounded-full overflow-hidden flex w-full bg-black/10 dark:bg-white/10">
          <div style={{ width: `${stats.carbPct}%`, backgroundColor: '#3B82F6' }} />
          <div style={{ width: `${stats.proteinPct}%`, backgroundColor: '#10B981' }} />
          <div style={{ width: `${stats.fatPct}%`, backgroundColor: '#F59E0B' }} />
        </div>
      </div>
    </div>
  )
}

export function FoodDiversityCard({ foodDiversity, isFa }) {
  return (
    <div className="card card-spec p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <CardIcon name="sparkles" tone="purple" size="md" />
          <div>
            <h3 className="text-base font-black text-[var(--label)] m-0">
              {isFa ? 'تنوع غذایی و غنای میکروبیوم' : 'Food Diversity & Quality'}
            </h3>
            <span className="text-xs text-[var(--label-2)]">
              {isFa ? 'پایش تنوع ۵ گروه اصلی غذایی و دریافت فیبر' : 'Diversity score across 5 primary food groups'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-black bg-purple-500/15 text-purple-600 dark:text-purple-400">
          <span>{toPersianDigits(foodDiversity.score)}/۱۰</span>
          <span className="text-[10px] font-normal">{isFa ? 'امتیاز' : 'Score'}</span>
        </div>
      </div>

      {/* Top Summary Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 py-2 border-b border-black/[0.04] dark:border-white/[0.05]">
        <div className="p-2.5 rounded-2xl bg-[var(--surface-2)]">
          <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'پوشش گروه‌ها' : 'Groups Covered'}</span>
          <div className="text-lg font-black text-[var(--label)] mt-0.5">
            {toPersianDigits(foodDiversity.activeGroupsCount)} / {toPersianDigits(foodDiversity.totalGroups)}
          </div>
          <span className="text-[10px] text-[var(--label-3)]">{isFa ? 'گروه غذایی فعال' : 'Active food groups'}</span>
        </div>

        <div className="p-2.5 rounded-2xl bg-[var(--surface-2)]">
          <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'غذاهای مجزا' : 'Unique Foods'}</span>
          <div className="text-lg font-black text-[var(--label)] mt-0.5">
            {toPersianDigits(foodDiversity.uniqueCount)}
          </div>
          <span className="text-[10px] text-[var(--label-3)]">{isFa ? 'منبع غذایی مختلف' : 'Distinct food sources'}</span>
        </div>

        <div className="p-2.5 rounded-2xl bg-[var(--surface-2)] col-span-2 sm:col-span-1">
          <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'میانگین فیبر روزانه' : 'Avg Daily Fiber'}</span>
          <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
            {toPersianDigits(foodDiversity.avgDailyFiber)} g
          </div>
          <span className="text-[10px] text-[var(--label-3)]">{isFa ? 'هدف بهینه: ۲۵-۳۵g' : 'Optimal: 25-35g'}</span>
        </div>
      </div>

      {/* 5-Group Pills */}
      <div className="mt-3">
        <div className="text-xs font-bold text-[var(--label-2)] mb-2">
          {isFa ? 'پوشش سبد غذایی در این بازه:' : 'Food basket coverage:'}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {Object.entries(foodDiversity.groups).map(([key, grp]) => {
            const active = grp.count > 0
            return (
              <div
                key={key}
                className={`p-2 rounded-xl border flex items-center gap-2 text-xs transition-colors ${
                  active
                    ? 'bg-purple-500/[0.06] border-purple-500/20 text-[var(--label)]'
                    : 'bg-black/[0.02] dark:bg-white/[0.02] border-transparent text-[var(--label-3)] opacity-60'
                }`}
              >
                <span className="text-base">{grp.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold truncate text-[11px]">{isFa ? grp.labelFa : key}</div>
                  <div className="text-[9.5px] opacity-75">
                    {active ? (isFa ? `${toPersianDigits(grp.count)} ثبت` : `${grp.count} logs`) : (isFa ? 'بدون ثبت' : 'No logs')}
                  </div>
                </div>
                {active && <span className="text-emerald-500 font-black text-xs">✓</span>}
              </div>
            )
          })}
        </div>
      </div>

      {/* Status Insight Banner */}
      <div className="mt-3 p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/15 text-[11.5px] leading-relaxed text-purple-900 dark:text-purple-200 font-medium">
        💡 {isFa ? foodDiversity.statusFa : foodDiversity.statusEn}
      </div>
    </div>
  )
}

export function WeightCorrelationCard({ weightCorrelation, isFa }) {
  return (
    <div className="card card-spec p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2.5">
          <CardIcon name="scale" tone="purple" size="md" />
          <div>
            <h3 className="text-base font-black text-[var(--label)] m-0">
              {isFa ? 'همبستگی کالری با وزن و TDEE تطبیقی' : 'Adaptive TDEE & Weight Drift'}
            </h3>
            <span className="text-xs text-[var(--label-2)]">
              {isFa ? `برآورد سرعت واقعی متابولیسم بر اساس تغییر وزن در ${toPersianDigits(weightCorrelation.daysElapsed)} روز اخیر` : `Empirical expenditure over last ${weightCorrelation.daysElapsed} days`}
            </span>
          </div>
        </div>

        <span className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold ${weightCorrelation.isMetabolismHealthy ? 'bg-emerald-500/15 text-emerald-600' : 'bg-blue-500/15 text-blue-600'}`}>
          {weightCorrelation.isMetabolismHealthy ? (isFa ? 'متابولیسم پایدار' : 'Healthy') : (isFa ? 'تطبیق متابولیک' : 'Adapted')}
        </span>
      </div>

      <div className="flex items-baseline justify-between py-2 border-b border-black/[0.04] dark:border-white/[0.05]">
        <div>
          <span className="text-2xl font-black text-[var(--label)]">
            {isFa ? toPersianDigits(fmtNum(weightCorrelation.empiricalTDEE)) : fmtNum(weightCorrelation.empiricalTDEE)}
          </span>
          <span className="text-xs text-[var(--label-3)] ms-1.5 font-semibold">
            {isFa ? 'کالری مصرف واقعی/روز' : 'empirical TDEE'}
          </span>
        </div>

        <div className="text-end">
          <span className="text-sm font-bold text-[var(--label)]">
            {weightCorrelation.actualDeltaKg > 0 ? `+${weightCorrelation.actualDeltaKg}` : weightCorrelation.actualDeltaKg} kg
          </span>
          <span className="text-[11px] text-[var(--label-3)] ms-1">
            {isFa ? 'تغییر وزن وزن‌کشی' : 'scale delta'}
          </span>
        </div>
      </div>

      <div className="text-[11.5px] text-[var(--label-2)] leading-relaxed mt-2.5">
        {isFa
          ? `TDEE تجربی شما بر مبنای دریافت واقعی و نوسان ترازو حدود ${toPersianDigits(fmtNum(weightCorrelation.empiricalTDEE))} کالری است (${weightCorrelation.tdeeDelta >= 0 ? `${toPersianDigits(weightCorrelation.tdeeDelta)}+ بالاتر از فرمول` : `${toPersianDigits(Math.abs(weightCorrelation.tdeeDelta))} کمتر از فرمول`}).`
          : `Your empirical TDEE is ~${fmtNum(weightCorrelation.empiricalTDEE)} kcal based on scale weight drift.`}
      </div>
    </div>
  )
}
