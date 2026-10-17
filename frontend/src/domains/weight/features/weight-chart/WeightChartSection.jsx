import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { Segmented } from '../../../../components/ui/controls.jsx'
import LineChart from '../../../../components/charts/LineChart.jsx'
import Icon from '../../../../components/ui/Icon.jsx'

export default function WeightChartSection({
  chartPoints,
  targetW,
  range,
  setRange,
  displayUnit,
  isFa,
  goalProgressPct,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1 }}
      className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs mb-4"
    >
      {/* Chart Header Controls */}
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-extrabold m-0 text-[var(--label)]">
              {isFa ? 'منحنی و روند نوسانات وزنی' : 'Weight Trend Curve'}
            </h2>
            {goalProgressPct != null && (
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                {isFa ? `${toPersianDigits(goalProgressPct)}٪ تحقق هدف` : `${goalProgressPct}% achieved`}
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
            {isFa
              ? 'پایش پیوسته وزن روزانه و خط سیر وزن هدف'
              : 'Continuous daily weigh-ins tracking and target line'}
          </p>
        </div>

        {/* Timeframe Range Segmented Control */}
        <div className="flex items-center gap-1.5">
          <Segmented
            options={[
              { value: 30, label: isFa ? '۳۰ روز' : '30d' },
              { value: 90, label: isFa ? '۹۰ روز' : '90d' },
              { value: 180, label: isFa ? '۶ ماه' : '6m' },
              { value: 365, label: isFa ? '۱ سال' : '1y' },
              { value: 9999, label: isFa ? 'همه' : 'All' },
            ]}
            value={range}
            onChange={v => setRange(Number(v))}
            size="sm"
          />
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="w-full h-64 sm:h-72">
        {chartPoints.length > 0 ? (
          <LineChart
            data={chartPoints}
            target={targetW}
            unit={displayUnit}
            color="var(--accent)"
            targetColor="#F59E0B"
            height="100%"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 border border-dashed border-[var(--sep)] rounded-xl">
            <Icon name="scale" size={32} className="text-[var(--label-3)] mb-2" />
            <p className="text-sm font-bold text-[var(--label-2)] m-0">
              {isFa ? 'داده‌ای در این بازه زمانی یافت نشد' : 'No data in this timeframe'}
            </p>
            <p className="text-xs text-[var(--label-3)] mt-1 m-0">
              {isFa
                ? 'برای مشاهده نمودار، وزن روزانه خود را در روزهای متوالی ثبت کنید.'
                : 'Log your weight consistently to generate trends.'}
            </p>
          </div>
        )}
      </div>

      {/* Chart Legend Footer */}
      <div className="flex items-center justify-between text-xs text-[var(--label-3)] mt-3 pt-3 border-t border-[var(--sep)] flex-wrap gap-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)]" />
            <span>{isFa ? 'وزن ثبت‌شده' : 'Recorded Weight'}</span>
          </div>
          {targetW && (
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 bg-amber-500 border-dashed" />
              <span>{isFa ? 'خط وزن هدف' : 'Target Line'}</span>
            </div>
          )}
        </div>

        <div className="text-[11px]">
          {isFa
            ? `${toPersianDigits(chartPoints.length)} نقطه ثبت‌شده در نمودار`
            : `${chartPoints.length} points plotted`}
        </div>
      </div>
    </motion.div>
  )
}
