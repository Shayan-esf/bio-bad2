import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum, todayISO } from '@shared/lib/i18n/format.js'
import { shareReportText, simulatedPacing } from '@domains/nutrition/lib/nutrition/analytics.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import { NutritionInfoDialog } from '@domains/nutrition/index.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { Segmented } from '@shared/ui/controls.jsx'
import LineChart from '@shared/ui/charts/LineChart.jsx'
import { WaterTrackerCard } from '@domains/today/index.js'
import { useNutritionAnalytics } from './hooks/useNutritionAnalytics.js'
import AnalyticsWeekStrip from './analytics/WeekStrip.jsx'
import {
  MealDistributionCard, MacroPrecisionCard, FoodDiversityCard, WeightCorrelationCard,
} from './analytics/NutritionAnalyticsCards.jsx'

export default function NutritionAnalyticsView() {
  const nav = useNavigate()

  // Timeframe and Metric selectors for the chart
  const [timeframe, setTimeframe] = useState('7d') // '7d' | '14d' | '30d' | '90d'
  const [chartMetric, setChartMetric] = useState('kcal') // 'kcal' | 'macros' | 'protein_kg' | 'cumulative'
  const [selectedDayIdx, setSelectedDayIdx] = useState(null)
  const [copied, setCopied] = useState(false)
  const [simDeltaKcal, setSimDeltaKcal] = useState(0)
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const share = useShareCard()

  const {
    S, isFa, tdee, dailyRangeData, hasData, stats, chartConfig, mealDistribution,
    weightCorrelation, workoutFueling, hydration, foodDiversity, targets,
  } = useNutritionAnalytics({ timeframe, chartMetric })
  const { targetKcal, targetProtein, targetCarbs, targetFat } = targets

  // Copy share report
  const handleShareReport = () => {
    const summaryText = shareReportText({ isFa, timeframe, stats, targetKcal, hydration })

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(summaryText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const activeDay = selectedDayIdx !== null && dailyRangeData[selectedDayIdx] ? dailyRangeData[selectedDayIdx] : null

  // Simulated Pacing
  const { simulatedTarget, simulatedWeeklyFatLossKg } = simulatedPacing({
    avgKcal: stats.avgKcal, netBalance: stats.netBalance, simDeltaKcal, targetKcal, tdee,
  })

  const buildAnalyticsShareCard = () => {
    const num = n => (isFa ? toPersianDigits(fmtNum(Math.round(Number(n) || 0))) : fmtNum(Math.round(Number(n) || 0)))
    const points = (dailyRangeData || []).slice(-14).map((d, i) => ({ x: i, y: Math.round(d?.kcal || 0) }))
    return {
      kind: 'nutrition-analytics',
      scope: 'nutrition',
      statKey: 'nutrition-analytics',
      isFa,
      themeId: 'mint',
      eyebrow: isFa ? 'تحلیل تخصصی تغذیه' : 'Nutrition Analytics',
      title: isFa ? 'تراز انرژی و درشت‌مغذی‌ها' : 'Energy & Macro Balance',
      subtitle: isFa ? `بازه ${timeframe === '7d' ? '۷ روزه' : timeframe === '14d' ? '۱۴ روزه' : timeframe === '30d' ? '۳۰ روزه' : '۹۰ روزه'}` : `${timeframe} overview`,
      hero: {
        label: isFa ? 'میانگین کالری روزانه' : 'Daily avg calories',
        value: num(stats.avgKcal),
        unit: isFa ? 'کیلوکالری' : 'kcal',
        caption: isFa ? `هدف روزانه ${num(targetKcal)} کیلوکالری` : `Target ${fmtNum(Math.round(targetKcal))} kcal`,
        trend: stats.avgKcal > 0 ? 'up' : 'flat',
      },
      metrics: [
        { label: isFa ? 'پروتئین روزانه' : 'Daily protein', value: num(stats.avgProtein), sub: isFa ? 'گرم' : 'g', tone: 'success' },
        { label: isFa ? 'کربوهیدرات' : 'Carbs', value: num(stats.avgCarbs), sub: isFa ? 'گرم' : 'g', tone: 'accent' },
        { label: isFa ? 'پروتئین/کیلوگرم' : 'Protein/kg', value: isFa ? toPersianDigits(String(stats.proteinPerKg || 0)) : String(stats.proteinPerKg || 0), sub: 'g/kg', tone: 'info' },
      ],
      chart: points.length >= 2 ? { type: 'area', points, goal: targetKcal || null, unit: 'kcal', caption: isFa ? 'روند کالری روزانه' : 'Daily calorie trend' } : null,
      quote: isFa ? 'تغذیه دقیق سوخت اصلی ریکاوری، قدرت و ترکیب بدنی پایدار است.' : 'Consistent nutrition fuels recovery and lasting body composition.',
      hashtags: isFa ? ['#تحلیل_تغذیه', '#درشت_مغذی', '#بیوپاد'] : ['#NutritionAnalytics', '#BioPad'],
    }
  }

  return (
    <div className="flex flex-col gap-4 pb-20">
      {/* 1. Header with Info & Share Actions */}
      <PageHeader
        title={isFa ? 'تحلیل تخصصی تغذیه' : 'Nutrition Analytics'}
        subtitle={isFa ? 'پایش عمیق تراز انرژی، درشت‌مغذی‌ها و سوخت تمرین' : 'In-depth energy balance, macro targets, and athletic fueling'}
        icon="apple"
        iconColor="emerald"
        showBack={true}
        onBack={() => nav('/stats')}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی تحلیل تغذیه و درشت‌مغذی‌ها' : 'Nutrition analytics science guide'}
        onShare={() => share.open(buildAnalyticsShareCard())}
        shareTitle={isFa ? 'اشتراک‌گذاری گزارش تصویری تغذیه' : 'Share nutrition card'}
        actions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="iconbtn"
              onClick={handleShareReport}
              aria-label={isFa ? 'کپی متن گزارش' : 'Copy text report'}
              title={isFa ? 'کپی متن گزارش برای مربی' : 'Copy report text'}
            >
              <Icon name={copied ? 'check' : 'copy'} />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={() => nav('/diet-plan')}
              aria-label={isFa ? 'برنامه رژیم' : 'Diet Plan'}
              title={isFa ? 'تنظیم برنامه غذایی' : 'Diet Plan'}
            >
              <Icon name="apple" />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={() => nav('/calories')}
              aria-label={isFa ? 'کالری‌شمار' : 'Calories'}
              title={isFa ? 'کالری‌شمار روزانه' : 'Calories'}
            >
              <Icon name="plus" />
            </button>
          </div>
        }
      />

      {/* 2. Timeframe Tags (7D, 14D, 30D, 90D) */}
      <div className="my-0.5">
        <Segmented
          className="seg-range"
          value={timeframe}
          onChange={val => {
            setTimeframe(val)
            setSelectedDayIdx(null)
          }}
          options={[
            { value: '7d', label: isFa ? '۷ روز اخیر' : '7 Days' },
            { value: '14d', label: isFa ? '۱۴ روز' : '14 Days' },
            { value: '30d', label: isFa ? '۳۰ روز' : '30 Days' },
            { value: '90d', label: isFa ? 'فصلی (۹۰ روز)' : '90 Days' },
          ]}
        />
      </div>

      {/* 3. Hero Energy Balance Card */}
      <div className="card card-spec card-stress p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <CardIcon name="gauge" tone="emerald" size="md" />
            <div>
              <h3 className="text-base font-black text-[var(--label)] m-0">
                {isFa ? 'تراز انرژی و بودجه کالری' : 'Energy Balance & Budget'}
              </h3>
              <span className="text-xs text-[var(--label-2)]">
                {isFa
                  ? `میانگین عملکرد در بازه ${timeframe === '7d' ? '۷ روزه' : timeframe === '14d' ? '۱۴ روزه' : timeframe === '30d' ? 'یک‌ماهه' : 'سه‌ماهه'}`
                  : `Performance over ${timeframe}`}
              </span>
            </div>
          </div>

          <div className={`px-2.5 py-1 rounded-xl text-xs font-black ${stats.adherencePct >= 70 ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : stats.adherencePct >= 40 ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400' : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'}`}>
            {isFa ? `${toPersianDigits(stats.adherencePct)}٪ پایبندی` : `${stats.adherencePct}% adherence`}
          </div>
        </div>

        {/* Big Metric Display */}
        <div className="flex items-baseline justify-between py-2 border-b border-black/[0.04] dark:border-white/[0.05]">
          <div>
            <span className="text-3xl font-black text-[var(--label)] tracking-tight">
              {hasData ? (isFa ? toPersianDigits(fmtNum(stats.avgKcal)) : fmtNum(stats.avgKcal)) : '–'}
            </span>
            <span className="text-xs text-[var(--label-3)] font-semibold ms-1.5">
              / {isFa ? toPersianDigits(fmtNum(targetKcal)) : fmtNum(targetKcal)} {isFa ? 'کالری میانگین' : 'kcal/day'}
            </span>
          </div>

          <div className="text-end">
            <div
              className="text-lg font-black"
              style={{ color: stats.netBalance < -150 ? '#3B82F6' : stats.netBalance > 150 ? '#8B5CF6' : '#10B981' }}
            >
              {hasData
                ? (stats.netBalance > 0 ? '+' : '') + (isFa ? toPersianDigits(fmtNum(stats.netBalance)) : fmtNum(stats.netBalance)) + ' kcal'
                : '–'}
            </div>
            <div className="text-[11px] font-bold text-[var(--label-2)]">
              {stats.netBalance == null
                ? '--'
                : stats.netBalance < -150
                ? (isFa ? `کسری (~${toPersianDigits(Math.abs(stats.fatChangeKg))}kg چربی)` : `Deficit (~${Math.abs(stats.fatChangeKg)}kg fat)`)
                : stats.netBalance > 150
                ? (isFa ? `مازاد (~${toPersianDigits(stats.fatChangeKg)}kg وزن)` : `Surplus (~${stats.fatChangeKg}kg gain)`)
                : (isFa ? 'تثبیت دقیق وزن' : 'Maintenance')}
            </div>
          </div>
        </div>

        {/* 7-Day Day Strip (Visible in 7d Mode) */}
        {timeframe === '7d' && dailyRangeData.length === 7 && (
          <AnalyticsWeekStrip
            dailyRangeData={dailyRangeData}
            targetKcal={targetKcal}
            selectedDayIdx={selectedDayIdx}
            setSelectedDayIdx={setSelectedDayIdx}
            activeDay={activeDay}
            isFa={isFa}
          />
        )}
      </div>

      {/* 4. Advanced Interactive Analytics Chart Card */}
      <div className="card card-spec p-4">
        {/* Metric Selector Chips */}
        <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1 mb-2 no-scrollbar">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setChartMetric('kcal')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                chartMetric === 'kcal'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
              }`}
            >
              {isFa ? 'کالری و هدف' : 'Calories'}
            </button>
            <button
              type="button"
              onClick={() => setChartMetric('macros')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                chartMetric === 'macros'
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
              }`}
            >
              {isFa ? 'روند ماکروها' : 'Macros'}
            </button>
            <button
              type="button"
              onClick={() => setChartMetric('protein_kg')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                chartMetric === 'protein_kg'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
              }`}
            >
              {isFa ? 'پروتئین/وزن' : 'Protein g/kg'}
            </button>
            <button
              type="button"
              onClick={() => setChartMetric('cumulative')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                chartMetric === 'cumulative'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
              }`}
            >
              {isFa ? 'کسری تجمعی' : 'Net Shift'}
            </button>
          </div>
        </div>

        {/* Legend Row */}
        <div className="flex items-center justify-between text-[11px] text-[var(--label-3)] font-semibold my-1.5">
          {chartMetric === 'macros' ? (
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span>{isFa ? 'کربوهیدرات' : 'Carbs'}</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{isFa ? 'پروتئین' : 'Protein'}</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>{isFa ? 'چربی' : 'Fat'}</span>
              </span>
            </div>
          ) : chartMetric === 'protein_kg' ? (
            <div className="flex items-center gap-2">
              <span className="text-emerald-500 font-bold">{isFa ? 'دریافتی روزانه' : 'Intake'}</span>
              <span>·</span>
              <span className="text-amber-500">{isFa ? 'خط آستانه ۱.۶g/kg' : 'Target: 1.6 g/kg'}</span>
            </div>
          ) : chartMetric === 'cumulative' ? (
            <div className="flex items-center gap-2">
              <span className="text-purple-500 font-bold">{isFa ? 'تراز تجمعی کالری' : 'Cumulative Net'}</span>
              <span>·</span>
              <span>{isFa ? 'خط تراز صفر' : 'Baseline 0'}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-emerald-500 font-bold">{isFa ? 'کالری روزانه' : 'Daily kcal'}</span>
              <span>·</span>
              <span className="text-amber-500">{isFa ? `هدف: ${toPersianDigits(fmtNum(targetKcal))}` : `Goal: ${fmtNum(targetKcal)}`}</span>
            </div>
          )}

          <span>{isFa ? `بازه ${dailyRangeData.length} روزه` : `${dailyRangeData.length} days`}</span>
        </div>

        {/* Dynamic Chart */}
        <div className="chart mt-1">
          <LineChart
            points={chartConfig.points}
            series={chartConfig.series}
            goal={chartConfig.goal}
            unit={chartConfig.unit}
            color={chartConfig.color}
            h={125}
          />
        </div>
      </div>

      {/* 5. Meal Distribution & Chrononutrition */}
      {mealDistribution && (
        <MealDistributionCard mealDistribution={mealDistribution} isFa={isFa} />
      )}

      {/* 6. Macronutrient Precision Card */}
      <MacroPrecisionCard stats={stats} targetProtein={targetProtein} targetCarbs={targetCarbs} targetFat={targetFat} isFa={isFa} />

      {/* 7. Food Diversity, Fiber & Nutritional Quality Radar */}
      <FoodDiversityCard foodDiversity={foodDiversity} isFa={isFa} />

      {/* 8. Adaptive Metabolism & Weight Correlation */}
      {weightCorrelation && (
        <WeightCorrelationCard weightCorrelation={weightCorrelation} isFa={isFa} />
      )}

      {/* 8. Athletic Fueling: Workout vs Rest Days */}
      <div className="card card-spec p-4">
        <div className="flex items-center gap-2.5 mb-3">
          <CardIcon name="flame" tone="orange" size="md" />
          <div>
            <h3 className="text-base font-black text-[var(--label)] m-0">
              {isFa ? 'سوخت‌رسانی تمرین در برابر استراحت' : 'Training vs Rest Fueling'}
            </h3>
            <span className="text-xs text-[var(--label-2)]">
              {isFa ? 'تأمین کربوهیدرات در روزهای تمرین سنگین' : 'Comparing nutrition on workout days vs rest days'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 py-1">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-orange-600 dark:text-orange-400">
              {isFa ? 'روزهای تمرین' : 'Workout Days'} ({isFa ? toPersianDigits(workoutFueling.workoutCount) : workoutFueling.workoutCount})
            </span>
            <span className="text-lg font-black text-[var(--label)] mt-0.5">
              {workoutFueling.workoutAvgKcal != null ? `${toPersianDigits(fmtNum(workoutFueling.workoutAvgKcal))} kcal` : '–'}
            </span>
            <span className="text-[11px] text-[var(--label-3)]">
              {workoutFueling.workoutAvgCarbs != null ? `${toPersianDigits(workoutFueling.workoutAvgCarbs)}g کربوهیدرات` : '–'}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
              {isFa ? 'روزهای ریکاوری' : 'Rest Days'} ({isFa ? toPersianDigits(workoutFueling.restCount) : workoutFueling.restCount})
            </span>
            <span className="text-lg font-black text-[var(--label)] mt-0.5">
              {workoutFueling.restAvgKcal != null ? `${toPersianDigits(fmtNum(workoutFueling.restAvgKcal))} kcal` : '–'}
            </span>
            <span className="text-[11px] text-[var(--label-3)]">
              {workoutFueling.restAvgCarbs != null ? `${toPersianDigits(workoutFueling.restAvgCarbs)}g کربوهیدرات` : '–'}
            </span>
          </div>
        </div>
      </div>

      {/* 9. Hydration & Water Tracker Card (Synced with TodayView) */}
      <WaterTrackerCard
        S={S}
        today={todayISO()}
        avgLiters={hydration.avgLiters}
        timeframeLabel={
          timeframe === '7d'
            ? (isFa ? '۷ روزه' : '7d')
            : timeframe === '14d'
            ? (isFa ? '۱۴ روزه' : '14d')
            : timeframe === '30d'
            ? (isFa ? '۳۰ روزه' : '30d')
            : (isFa ? 'فصلی' : 'Season')
        }
        className="card card-spec blue"
        style={{ marginBottom: 0 }}
      />

      {/* 10. Interactive Pacing Simulator */}
      <div className="card card-spec p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Icon name="bolt" style={{ color: 'var(--accent, #3B82F6)' }} />
            <h3 className="text-sm font-black text-[var(--label)] m-0">
              {isFa ? 'شبیه‌ساز تغییر کسری و پیش‌بینی چربی‌سوزی' : 'Deficit & Fat Pacing Simulator'}
            </h3>
          </div>
        </div>

        <div className="flex items-center justify-between py-2">
          <div className="text-xs font-semibold text-[var(--label-2)]">
            {isFa ? 'تنظیم شبیه‌سازی بودجه روزانه:' : 'Simulate daily budget shift:'}
          </div>
          <div className="flex items-center gap-1">
            {[-300, 0, 300].map(delta => (
              <button
                key={delta}
                type="button"
                onClick={() => setSimDeltaKcal(delta)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all ${
                  simDeltaKcal === delta
                    ? 'bg-emerald-500 text-white'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                }`}
              >
                {delta === 0 ? (isFa ? 'فعلی' : 'Current') : delta > 0 ? `+${delta}` : delta}
              </button>
            ))}
          </div>
        </div>

        <div className="text-[11.5px] text-[var(--label-2)] pt-1 border-t border-black/[0.04] dark:border-white/[0.05]">
          {isFa
            ? `با بودجه ${toPersianDigits(fmtNum(simulatedTarget))} کالری، روند هفتگی شما حدود ${simulatedWeeklyFatLossKg <= 0 ? `${toPersianDigits(Math.abs(simulatedWeeklyFatLossKg))}kg چربی‌سوزی` : `${toPersianDigits(simulatedWeeklyFatLossKg)}kg افزایش وزن`} خواهد بود.`
            : `With ${fmtNum(simulatedTarget)} kcal, estimated weekly shift is ~${Math.abs(simulatedWeeklyFatLossKg)}kg.`}
        </div>
      </div>

      {/* 11. Actionable AI Coach Card */}
      <div className="card-spec-insight p-4 rounded-2xl">
        <Icon name="sparkles" style={{ fontSize: 16, color: 'var(--accent, #3B82F6)', flexShrink: 0, marginTop: 2 }} />
        <div className="flex flex-col gap-1 text-xs leading-relaxed text-[var(--label-2)]">
          <div className="font-bold text-[var(--label-1)] text-sm">
            {isFa ? 'بینش هوشمند مربی تغذیه' : 'Smart Nutrition Coach Advice'}
          </div>
          <div>
            {!hasData
              ? (isFa
                  ? 'با ثبت وعده‌ها در کالری‌شمار، سیستم تراز متابولیک و نحوه سوخت‌رسانی عضلانی شما را تحلیل می‌کند.'
                  : 'Start logging your meals to unlock actionable metabolic and macro coaching insights.')
              : stats.proteinPerKg < 1.6
              ? (isFa
                  ? `دریافت پروتئین شما (${toPersianDigits(stats.proteinPerKg)}g/kg) کمتر از هدف هایپرتروفی است. برای حفظ عضلات حین ریکاوری، افزایش پروتئین بعد از تمرین پیشنهاد می‌شود.`
                  : `Protein intake (${stats.proteinPerKg}g/kg) is below optimal muscle-building targets. Consider adding protein post-workout.`)
              : stats.netBalance < -600
              ? (isFa
                  ? `کسری کالری روزانه بیش از ۶۰۰ کالری است؛ کسری‌های خیلی سنگین می‌توانند ریکاوری را مختل کنند. کالری را به تدریج تعدیل کنید.`
                  : `Large daily deficit (>600 kcal) detected. Watch out for potential fatigue or strength loss.`)
              : (isFa
                  ? `تعادل درشت‌مغذی‌ها و ریتم مصرفی شما پایدار و عالی است. دریافت پروتئین کافی عضلات را در وضعیت آنابولیک نگه می‌دارد.`
                  : `Your nutrition habits and protein targets are on point. Keep up the high consistency.`)}
          </div>
        </div>
      </div>

      <NutritionInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />

      <ShareCardStudio {...share.studioProps} />
    </div>
  )
}
