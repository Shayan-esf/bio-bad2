import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { bwSheet, goalSheet, confirmSheet, bwDeltaColor } from '../../sheets.jsx'
import { fmtNum, fmtDate, weekStartOf, todayISO } from '../../lib/i18n/format.js'
import { t } from '../../lib/i18n/i18n.js'
import { toPersianDigits, isFaLang } from '../../lib/i18n/persian-date.js'
import { weeklyWeights } from '../../lib/history/bodyweight.js'
import LineChart from '../../components/charts/LineChart.jsx'
import Icon from '../../components/ui/Icon.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { Segmented } from '../../components/ui/controls.jsx'
import AchievementBadgesCard from '../../components/badges/AchievementBadgesCard.jsx'
import { evaluateWeightBadges } from '../../lib/badges/badges-model.js'
import WeightShareDialog from './dialogs/WeightShareDialog.jsx'
import WeightInfoDialog from './dialogs/WeightInfoDialog.jsx'

export default function WeightTrend() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = isFaLang()
  const unit = S?.unit || 'kg'
  const displayUnit = isFa ? (unit === 'kg' ? 'ک‌گ' : unit) : unit
  const list = S?.bodyweight || []
  const hasData = list.length > 0
  const targetW = S?.targetW ? Number(S.targetW) : null
  const today = todayISO()

  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  // Time-frame filter: 30, 90, 180, 365, 'all'
  const [range, setRange] = useState(90)

  // Latest and Previous entries
  const latest = hasData ? list[list.length - 1] : null
  const prev = list.length > 1 ? list[list.length - 2] : null
  const deltaLast = latest && prev ? Math.round((latest.w - prev.w) * 10) / 10 : null
  const isLoggedToday = latest?.d === today

  // Total delta from starting weight
  const first = hasData ? list[0] : null
  const totalDelta = latest && first && list.length > 1 ? Math.round((latest.w - first.w) * 10) / 10 : null

  // Distance to goal
  const goalDelta = targetW && latest ? Math.round((latest.w - targetW) * 10) / 10 : null
  const goalProgressPct = targetW && first && first.w !== targetW
    ? Math.min(100, Math.max(0, Math.round(((first.w - latest.w) / (first.w - targetW)) * 100)))
    : null

  // Weekly rolling averages
  const ws = weekStartOf(S)
  const weeks = useMemo(() => weeklyWeights(list, ws), [list, ws])
  const latestWeekAvg = weeks.length > 0 ? Math.round(weeks[0].avg * 10) / 10 : null
  const prevWeekAvg = weeks.length > 1 ? Math.round(weeks[1].avg * 10) / 10 : null
  const weekDelta = latestWeekAvg != null && prevWeekAvg != null ? Math.round((latestWeekAvg - prevWeekAvg) * 10) / 10 : null

  const weightBadgeScopes = useMemo(() => evaluateWeightBadges(S), [S])

  // Filtered dataset according to active timeframe
  const filteredList = useMemo(() => {
    if (range === 'all') return list
    const cutoff = Date.now() - range * 86400000
    const filtered = list.filter(b => {
      const ts = b.t || new Date(b.d + 'T12:00:00').getTime()
      return ts >= cutoff
    })
    return filtered.length > 0 ? filtered : list
  }, [list, range])

  // Chart data points
  const chartPoints = useMemo(() => {
    if (!filteredList.length) return []
    const pts = filteredList.map(b => ({
      t: b.t || new Date(b.d + 'T12:00:00').getTime(),
      y: Number(b.w),
      d: b.d,
      note: `${isFa ? toPersianDigits(fmtNum(b.w)) : fmtNum(b.w)} ${displayUnit}`,
    }))
    return pts.sort((a, b) => a.t - b.t)
  }, [filteredList, displayUnit, isFa])

  // Weight entry deletion
  const deleteEntry = entryDate => {
    update(s => {
      s.bodyweight = (s.bodyweight || []).filter(x => x.d !== entryDate)
    })
  }

  const confirmDelete = b => {
    confirmSheet({
      title: isFa ? 'حذف رکورد وزن؟' : t('Delete weigh-in?'),
      message: `${fmtDate(b.d, true)} · ${isFa ? toPersianDigits(fmtNum(b.w)) : fmtNum(b.w)} ${displayUnit}`,
      confirmText: isFa ? 'حذف رکورد' : t('Delete'),
      danger: true,
      onConfirm: () => deleteEntry(b.d),
    })
  }

  // Rate of change analysis
  const rateAnalysis = useMemo(() => {
    if (!weeks || weeks.length < 2) return null
    const recentWeeks = weeks.slice(0, 4)
    const validDeltas = recentWeeks.map(w => w.delta).filter(d => d != null && Number.isFinite(d))
    if (!validDeltas.length) return null
    const avgDelta = validDeltas.reduce((acc, d) => acc + d, 0) / validDeltas.length
    const rounded = Math.round(avgDelta * 10) / 10
    return {
      avgWeeklyDelta: rounded,
      isLoss: rounded < 0,
      isGain: rounded > 0,
      isStable: rounded === 0,
    }
  }, [weeks])

  return (
    <div className="narrow pb-12">
      {/* 1. Header with Back Button and Quick Actions */}
      <PageHeader
        title={isFa ? 'روند و تغییرات وزن بدن' : t('Body weight')}
        subtitle={isFa
          ? 'پایش نوسانات وزنی و میانگین هفتگی'
          : t('Track weight changes and weekly averages')}
        icon="scale"
        iconColor="peach"
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/stats'))}
        onShare={() => setShowShareDialog(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری کارنامه وزن' : 'Share weight trend'}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی وزن و متابولیسم' : 'Weight science guide'}
      />

      {/* 2. Fourfold Analytics Summary Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {/* Card 1: Current Weight */}
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="metric-stat-card blue"
        >
          <div className="metric-stat-top">
            <div className="metric-stat-icon-wrap blue">
              <Icon name="scale" />
            </div>
            <span className="metric-stat-badge">
              {isLoggedToday ? (isFa ? 'امروز' : t('Today')) : (isFa ? 'آخرین ثبت' : t('Latest'))}
            </span>
          </div>
          <div className="metric-stat-body">
            <div className="metric-stat-val-row">
              <span className="metric-stat-num">
                {latest ? (isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)) : '–'}
              </span>
              <span className="metric-stat-unit">{displayUnit}</span>
            </div>
            <span className="metric-stat-lbl">
              {latest ? fmtDate(latest.d) : (isFa ? 'بدون وزن ثبت‌شده' : t('No data'))}
            </span>
          </div>
        </motion.div>

        {/* Card 2: 7-Day Rolling Average */}
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="metric-stat-card green"
        >
          <div className="metric-stat-top">
            <div className="metric-stat-icon-wrap green">
              <Icon name="chart" />
            </div>
            <span className="metric-stat-badge">
              {weekDelta != null ? (
                <span dir="ltr">
                  {weekDelta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(weekDelta)) : fmtNum(weekDelta)}
                </span>
              ) : (isFa ? 'متحرک' : t('Average'))}
            </span>
          </div>
          <div className="metric-stat-body">
            <div className="metric-stat-val-row">
              <span className="metric-stat-num">
                {latestWeekAvg ? (isFa ? toPersianDigits(fmtNum(latestWeekAvg)) : fmtNum(latestWeekAvg)) : '–'}
              </span>
              <span className="metric-stat-unit">{displayUnit}</span>
            </div>
            <span className="metric-stat-lbl">{isFa ? 'میانگین ۷ روزه' : t('7-day avg')}</span>
          </div>
        </motion.div>

        {/* Card 3: Target Goal */}
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="metric-stat-card orange cursor-pointer group"
          onClick={() => goalSheet()}
          title={isFa ? 'تنظیم وزن هدف' : t('Goal')}
        >
          <div className="metric-stat-top">
            <div className="metric-stat-icon-wrap orange">
              <Icon name="target" />
            </div>
            <span className="metric-stat-badge flex items-center gap-1">
              {targetW && goalDelta != null ? (
                <span dir="ltr">
                  {goalDelta > 0 ? '-' : '+'}{isFa ? toPersianDigits(fmtNum(Math.abs(goalDelta))) : fmtNum(Math.abs(goalDelta))}
                </span>
              ) : (isFa ? 'تنظیم' : t('Set'))}
              <Icon name="pencil" style={{ fontSize: 9 }} className="opacity-70 group-hover:opacity-100 transition-opacity" />
            </span>
          </div>
          <div className="metric-stat-body">
            <div className="metric-stat-val-row">
              <span className="metric-stat-num">
                {targetW ? (isFa ? toPersianDigits(fmtNum(targetW)) : fmtNum(targetW)) : '–'}
              </span>
              <span className="metric-stat-unit">{displayUnit}</span>
            </div>
            <span className="metric-stat-lbl">
              {targetW ? (isFa ? 'وزن هدف' : t('Target')) : (isFa ? 'تعیین هدف وزن' : t('Set target'))}
            </span>
          </div>
        </motion.div>

        {/* Card 4: Total Net Change */}
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="metric-stat-card purple"
        >
          <div className="metric-stat-top">
            <div className="metric-stat-icon-wrap purple">
              <Icon name="flame" />
            </div>
            <span className="metric-stat-badge">
              {isFa ? `${toPersianDigits(list.length)} ثبت` : `${list.length} logged`}
            </span>
          </div>
          <div className="metric-stat-body">
            <div className="metric-stat-val-row">
              <span className="metric-stat-num">
                {totalDelta != null ? (
                  <span dir="ltr">
                    {totalDelta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(totalDelta)) : fmtNum(totalDelta)}
                  </span>
                ) : '–'}
              </span>
              <span className="metric-stat-unit">{displayUnit}</span>
            </div>
            <span className="metric-stat-lbl">{isFa ? 'کل تغییر از ابتدا' : t('Total change')}</span>
          </div>
        </motion.div>
      </div>

      {/* 3. Action Buttons Bar */}
      <div className="flex items-center gap-2.5 mb-4">
        {/* Primary Action: Log Body Weight */}
        <button
          type="button"
          onClick={() => bwSheet()}
          className="flex-1 h-12 px-5 rounded-2xl font-black text-xs sm:text-sm bg-[#0a090a] dark:bg-white text-white dark:text-[#0a090a] shadow-sm active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap border-0"
        >
          <Icon name="plus" style={{ fontSize: 16 }} />
          <span>{isFa ? (isLoggedToday ? 'ویرایش وزن امروز' : 'ثبت وزن جدید') : t('Log weight')}</span>
        </button>

        {/* Secondary Action: Target Goal */}
        <button
          type="button"
          onClick={() => goalSheet()}
          className="h-12 px-4 rounded-2xl font-bold text-xs sm:text-sm bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] border border-[var(--sep)] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Icon name="target" style={{ fontSize: 15 }} />
          <span>{targetW != null ? (isFa ? 'هدف' : t('Goal')) : isFa ? 'تعیین هدف' : t('Set goal')}</span>
        </button>
      </div>

      {/* Achievement Badges Card */}
      {weightBadgeScopes.length > 0 && (
        <div className="mb-4">
          <AchievementBadgesCard
            title={isFa ? 'نشان‌های وزن و ترکیب بدنی' : 'Weight & Body Badges'}
            scopes={weightBadgeScopes}
            accent="#F97316"
            unitLabel={isFa ? 'نشان' : 'Badge'}
          />
        </div>
      )}

      {/* 4. High-Definition Interactive Chart Section */}
      <div className="card peach p-4 sm:p-5 mb-4">
        <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
          <div>
            <h2 className="text-base font-extrabold m-0 text-[var(--label)] flex items-center gap-2">
              <span>{isFa ? 'نمودار روند نوسانات وزنی' : t('Weight curve')}</span>
              {goalProgressPct != null && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  {isFa ? `${toPersianDigits(goalProgressPct)}٪ تا هدف` : `${goalProgressPct}% to goal`}
                </span>
              )}
            </h2>
            <div className="text-xs text-[var(--label-3)] mt-0.5">
              {isFa
                ? 'پایش نوسانات روزانه آب با بررسی خطوط میانگین و نقاط هدف'
                : t('Interactive curve with goal reference and timeline filters')}
            </div>
          </div>

          {/* Timeframe Selector */}
          <div className="w-full sm:w-auto">
            <Segmented
              options={[
                { value: 30, label: isFa ? '۱ ماه' : '30d' },
                { value: 90, label: isFa ? '۳ ماه' : '90d' },
                { value: 180, label: isFa ? '۶ ماه' : '180d' },
                { value: 365, label: isFa ? '۱ سال' : '1y' },
                { value: 'all', label: isFa ? 'همه' : t('All') },
              ]}
              value={range}
              onChange={setRange}
            />
          </div>
        </div>

        {/* Chart View */}
        {chartPoints.length > 0 ? (
          <div className="chart" style={{ height: 180, position: 'relative' }}>
            <LineChart
              points={chartPoints}
              h={180}
              unit={displayUnit}
              goal={targetW}
              color="var(--peach, #f97316)"
            />
          </div>
        ) : (
          <div className="empty" style={{ padding: '36px 0' }}>
            <div className="ico"><Icon name="scale" /></div>
            <div>{isFa ? 'هنوز وزنی ثبت نشده است؛ وزن ناشتای خود را ثبت کنید.' : t('No weigh-ins yet. Log your weight to start the curve.')}</div>
          </div>
        )}
      </div>

      {/* 5. Scientific Insight & Rate Analysis Banner */}
      {hasData && (
        <div className="card-spec-insight mb-4 p-3.5 sm:p-4 rounded-2xl bg-[var(--surface-2)]/80 border border-[var(--sep)] flex items-start gap-3">
          <div className="w-7 h-7 rounded-xl bg-amber-500/10 text-amber-500 dark:text-amber-400 flex items-center justify-center flex-none mt-0.5">
            <span className="text-sm font-black leading-none">✦</span>
          </div>
          <div className="text-xs text-[var(--label-2)] leading-relaxed flex-1">
            {targetW && goalDelta != null ? (
              goalDelta === 0 ? (
                <span>{isFa ? 'تبریک! وزن هدف شما کاملاً محقق شده است. تمرکز خود را بر تثبیت و ترکیب بدنی بگذارید.' : t('Target weight achieved!')}</span>
              ) : goalDelta > 0 ? (
                <span>
                  {isFa
                    ? `شما ${toPersianDigits(fmtNum(goalDelta))} ${displayUnit} بالاتر از وزن هدف هستید. کاهش تدریجی ۰٫۵ تا ۱ درصد وزن بدن در هفته برای حفظ حداکثری توده عضلانی توصیه می‌شود.`
                    : `${fmtNum(goalDelta)} ${displayUnit} above target weight. Recommended loss rate is 0.5-1% body weight per week.`}
                </span>
              ) : (
                <span>
                  {isFa
                    ? `شما ${toPersianDigits(fmtNum(Math.abs(goalDelta)))} ${displayUnit} تا وزن هدف فاصله دارید. افزایش کنترل‌شده ۲۰۰ تا ۳۰۰ گرم در هفته برای عضله‌سازی بدون چربی مازاد ایده‌آل است.`
                    : `${fmtNum(Math.abs(goalDelta))} ${displayUnit} to target. Maintain controlled progressive surplus.`}
                </span>
              )
            ) : rateAnalysis ? (
              <span>
                {isFa
                  ? `میانگین نرخ تغییرات اخیر شما: ${rateAnalysis.avgWeeklyDelta > 0 ? '+' : ''}${toPersianDigits(fmtNum(rateAnalysis.avgWeeklyDelta))} ${displayUnit} در هر هفته. نوسانات روزانه تا ۱٫۵ کیلوگرم به دلیل احتباس آب و گلیکوژن طبیعی است.`
                  : `Recent weekly change rate: ${rateAnalysis.avgWeeklyDelta > 0 ? '+' : ''}${fmtNum(rateAnalysis.avgWeeklyDelta)} ${displayUnit}/week. Daily shifts reflect hydration and glycogen.`}
              </span>
            ) : (
              <span>
                {isFa
                  ? 'وزن‌کشی منظم در شرایط یکسان (ناشتا پس از بیدار شدن) دقیق‌ترین شاخص برای ارزیابی پیشرفت رژیم و تمرین است.'
                  : t('Weigh in consistently under the same conditions for accurate trend tracking.')}
              </span>
            )}
          </div>
        </div>
      )}

      {/* 6. Detailed Weekly Grouped Log Table */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-extrabold m-0 text-[var(--label)]">
            {isFa ? 'تاریخچه ثبت‌ها به تفکیک هفته' : t('Weigh-ins by week')}
          </h2>
          <span className="text-xs text-[var(--label-3)]">
            {isFa ? `${toPersianDigits(weeks.length)} هفته پایش‌شده` : `${weeks.length} weeks`}
          </span>
        </div>

        {weeks.length > 0 ? (
          <div className="flex flex-col gap-4">
            {weeks.map(w => {
              const moved = w.delta != null && fmtNum(Math.abs(w.delta)) !== fmtNum(0)
              return (
                <div key={w.key} className="rounded-xl bg-[var(--surface-2)]/60 border border-[var(--sep)] p-3">
                  {/* Week Summary Header */}
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-[var(--sep)] flex-wrap gap-2">
                    <span className="text-xs font-bold text-[var(--label)]">
                      {isFa ? `هفته شروع ${fmtDate(w.key)}` : t('Week of {0}', fmtDate(w.key))}
                    </span>
                    <div className="flex items-center gap-2 text-xs">
                      {moved && (
                        <span
                          className="font-bold flex items-center gap-0.5"
                          style={{ color: bwDeltaColor(w.delta, w.avg) }}
                        >
                          <Icon name={w.delta > 0 ? 'arrowUp' : 'arrowDown'} style={{ fontSize: 11 }} />
                          <span dir="ltr">{w.delta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(w.delta)) : fmtNum(w.delta)}</span>
                        </span>
                      )}
                      <span className="text-[var(--label-2)] font-semibold">
                        {isFa
                          ? `میانگین: ${toPersianDigits(fmtNum(w.avg))} ${displayUnit}`
                          : `${t('Average {0}', fmtNum(w.avg) + ' ' + displayUnit)}`}
                      </span>
                    </div>
                  </div>

                  {/* Individual Day Entries */}
                  <div className="flex flex-col divide-y divide-[var(--sep)]">
                    {w.entries.map(b => (
                      <div key={b.d} className="flex items-center justify-between py-2 text-xs">
                        <span className="text-[var(--label-2)]">{fmtDate(b.d, true)}</span>
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-[var(--label)] tabular-nums">
                            {isFa ? toPersianDigits(fmtNum(b.w)) : fmtNum(b.w)}{' '}
                            <span className="font-normal text-[var(--label-3)]">{displayUnit}</span>
                          </span>
                          <button
                            type="button"
                            className="iconbtn text-red-500 hover:bg-red-500/10 rounded-lg p-1 transition-colors"
                            onClick={() => confirmDelete(b)}
                            aria-label={t('Delete weigh-in')}
                            title={isFa ? 'حذف این رکورد' : t('Delete weigh-in')}
                          >
                            <Icon name="trash" style={{ fontSize: 13 }} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="empty text-xs text-[var(--label-3)] py-6 text-center">
            {isFa ? 'هیچ رکوردی برای نمایش وجود ندارد.' : t('No weigh-ins yet.')}
          </div>
        )}
      </div>

      {/* Share Dialog */}
      <WeightShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        currentWeight={latest?.w}
        unit={displayUnit}
        firstWeight={first?.w}
        targetWeight={targetW}
        weekDelta={weekDelta}
        onCopySuccess={msg => toast?.(msg)}
      />

      {/* Info Science Dialog */}
      <WeightInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />
    </div>
  )
}
