import React, { useState, useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { WEEK_DAYS_FA } from '../../../../nutrition/lib/diet/diet-service.js'
import {
  computeDailyMealExecution,
  computeWeeklyNutritionAdherence,
  buildUTurnRecoveryPlan,
  CRAVING_SMART_SWAPS,
  DEFAULT_HEALTHY_RECIPES,
  MOTIVATION_NUDGE_TEMPLATES,
} from '../lib/nutrition-monitoring-model.js'

const fa = toPersianDigits
const dash = val => (val == null ? '–' : fa(val))

const TABS = [
  { id: 'monitoring', label: 'مانیتورینگ گزارش روزانه', icon: 'activity' },
  { id: 'daily_advice', label: 'توصیه‌های روزانه طبق رژیم', icon: 'fileText' },
  { id: 'motivation', label: 'یادآوری و پیام انگیزشی', icon: 'bell' },
  { id: 'uturn', label: 'دوربرگردون بعد از بی‌نظمی', icon: 'refreshCw' },
  { id: 'cravings', label: 'خوشمزه‌های وسوسه‌انگیز', icon: 'zap' },
  { id: 'recipes', label: 'دستور پخت‌های سالم', icon: 'book' },
]

const MEAL_LABELS = {
  breakfast: 'صبحانه',
  lunch: 'ناهار',
  dinner: 'شام',
  snack: 'میان‌وعده',
}

export default function TraineeNutritionMonitoringCenter({
  trainee,
  prescribedKcal = null,
  prescribedProtein = null,
  prescribedCarbs = null,
  prescribedFat = null,
  weeklyDays = {},
  onUpdateDailyAdvice,
  onSendNudge,
  onOpenCustomRecipeModal,
  onOpenRecipePicker,
  coachRecipes = [],
}) {
  const [activeTab, setActiveTab] = useState('monitoring')
  const [activeDayIdx, setActiveDayIdx] = useState(0)
  const [customNudgeText, setCustomNudgeText] = useState('')
  const [adviceDrafts, setAdviceDrafts] = useState({})
  const reduce = useReducedMotion()

  const adherence = useMemo(() => {
    return computeWeeklyNutritionAdherence(trainee?.nutritionLogs, {
      targetKcal: prescribedKcal,
      proteinGrams: prescribedProtein,
    })
  }, [trainee, prescribedKcal, prescribedProtein])

  // Compute execution for each day of the week
  const weekExecution = useMemo(() => {
    const logs = trainee?.nutritionLogs?.dailyLogs || {}
    return WEEK_DAYS_FA.map((day, idx) => {
      const dayLog = logs[day.key] || logs[idx] || null
      const presDay = weeklyDays?.[idx] || weeklyDays?.[day.key] || null
      return {
        ...day,
        execution: computeDailyMealExecution(dayLog, presDay),
        presDay,
      }
    })
  }, [trainee, weeklyDays])

  const uTurnPlan = useMemo(() => {
    // If student had a recent surplus day, calculate real surplus
    const surplusDay = weekExecution.find(d => d.execution?.isSurplus)
    const surplusKcal = surplusDay ? surplusDay.execution.kcalDelta : 450
    return buildUTurnRecoveryPlan({ surplusKcal })
  }, [weekExecution])

  const combinedRecipes = useMemo(() => {
    const custom = (coachRecipes || []).map(r => {
      const p = r.payload || r
      return { ...p, id: r.id || p.id, title: r.title || p.title, isCustomCoachRecipe: true }
    })
    return [...custom, ...DEFAULT_HEALTHY_RECIPES]
  }, [coachRecipes])

  const handleSaveAdvice = idx => {
    const text = adviceDrafts[idx]
    if (text !== undefined) {
      onUpdateDailyAdvice?.(idx, text)
    }
  }

  const handleSendTemplateNudge = template => {
    onSendNudge?.(template.text, template.category)
  }

  const handleSendCustomNudge = () => {
    if (!customNudgeText.trim()) return
    onSendNudge?.(customNudgeText.trim(), 'پیام مربی')
    setCustomNudgeText('')
  }

  const tonePill =
    adherence.colorTone === 'emerald' ? 'ok' : adherence.colorTone === 'amber' ? 'amber' : 'neutral'

  return (
    <DossierCard
      icon="chart"
      title={`پایش هوشمند و ماژول‌های تغذیه ${trainee?.name || 'شاگرد'}`}
      status={
        <StatusPill tone={tonePill}>
          پایبندی: {dash(adherence.overallScore)}٪ ({adherence.rating})
        </StatusPill>
      }
    >
      <div className="space-y-4">
        {/* Module Sub-tabs Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11.5px] border-b border-[var(--sep)]">
          {TABS.map(tab => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 rounded-xl font-black whitespace-nowrap cursor-pointer transition-all flex items-center gap-1.5 ${
                  active
                    ? 'bg-[var(--amber)] text-[#20160a] shadow-xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-[var(--sep)]'
                }`}
              >
                <Icon name={tab.icon} size={14} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Tab 1: مانیتورینگ گزارش روزانه غذا */}
        {activeTab === 'monitoring' && (
          <div className="space-y-3.5">
            {/* Top KPI Meters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)]">
                  <span className="flex items-center gap-1">
                    <Icon name="activity" size={13} className="text-emerald-500" />
                    انطباق میانگین پروتئین
                  </span>
                  <span className="font-black text-emerald-500">{dash(adherence.pRatio)}٪</span>
                </div>
                <div className="text-[13.5px] font-black text-[var(--label)] tabular-nums">
                  {adherence.loggedProtein ? `${fa(adherence.loggedProtein)}g` : 'ثبت نشده'}
                  {prescribedProtein ? ` / ${fa(prescribedProtein)}g` : ''}
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
                  <div
                    className="h-full bg-emerald-500 transition-all"
                    style={{ width: `${Math.min(100, adherence.pRatio || 0)}%` }}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)]">
                  <span className="flex items-center gap-1">
                    <Icon name="zap" size={13} className="text-[var(--amber)]" />
                    انطباق کالری دریافتی
                  </span>
                  <span className="font-black text-[var(--amber)]">{dash(adherence.kRatio)}٪</span>
                </div>
                <div className="text-[13.5px] font-black text-[var(--label)] tabular-nums">
                  {adherence.loggedKcal ? `${fa(adherence.loggedKcal)} kcal` : 'ثبت نشده'}
                  {prescribedKcal ? ` / ${fa(prescribedKcal)}` : ''}
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
                  <div
                    className="h-full bg-[var(--amber)] transition-all"
                    style={{ width: `${Math.min(100, adherence.kRatio || 0)}%` }}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)]">
                  <span className="flex items-center gap-1">
                    <Icon name="calendar" size={13} className="text-blue-500" />
                    تعداد روزهای ثبت گزارش
                  </span>
                  <span className="font-black text-blue-500">
                    {adherence.loggedDays != null ? `${fa(adherence.loggedDays)} از ۷ روز` : '–'}
                  </span>
                </div>
                <div className="text-[13.5px] font-black text-[var(--label)]">
                  {adherence.loggedDays != null && adherence.loggedDays >= 5
                    ? 'استمرار عالی'
                    : 'نیازمند پیگیری'}
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
                  <div
                    className="h-full bg-blue-500 transition-all"
                    style={{
                      width: `${Math.min(100, Math.round(((adherence.loggedDays || 0) / 7) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* 7-Day Execution Strip */}
            <div className="space-y-2">
              <span className="text-[12px] font-black text-[var(--label)]">
                جزئیات اجرای روزانه وعده‌ها و انحرافات کالری:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {weekExecution.map((d, idx) => {
                  const exec = d.execution
                  return (
                    <div
                      key={d.key || idx}
                      className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[12.5px] font-black text-[var(--label)]">
                          {d.name}
                        </span>
                        {exec.logged ? (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                              exec.status === 'on_track'
                                ? 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/30'
                                : exec.status === 'surplus'
                                  ? 'bg-rose-500/15 text-rose-500 border border-rose-500/30'
                                  : 'bg-amber-500/15 text-amber-600 border border-amber-500/30'
                            }`}
                          >
                            {exec.status === 'on_track'
                              ? 'منطبق'
                              : exec.status === 'surplus'
                                ? 'اضافه کالری'
                                : 'انحراف جزئی'}
                          </span>
                        ) : (
                          <span className="text-[10.5px] font-bold text-[var(--label-3)]">
                            ثبت نشده
                          </span>
                        )}
                      </div>

                      {/* Meals completion tags */}
                      <div className="grid grid-cols-4 gap-1 text-center">
                        {['breakfast', 'lunch', 'dinner', 'snack'].map(slot => {
                          const done = exec.mealsStatus[slot]
                          return (
                            <div
                              key={slot}
                              className={`py-1 rounded-lg text-[10px] font-bold border ${
                                done
                                  ? 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30'
                                  : 'bg-[var(--surface-3)] text-[var(--label-3)] border-transparent'
                              }`}
                            >
                              {done ? '✓ ' : '— '}
                              {MEAL_LABELS[slot]}
                            </div>
                          )
                        })}
                      </div>

                      {/* Target vs Logged calories */}
                      <div className="flex items-center justify-between text-[11px] font-bold tabular-nums text-[var(--label-2)] pt-1 border-t border-[var(--sep)]">
                        <span>مصرف: {exec.logged ? fa(exec.consumedKcal) : '۰'} kcal</span>
                        <span className="text-[var(--label-3)]">هدف: {fa(exec.targetKcal || prescribedKcal || 0)}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: توصیه‌های روزانه طبق رژیم */}
        {activeTab === 'daily_advice' && (
          <div className="space-y-3">
            <p className="text-[12px] text-[var(--label-2)]">
              برای هر روز هفته می‌توانید راهنمایی‌های اختصاصی تغذیه، زمان‌بندی وعده‌های قبل/بعد تمرین و هشدارهای رژیمی ثبت کنید تا مستقیماً روی پلن شاگرد نمایش داده شود.
            </p>

            {/* Days Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
              {WEEK_DAYS_FA.map((day, idx) => (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => setActiveDayIdx(idx)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
                    activeDayIdx === idx
                      ? 'bg-[var(--amber)] text-[#20160a]'
                      : 'bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label-2)]'
                  }`}
                >
                  {day.name}
                </button>
              ))}
            </div>

            {/* Advice Editor for active day */}
            <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[12.5px] font-black text-[var(--label)]">
                  توصیه اختصاصی مربی برای {WEEK_DAYS_FA[activeDayIdx]?.name}:
                </span>
                <span className="text-[11px] text-[var(--label-3)]">
                  هدف کالری روز: {fa(weeklyDays?.[activeDayIdx]?.targetKcal || prescribedKcal || '–')} kcal
                </span>
              </div>

              <textarea
                value={
                  adviceDrafts[activeDayIdx] !== undefined
                    ? adviceDrafts[activeDayIdx]
                    : weeklyDays?.[activeDayIdx]?.coachNotes || ''
                }
                onChange={e =>
                  setAdviceDrafts(prev => ({ ...prev, [activeDayIdx]: e.target.value }))
                }
                rows={3}
                placeholder="مثال: روز تمرین پرفشار؛ مصرف وعده کربوهیدرات ۲ ساعت قبل تمرین الزامی است. حتما ۳ لیوان آب اضافی میل شود."
                className="w-full bg-[var(--surface-3)] border border-[var(--sep)] rounded-xl p-3 text-[12.5px] text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-hidden focus:border-[var(--amber)]"
              />

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--label-3)]">
                  <Icon name="check" size={13} className="text-emerald-500" />
                  <span>توصیه‌ها در رژیم شاگرد پین می‌شوند</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSaveAdvice(activeDayIdx)}
                  className="px-4 py-1.5 rounded-xl bg-[var(--amber)] text-[#20160a] text-[12px] font-black cursor-pointer hover:brightness-105 active:scale-[0.98] transition-all"
                >
                  ذخیره توصیه این روز
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: یادآوری و پیام انگیزشی */}
        {activeTab === 'motivation' && (
          <div className="space-y-3.5">
            <p className="text-[12px] text-[var(--label-2)]">
              ارسال پیام‌های انگیزشی و تلنگرهای یادآوری مربی برای جلوگیری از فراموشی لاگ‌ها و حفظ انگیزه شاگرد:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MOTIVATION_NUDGE_TEMPLATES.map((nudge, idx) => (
                <div
                  key={nudge.id}
                  className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3.5 space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[12.5px] font-black text-[var(--label)]">
                        {nudge.title}
                      </span>
                      <span className="text-[10.5px] font-bold text-[var(--amber)] bg-[var(--amber)]/12 px-2 py-0.5 rounded-md">
                        {nudge.category}
                      </span>
                    </div>
                    <p className="text-[12px] text-[var(--label-2)] leading-relaxed">
                      "{nudge.text}"
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid={`send-nudge-btn-${idx}`}
                    onClick={() => handleSendTemplateNudge(nudge)}
                    className="w-full py-1.5 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--amber)] hover:text-[#20160a] text-[11.5px] font-bold text-[var(--label)] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Icon name="arrowUpRight" size={13} />
                    <span>ارسال فوری این پیام</span>
                  </button>
                </div>
              ))}
            </div>

            {/* Custom Nudge Input */}
            <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3.5 space-y-2">
              <span className="text-[12px] font-black text-[var(--label)]">
                ارسال پیام انگیزشی یا یادآوری سفارشی مربی:
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customNudgeText}
                  onChange={e => setCustomNudgeText(e.target.value)}
                  placeholder="متن پیام اختصاصی خود را بنویسید..."
                  className="flex-1 bg-[var(--surface-3)] border border-[var(--sep)] rounded-xl px-3 py-2 text-[12.5px] text-[var(--label)] focus:outline-hidden focus:border-[var(--amber)]"
                />
                <button
                  type="button"
                  onClick={handleSendCustomNudge}
                  disabled={!customNudgeText.trim()}
                  className="px-4 py-2 rounded-xl bg-[var(--amber)] text-[#20160a] text-[12px] font-black disabled:opacity-50 cursor-pointer transition-all shrink-0"
                >
                  ارسال پیام
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: دوربرگردون بعد از بی‌نظمی */}
        {activeTab === 'uturn' && (
          <div className="space-y-3.5">
            <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-3.5 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-500 flex items-center justify-center shrink-0">
                <Icon name="refreshCw" size={18} />
              </div>
              <div className="space-y-1">
                <h4 className="text-[13px] font-black text-[var(--label)] m-0">
                  پروتکل دوربرگردون و بازگشت سریع به رژیم (پس از روز تقلب یا پرخوری)
                </h4>
                <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0">
                  {uTurnPlan.caloricOffsetAdvice}
                </p>
              </div>
            </div>

            {/* 4 Steps */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {uTurnPlan.steps.map((st, idx) => (
                <div
                  key={st.id}
                  className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 space-y-1"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[var(--amber)]/20 text-[var(--amber)] text-[11px] font-black flex items-center justify-center shrink-0">
                      {fa(idx + 1)}
                    </span>
                    <span className="text-[12.5px] font-black text-[var(--label)]">
                      {st.title}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed ps-7">
                    {st.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
              <span className="text-[11.5px] text-[var(--label-2)] italic">
                "{uTurnPlan.motivationalNudge}"
              </span>
              <button
                type="button"
                onClick={() => onSendNudge?.(uTurnPlan.motivationalNudge, 'دوربرگردون')}
                className="px-3.5 py-1.5 rounded-xl bg-[var(--amber)] text-[#20160a] text-[11.5px] font-black cursor-pointer hover:brightness-105 active:scale-[0.98] transition-all shrink-0"
              >
                ارسال دستورالعمل به شاگرد
              </button>
            </div>
          </div>
        )}

        {/* Tab 5: خوشمزه‌های وسوسه‌انگیز */}
        {activeTab === 'cravings' && (
          <div className="space-y-3">
            <p className="text-[12px] text-[var(--label-2)]">
              مدیریت هوس‌های غذایی بدون خروج از مسیر: انتخاب‌های کم‌کالری و پرپروتئین برای جلوگیری از شکستن رژیم.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CRAVING_SMART_SWAPS.map(swap => (
                <div
                  key={swap.id}
                  className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-black text-[var(--label)]">
                      {swap.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10.5px] font-black bg-emerald-500/15 text-emerald-600 border border-emerald-500/30">
                      صرفه‌جویی {swap.savedKcal}
                    </span>
                  </div>

                  <div className="text-[11.5px] space-y-1">
                    <div className="text-rose-500 line-through">
                      ❌ {swap.craving}
                    </div>
                    <div className="text-emerald-500 font-bold">
                      ✓ جایگزین هوشمند: {swap.healthySwap}
                    </div>
                  </div>

                  <p className="text-[11px] text-[var(--label-3)] bg-[var(--surface-3)] p-2 rounded-xl">
                    💡 {swap.tip}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 6: دستور پخت‌های سالم */}
        {activeTab === 'recipes' && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-[12px] font-black text-[var(--label)]">
                کتابخانه ایده‌ها و دستور پخت‌های سالم اختصاصی:
              </span>
              <div className="flex items-center gap-2">
                {onOpenRecipePicker && (
                  <button
                    type="button"
                    onClick={onOpenRecipePicker}
                    className="px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] text-[11.5px] font-bold hover:bg-[var(--surface-3)] cursor-pointer"
                  >
                    افزودن به رژیم شاگرد
                  </button>
                )}
                {onOpenCustomRecipeModal && (
                  <button
                    type="button"
                    onClick={onOpenCustomRecipeModal}
                    className="px-3.5 py-1.5 rounded-xl bg-[var(--amber)] text-[#20160a] text-[11.5px] font-black cursor-pointer shadow-xs hover:brightness-105"
                  >
                    + ساخت دستور اختصاصی مربی
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {combinedRecipes.map(recipe => (
                <div
                  key={recipe.id}
                  className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[12.5px] font-black text-[var(--label)] line-clamp-1">
                        {recipe.title}
                      </span>
                      {recipe.isCustomCoachRecipe && (
                        <span className="text-[9.5px] font-black bg-[var(--amber)]/20 text-[var(--amber)] px-1.5 py-0.5 rounded-md">
                          اختصاصی
                        </span>
                      )}
                    </div>
                    {recipe.coachTip && (
                      <p className="text-[11px] text-[var(--label-3)] line-clamp-2">
                        {recipe.coachTip}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-bold tabular-nums pt-1 border-t border-[var(--sep)]">
                    <span className="text-[var(--amber)]">{fa(recipe.kcal || 0)} kcal</span>
                    <span className="text-emerald-500">{fa(recipe.protein || 0)}g پروتئین</span>
                    <span className="text-amber-500">{fa(recipe.carbs || 0)}g کربوهیدرات</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DossierCard>
  )
}
