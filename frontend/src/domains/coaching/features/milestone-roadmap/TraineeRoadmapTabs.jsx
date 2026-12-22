import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function TraineeLifestyleTab({
  reduce,
  EASE,
  tile,
  numField,
  hintText,
  dailySleepHours,
  setDailySleepHours,
  dailySteps,
  setDailySteps,
  weeklyCardioMinutes,
  setWeeklyCardioMinutes,
}) {
  return (
    <motion.div
      key="lifestyle"
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
      className="grid grid-cols-1 gap-2.5 min-[520px]:grid-cols-3"
    >
      <div className={tile}>
        <label htmlFor="goal-sleep" className="text-[11px] font-extrabold text-[var(--label-3)]">حداقل ساعت خواب شبانه</label>
        <span className="flex items-baseline gap-1.5">
          <input
            id="goal-sleep"
            type="number"
            step="0.5"
            value={dailySleepHours}
            onChange={e => setDailySleepHours(Number(e.target.value))}
            className={numField}
          />
          <span className="shrink-0 text-[11px] font-bold text-[var(--label-3)]">ساعت</span>
        </span>
        <span className={hintText}>توصیه ورزشی: بین ۷.۵ تا ۹ ساعت خواب پیوسته</span>
      </div>

      <div className={tile}>
        <label htmlFor="goal-steps" className="text-[11px] font-extrabold text-[var(--label-3)]">هدف گام‌های روزانه (تحرک NEAT)</label>
        <span className="flex items-baseline gap-1.5">
          <input
            id="goal-steps"
            type="number"
            step="500"
            value={dailySteps}
            onChange={e => setDailySteps(Number(e.target.value))}
            className={numField}
          />
          <span className="shrink-0 text-[11px] font-bold text-[var(--label-3)]">گام</span>
        </span>
        <span className={hintText}>میانگین استاندارد چربی‌سوزی: ۱۰,۰۰۰ گام</span>
      </div>

      <div className={tile}>
        <label htmlFor="goal-cardio" className="text-[11px] font-extrabold text-[var(--label-3)]">دقایق هوازی هفتگی (Cardio)</label>
        <span className="flex items-baseline gap-1.5">
          <input
            id="goal-cardio"
            type="number"
            step="10"
            value={weeklyCardioMinutes}
            onChange={e => setWeeklyCardioMinutes(Number(e.target.value))}
            className={numField}
          />
          <span className="shrink-0 text-[11px] font-bold text-[var(--label-3)]">دقیقه</span>
        </span>
        <span className={hintText}>شامل تمرینات هوازی LISS شیب‌دار یا اینتروال</span>
      </div>
    </motion.div>
  )
}

export function TraineeMilestonesTab({
  reduce,
  EASE,
  stages,
  milestonesChecklist,
  progressPct,
  toggleMilestone,
}) {
  return (
    <motion.div
      key="milestones"
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
      className="flex min-w-0 flex-col gap-3"
    >
      <div className="flex min-w-0 flex-col gap-2">
        <span className="text-[11.5px] font-extrabold text-[var(--label)]">
          فازهای پیشنهادی دوره (طرح زمانی، پیشرفت ثبت‌شده نیست):
        </span>
        {stages.length === 0 ? (
          <p className="m-0 rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface)] p-3 text-[11px] font-semibold leading-5 text-[var(--label-3)]">
            برای تقسیم دوره بر فازها، ابتدا وزن کنونی و وزن هدف را وارد یا در پرونده ثبت کنید.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
            {stages.map(st => (
              <div
                key={st.id}
                className="flex min-w-0 flex-col gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-md px-2 py-0.5 text-[10px] font-black ${st.color}`}>{st.badge}</span>
                  <span className="shrink-0 text-[10px] font-bold tabular-nums text-[var(--label-3)]">{st.weeks}</span>
                </div>
                <span className="text-[12px] font-black leading-5 text-[var(--label)]">{st.title}</span>
                <span className="text-[10.5px] font-semibold leading-5 text-[var(--label-3)]">{st.desc}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 text-[11.5px] font-black text-[var(--label)]">مایل‌استون‌های بررسی عملکرد شاگرد:</span>
          <span className="shrink-0 whitespace-nowrap text-[11px] font-bold tabular-nums text-[var(--amber)]">
            پیشرفت: {toPersianDigits(progressPct)}٪
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          {milestonesChecklist.map(m => (
            <label
              key={m.id}
              className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2.5 py-2 text-[11.5px] transition-colors"
            >
              <input
                type="checkbox"
                checked={m.done}
                onChange={() => toggleMilestone(m.id)}
                className="h-4 w-4 shrink-0 accent-[var(--amber)]"
              />
              <span className={`min-w-0 ${m.done ? 'text-[var(--label-3)] line-through' : 'font-bold text-[var(--label)]'}`}>
                {m.label}
              </span>
            </label>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
