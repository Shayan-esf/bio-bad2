import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadOfWeeklyPlan, rankOf, MUSCLE_NAME } from '../../../lib/exercise/muscles.js'
import { t, baseLang, getLang } from '../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import Icon from '../../../components/ui/Icon.jsx'

export default function PlanAssistantBanner({ S }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const routines = S.routines || []

  const analysis = useMemo(() => {
    if (!routines.length) return null

    const load = loadOfWeeklyPlan(S)
    const { worked, neglected } = rankOf(load)
    const totalWeeklySets = Math.round(Object.values(load).reduce((sum, v) => sum + v, 0))

    // Categorize push / pull / legs
    const pushMuscles = ['chest', 'deltoids', 'triceps', 'serratus']
    const pullMuscles = ['upper-back', 'trapezius', 'biceps', 'forearm']
    const legMuscles = ['gluteal', 'quadriceps', 'hamstring', 'adductors', 'calves']

    let pushSets = 0
    let pullSets = 0
    let legSets = 0

    for (const [m, s] of Object.entries(load)) {
      if (pushMuscles.includes(m)) pushSets += s
      else if (pullMuscles.includes(m)) pullSets += s
      else if (legMuscles.includes(m)) legSets += s
    }

    const pushSetsRound = Math.round(pushSets)
    const pullSetsRound = Math.round(pullSets)
    const legSetsRound = Math.round(legSets)

    let adviceTitle = ''
    let adviceDesc = ''
    let balanceTag = ''

    if (totalWeeklySets === 0) {
      adviceTitle = isFa ? 'برنامه شما در حال حاضر خالی است' : t('Your plan is currently empty')
      adviceDesc = isFa
        ? 'برای ساخت روتین‌های موثر، از دکمه «روتین جدید» استفاده کنید یا برنامه پیشنهادی استاندارد را بارگذاری فرمایید.'
        : t('Add exercises to your routines or load the starter plan to get structured guidance.')
      balanceTag = isFa ? 'نیاز به تنظیم' : t('Needs setup')
    } else if (legSetsRound < 4 && (pushSetsRound > 10 || pullSetsRound > 10)) {
      adviceTitle = isFa ? 'پیشنهاد: توجه بیشتر به عضلات پایین‌تنه' : t('Tip: Consider adding lower body volume')
      adviceDesc = isFa
        ? 'حجم عضلات پا در مقایسه با بالاتنه کمتر برنامه‌ریزی شده است. افزودن حداقل ۱ روتین پا یا اسکوات تعادل مکانیکی بدن را حفظ می‌کند.'
        : t('Your lower body volume is low compared to upper body. Add leg exercises to balance structural load.')
      balanceTag = isFa ? 'عدم تقارن حجم' : t('Volume imbalance')
    } else if (Math.abs(pushSetsRound - pullSetsRound) > 12) {
      adviceTitle = isFa ? 'پیشنهاد: برقراری توازن عضلات موافق و مخالف' : t('Tip: Balance push and pull volume')
      adviceDesc = isFa
        ? 'اختلاف حجم بین حرکات فشاری (سینه/سرشانه) و کششی (پشت/زیربغل) زیاد است. توازن این دو به سلامت مفاصل شانه کمک شایانی می‌کند.'
        : t('High difference between push and pull volume. Keep them balanced to maintain healthy posture and shoulder joints.')
      balanceTag = isFa ? 'توازن مفاصل' : t('Joint balance')
    } else {
      adviceTitle = isFa ? 'توزیع حجم عضلانی در وضعیت ایده‌آل است' : t('Muscle volume balance looks optimal')
      adviceDesc = isFa
        ? 'تقسیم حجم بین عضلات فشاری، کششی و پا متعادل است. این رویکرد به رشد یکنواخت فیبرها و ریکاوری ارگونومیک کمک می‌کند.'
        : t('Your volume split between push, pull, and legs is well-balanced. Great setup for progressive overload.')
      balanceTag = isFa ? 'توازن عالی' : t('Optimal split')
    }

    return {
      totalWeeklySets,
      pushSets: pushSetsRound,
      pullSets: pullSetsRound,
      legSets: legSetsRound,
      workedCount: worked.length,
      adviceTitle,
      adviceDesc,
      balanceTag,
    }
  }, [S, routines, isFa])

  if (!analysis) return null

  return (
    <div className="relative overflow-hidden p-4 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs transition-all">
      {/* Atmospheric corner glow per DESIGN.md */}
      <div
        className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 rounded-full blur-3xl opacity-60 dark:opacity-25"
        style={{ background: 'var(--glow-energy, #ffedd5)' }}
      />

      <div className="relative flex flex-col gap-2.5">
        {/* Header Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-gradient-to-tr from-amber-500 to-rose-500 text-white flex items-center justify-center text-xs font-black shadow-xs">
              ✦
            </span>
            <span className="text-xs font-extrabold text-[var(--label-1)]">
              {isFa ? 'دستیار هوشمند برنامه‌ریزی' : t('Smart Plan Assistant')}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400">
              {analysis.balanceTag}
            </span>
          </div>

          <button
            type="button"
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-1)] flex items-center justify-center transition-transform hover:scale-105 active:scale-95 border-0 cursor-pointer shadow-xs"
            onClick={() => nav('/assistant')}
            aria-label={t('Smart Assistant')}
            title={isFa ? 'گفتگو با دستیار هوشمند' : t('Smart Assistant')}
          >
            <Icon name="sparkles" style={{ fontSize: 14 }} />
          </button>
        </div>

        {/* Message body */}
        <div className="flex flex-col gap-1">
          <div className="text-sm font-bold text-[var(--label-1)] leading-tight">
            {analysis.adviceTitle}
          </div>
          <div className="text-xs text-[var(--label-2)] leading-relaxed">
            {analysis.adviceDesc}
          </div>
        </div>

        {/* Metric chips preview */}
        {analysis.totalWeeklySets > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--sep)] text-[11px] font-semibold text-[var(--label-2)]">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              <span>{isFa ? `فشاری: ${toPersianDigits(analysis.pushSets)} ست` : `Push: ${analysis.pushSets} sets`}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>{isFa ? `کششی: ${toPersianDigits(analysis.pullSets)} ست` : `Pull: ${analysis.pullSets} sets`}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>{isFa ? `پا: ${toPersianDigits(analysis.legSets)} ست` : `Legs: ${analysis.legSets} sets`}</span>
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
