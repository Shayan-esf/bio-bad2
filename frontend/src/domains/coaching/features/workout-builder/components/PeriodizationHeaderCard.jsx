import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { PERIODIZATION_PHASES } from '../constants/periodization.js'

const SPLIT_OPTIONS = [
  'Push / Pull / Legs (PPL)',
  'بالاتنه / پایین‌تنه (Upper / Lower)',
  'اسپلیت ۴ روزه کلاسیک',
  'فول بادی ۳ روزه اختصاصی',
]

const EASE = [0.22, 1, 0.36, 1]
const SPRING = { type: 'spring', stiffness: 420, damping: 30 }
const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amber)]'
const fa = toPersianDigits

function Stepper({ label, value, hint, onDec, onInc, reduce }) {
  const stepBtn = `grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] transition-colors active:bg-[var(--surface-3)] ${FOCUS_RING}`

  return (
    <div className="flex min-h-[56px] items-center justify-between gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] py-1.5 pe-1.5 ps-3">
      <span className="flex min-w-0 flex-col">
        <span className="text-[11px] font-black text-[var(--label-2)]">{label}</span>
        {hint ? <span className="text-[10px] font-bold text-[var(--label-3)]">{hint}</span> : null}
      </span>

      <span className="flex shrink-0 items-center gap-1">
        <motion.button
          type="button"
          onClick={onDec}
          aria-label={`${label}: کمتر`}
          whileTap={reduce ? undefined : { scale: 0.88 }}
          transition={SPRING}
          className={stepBtn}
        >
          <Icon name="minus" size={15} />
        </motion.button>

        <span
          className="relative grid h-11 min-w-[46px] place-items-center overflow-hidden rounded-xl bg-[var(--surface)] px-1"
          aria-live="polite"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={value}
              initial={reduce ? false : { y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { y: -14, opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.16, ease: EASE }}
              className="font-mono text-[15px] font-black text-[var(--label)]"
            >
              {fa(value)}
            </motion.span>
          </AnimatePresence>
        </span>

        <motion.button
          type="button"
          onClick={onInc}
          aria-label={`${label}: بیشتر`}
          whileTap={reduce ? undefined : { scale: 0.88 }}
          transition={SPRING}
          className={stepBtn}
        >
          <Icon name="plus" size={15} />
        </motion.button>
      </span>
    </div>
  )
}

function ActionButton({ icon, children, onClick, reduce }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={reduce ? undefined : { scale: 0.97 }}
      transition={SPRING}
      className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[11.5px] font-black text-[var(--label)] transition-colors hover:bg-[var(--surface-3)] ${FOCUS_RING}`}
    >
      <Icon name={icon} size={14} className="text-[var(--amber)]" />
      <span className="whitespace-nowrap">{children}</span>
    </motion.button>
  )
}

function ToggleRow({ checked, onChange, icon, label }) {
  return (
    <label className="flex min-h-[52px] cursor-pointer items-center gap-2.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--amber)] ${
          checked ? 'justify-end bg-emerald-500' : 'justify-start bg-[var(--surface-3)]'
        }`}
      >
        <motion.span
          layout
          transition={SPRING}
          className="block h-5 w-5 rounded-full bg-white shadow-sm"
        />
      </span>
      <span className="flex min-w-0 items-center gap-1.5 text-[11.5px] font-bold leading-5 text-[var(--label-2)]">
        <Icon name={icon} size={13} className="shrink-0 text-[var(--label-3)]" />
        <span>{label}</span>
      </span>
    </label>
  )
}

export default function PeriodizationHeaderCard({
  selectedTrainee,
  selectedPhaseKey,
  onSelectPhase,
  currentWeek,
  totalWeeks,
  onChangeWeek,
  onChangeTotalWeeks,
  onPlanFieldChange,
  isDeloadRecommended,
  onOpenTemplateModal,
  onSaveTemplate,
  onCopyPlanToTrainee,
  isPlanUnsaved = false,
  onOpenCalculator,
  onSendPlan,
  planCautionCount = 0,
}) {
  const reduce = useReducedMotion()
  const activePhase = PERIODIZATION_PHASES[selectedPhaseKey] || PERIODIZATION_PHASES.hypertrophy
  const currentSplit = selectedTrainee?.split || SPLIT_OPTIONS[0]
  const splitOptions = SPLIT_OPTIONS.includes(currentSplit)
    ? SPLIT_OPTIONS
    : [currentSplit, ...SPLIT_OPTIONS]

  const workoutDays = selectedTrainee?.workoutDays || []
  const exerciseCount = workoutDays.reduce((sum, day) => sum + (day.exercises || []).length, 0)
  const planName = (selectedTrainee?.currentPlanName || '').trim()
  const weeks = Array.from({ length: totalWeeks }, (_, i) => i + 1)
  const progressPct = totalWeeks > 0 ? Math.min(100, Math.round((currentWeek / totalWeeks) * 100)) : 0

  const readiness = [
    { key: 'days', ok: workoutDays.length > 0, icon: 'calendar', label: `${fa(workoutDays.length)} جلسه` },
    { key: 'exercises', ok: exerciseCount > 0, icon: 'dumbbell', label: `${fa(exerciseCount)} حرکت` },
    { key: 'name', ok: !!planName, icon: 'pencil', label: 'عنوان دوره' },
  ]

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="relative overflow-hidden rounded-[22px] border border-[var(--sep)] bg-[var(--surface)] p-3.5 shadow-[0_18px_40px_-32px_rgba(10,9,10,0.55)] sm:p-4"
    >
      <AnimatePresence initial={false}>
        <motion.span
          key={selectedPhaseKey}
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-24 h-52 w-52 rounded-full blur-3xl"
          style={{
            background: `radial-gradient(circle, color-mix(in srgb, ${activePhase.accent} 42%, transparent), transparent 70%)`,
          }}
          initial={reduce ? false : { opacity: 0, scale: 0.7 }}
          animate={{ opacity: 0.75, scale: 1 }}
          exit={{ opacity: 0, scale: 0.7 }}
          transition={{ duration: 0.5, ease: EASE }}
        />
      </AnimatePresence>

      <div className="relative flex items-start gap-2.5">
        <motion.span
          key={`tile-${selectedPhaseKey}`}
          initial={reduce ? false : { rotate: -12, scale: 0.85 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={reduce ? { duration: 0 } : SPRING}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl"
          style={{
            background: `color-mix(in srgb, ${activePhase.accent} 14%, var(--surface-2))`,
            color: activePhase.accent,
            boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${activePhase.accent} 22%, transparent)`,
          }}
        >
          <Icon name="dumbbell" size={19} />
        </motion.span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="m-0 text-[14px] font-black leading-6 text-[var(--label)]">
              تدوین برنامه تمرینی اختصاصی
            </h2>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={selectedPhaseKey}
                initial={reduce ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: 4 }}
                transition={{ duration: reduce ? 0 : 0.15, ease: EASE }}
                className="whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-black"
                style={{
                  color: activePhase.accent,
                  borderColor: `color-mix(in srgb, ${activePhase.accent} 30%, transparent)`,
                  background: `color-mix(in srgb, ${activePhase.accent} 10%, transparent)`,
                }}
              >
                فاز: {activePhase.shortName}
              </motion.span>
            </AnimatePresence>
            {isPlanUnsaved && (
              <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-amber-500/40 bg-amber-500/12 px-2.5 py-1 text-[10px] font-black text-amber-700 dark:text-amber-300">
                <Icon name="warning" size={11} />
                پیش‌نویس ارسال‌نشده
              </span>
            )}
          </div>
          <p className="m-0 mt-0.5 text-[11.5px] font-semibold leading-6 text-[var(--label-3)]">
            جلسات، فاز پریودایزیشن، سوپرست، بار ۱RM و ملاحظات بیومکانیک
          </p>
        </div>
      </div>

      <div className="relative mt-3 grid grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-end">
        <ActionButton icon="sparkles" onClick={onOpenTemplateModal} reduce={reduce}>
          الگوهای آماده
        </ActionButton>
        <ActionButton icon="bookmark" onClick={onSaveTemplate} reduce={reduce}>
          ذخیره در بانک تمرین
        </ActionButton>
        {onCopyPlanToTrainee && (
          <ActionButton icon="users" onClick={onCopyPlanToTrainee} reduce={reduce}>
            کپی به شاگرد دیگر
          </ActionButton>
        )}
        {onOpenCalculator && (
          <ActionButton icon="calculator" onClick={onOpenCalculator} reduce={reduce}>
            ماشین‌حساب ۱RM
          </ActionButton>
        )}

        <motion.button
          type="button"
          onClick={onSendPlan}
          whileTap={reduce ? undefined : { scale: 0.97 }}
          transition={SPRING}
          className={`col-span-2 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-3.5 text-[12.5px] font-black text-white sm:col-auto sm:ms-auto ${FOCUS_RING}`}
          style={{
            background:
              'linear-gradient(135deg, color-mix(in srgb, var(--amber) 90%, #000), color-mix(in srgb, var(--amber) 68%, #000))',
            boxShadow: '0 12px 26px -16px color-mix(in srgb, var(--amber) 80%, transparent)',
          }}
        >
          <Icon name="share" size={15} />
          <span className="whitespace-nowrap">ارسال به شاگرد</span>
          <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-bold">پیش‌نمایش</span>
        </motion.button>
      </div>

      <div className="relative mt-2 flex flex-wrap items-center gap-1.5">
        {readiness.map(item => (
          <span
            key={item.key}
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-bold ${
              item.ok
                ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)]'
            }`}
          >
            <Icon name={item.ok ? 'checkCircle' : item.icon} size={11} />
            <span className="whitespace-nowrap">{item.label}</span>
          </span>
        ))}
        {planCautionCount > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[10px] font-bold text-amber-600 dark:text-amber-400">
            <Icon name="alertTriangle" size={11} />
            <span className="whitespace-nowrap">{fa(planCautionCount)} ملاحظه بیومکانیک</span>
          </span>
        )}
      </div>

      <div className="relative mt-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-black text-[var(--label-2)]">پیشرفت دوره</span>
          <span className="whitespace-nowrap text-[10.5px] font-bold text-[var(--label-3)]">
            هفته {fa(currentWeek)} از {fa(totalWeeks)}
          </span>
        </div>

        <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-3)]">
          <motion.div
            className="absolute inset-y-0 start-0 rounded-full"
            style={{
              background: `linear-gradient(90deg, color-mix(in srgb, ${activePhase.accent} 60%, transparent), ${activePhase.accent})`,
            }}
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={reduce ? { duration: 0 } : SPRING}
          />
        </div>

        <div className="dossier-rail mt-2.5" role="group" aria-label="انتخاب هفته دوره">
          {weeks.map(week => {
            const isNow = week === currentWeek
            const isPast = week < currentWeek
            return (
              <motion.button
                key={week}
                type="button"
                onClick={() => onChangeWeek(week)}
                aria-label={`هفته ${fa(week)}`}
                aria-current={isNow ? 'step' : undefined}
                whileTap={reduce ? undefined : { scale: 0.9 }}
                transition={SPRING}
                className={`relative grid h-9 min-w-[40px] place-items-center overflow-hidden rounded-xl border text-[11px] font-black transition-colors ${FOCUS_RING} ${
                  isNow
                    ? 'border-transparent text-white'
                    : isPast
                      ? 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                      : 'border-[var(--sep)] bg-transparent text-[var(--label-3)]'
                }`}
                style={
                  isNow
                    ? {
                        background: `linear-gradient(135deg, ${activePhase.accent}, color-mix(in srgb, ${activePhase.accent} 72%, #000))`,
                        boxShadow: `0 8px 16px -10px ${activePhase.accent}`,
                      }
                    : undefined
                }
              >
                {isNow && !reduce && (
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl border-2 border-white/60"
                    initial={{ opacity: 0.7, scale: 1 }}
                    animate={{ opacity: 0, scale: 1.35 }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                  />
                )}
                <span className="relative">{fa(week)}</span>
              </motion.button>
            )
          })}
        </div>

        <div className="mt-2.5 grid gap-2 min-[420px]:grid-cols-2">
          <Stepper
            label="هفته جاری"
            value={currentWeek}
            hint={`از ${fa(totalWeeks)} هفته`}
            onDec={() => onChangeWeek(currentWeek - 1)}
            onInc={() => onChangeWeek(currentWeek + 1)}
            reduce={reduce}
          />
          <Stepper
            label="طول دوره"
            value={totalWeeks}
            hint="هفته"
            onDec={() => onChangeTotalWeeks(totalWeeks - 1)}
            onInc={() => onChangeTotalWeeks(totalWeeks + 1)}
            reduce={reduce}
          />
        </div>
      </div>

      <section className="relative mt-4 border-t border-[var(--sep)] pt-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="m-0 text-[12px] font-black text-[var(--label)]">فاز پریودایزیشن دوره</h3>
          <span className="whitespace-nowrap text-[10px] font-bold text-[var(--label-3)]">
            {fa(Object.keys(PERIODIZATION_PHASES).length)} فاز استاندارد
          </span>
        </div>
        <p className="m-0 mt-1 text-[10px] font-semibold text-[var(--label-3)]">
          برای اعمال فاز تمرینی، کارت موردنظر را انتخاب کنید.
        </p>

        <div className="mt-2 grid grid-cols-2 gap-2 min-[900px]:grid-cols-4">
          {Object.keys(PERIODIZATION_PHASES).map((key, idx) => {
            const phase = PERIODIZATION_PHASES[key]
            const isSelected = selectedPhaseKey === key
            const englishName = phase.name.match(/\(([^)]+)\)/)?.[1] || phase.name
            const stats = [
              { label: 'RPE', value: phase.rpeRange },
              { label: 'تکرار', value: phase.repRange.replace(' تکرار', '') },
              { label: 'استراحت', value: phase.restSec.replace(' ثانیه', '') },
            ]

            return (
              <motion.button
                key={key}
                type="button"
                onClick={() => onSelectPhase(key)}
                aria-pressed={isSelected ? 'true' : 'false'}
                aria-label={`${phase.shortName} — RPE ${phase.rpeRange}`}
                title={phase.name}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={reduce ? undefined : { y: -2, transition: SPRING }}
                whileTap={reduce ? undefined : { scale: 0.97, transition: SPRING }}
                transition={{ ...SPRING, delay: reduce ? 0 : Math.min(idx, 4) * 0.05 }}
                className={`group relative flex min-h-[142px] flex-col gap-2 overflow-hidden rounded-2xl border p-2.5 text-start transition-colors ${FOCUS_RING} ${
                  isSelected
                    ? 'bg-[var(--surface)]'
                    : 'bg-[var(--surface-2)] hover:bg-[var(--surface)]'
                }`}
                style={{
                  borderColor: isSelected
                    ? `color-mix(in srgb, ${phase.accent} 55%, var(--sep))`
                    : 'var(--sep)',
                  boxShadow: isSelected
                    ? `inset 0 0 0 1px color-mix(in srgb, ${phase.accent} 20%, transparent), 0 14px 28px -24px ${phase.accent}`
                    : 'none',
                }}
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[3px]"
                  style={{
                    background: isSelected
                      ? phase.accent
                      : `color-mix(in srgb, ${phase.accent} 24%, transparent)`,
                  }}
                />

                {isSelected && (
                  <motion.span
                    aria-hidden="true"
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 0.22 }}
                    className="pointer-events-none absolute -end-8 -top-10 h-20 w-20 rounded-full blur-2xl"
                    style={{ background: phase.accent }}
                  />
                )}

                <span className="relative flex items-start gap-2">
                  <span
                    className="relative grid h-8 w-8 shrink-0 place-items-center rounded-xl"
                    style={{
                      background: `color-mix(in srgb, ${phase.accent} 14%, transparent)`,
                      color: phase.accent,
                    }}
                  >
                    <Icon name={phase.icon} size={15} />
                    <AnimatePresence initial={false}>
                      {isSelected && (
                        <motion.span
                          key="active-check"
                          initial={reduce ? false : { scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={SPRING}
                          className="absolute -bottom-1 -end-1 grid h-4 w-4 place-items-center rounded-full text-white shadow-sm"
                          style={{ background: phase.accent }}
                        >
                          <Icon name="check" size={9} />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>

                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[12px] font-black leading-5 text-[var(--label)]">
                      {phase.shortName}
                    </span>
                    <span
                      dir="ltr"
                      className="truncate text-start font-mono text-[8.5px] font-bold text-[var(--label-3)]"
                    >
                      {englishName}
                    </span>
                  </span>

                  {isSelected && <span className="sr-only">فاز فعال</span>}
                </span>

                <span className="relative line-clamp-2 text-[10px] font-semibold leading-5 text-[var(--label-2)]">
                  {phase.desc}
                </span>

                <span className="relative mt-auto grid grid-cols-2 gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]/70 p-1">
                  {stats.map((stat, statIdx) => (
                    <span
                      key={stat.label}
                      className={`flex min-w-0 flex-col items-center gap-0.5 ${
                        statIdx === 2 ? 'col-span-2' : ''
                      }`}
                    >
                      <span className="text-[8px] font-black tracking-wide text-[var(--label-3)]">
                        {stat.label}
                      </span>
                      <b
                        dir="ltr"
                        className={`w-full truncate text-center font-mono text-[9.5px] font-black ${
                          isSelected ? 'text-[var(--label)]' : 'text-[var(--label-2)]'
                        }`}
                      >
                        {stat.value}
                      </b>
                    </span>
                  ))}
                </span>
              </motion.button>
            )
          })}
        </div>
      </section>

      <AnimatePresence initial={false}>
        {isDeloadRecommended && (
          <motion.div
            key="deload-warning"
            initial={reduce ? false : { opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -4 }}
            transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}
            className="relative overflow-hidden"
          >
            <div className="mt-3 flex flex-col gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  {!reduce && (
                    <motion.span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-xl border border-amber-500/50"
                      animate={{ opacity: [0.7, 0], scale: [1, 1.35] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                    />
                  )}
                  <Icon name="alertTriangle" size={16} />
                </span>
                <p className="m-0 text-[11.5px] font-medium leading-6 text-[var(--label)]">
                  <strong className="font-black">هشدار ریکاوری:</strong> در هفته {fa(currentWeek)} بارگیری
                  سنگین است؛ برای هفته بعد دیلود پیشنهاد می‌شود تا خستگی سیستم عصبی و فشار تاندون جمع
                  نشود.
                </p>
              </div>

              <motion.button
                type="button"
                onClick={() => onSelectPhase('deload')}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                transition={SPRING}
                className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-amber-500/45 bg-[var(--surface)] px-3 text-[11.5px] font-black text-amber-600 dark:text-amber-400 ${FOCUS_RING}`}
              >
                <Icon name="shield" size={14} />
                <span className="whitespace-nowrap">اعمال فاز دیلود</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="relative mt-4 border-t border-[var(--sep)] pt-3">
        <h3 className="m-0 text-[12px] font-black text-[var(--label)]">مشخصات دوره</h3>

        <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[11px] font-black text-[var(--label-3)]">عنوان دوره</span>
            <input
              type="text"
              value={selectedTrainee?.currentPlanName || ''}
              onChange={e => onPlanFieldChange('currentPlanName', e.target.value)}
              className={`h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-base font-bold text-[var(--label)] outline-none transition-colors focus:border-amber-500/55 sm:text-[12.5px] ${FOCUS_RING}`}
            />
          </label>

          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[11px] font-black text-[var(--label-3)]">سیستم اسپلیت</span>
            <select
              value={currentSplit}
              onChange={e => onPlanFieldChange('split', e.target.value)}
              className={`h-11 w-full cursor-pointer rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-base font-bold text-[var(--label)] outline-none transition-colors focus:border-amber-500/55 sm:text-[12.5px] ${FOCUS_RING}`}
            >
              {splitOptions.map(option => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[11px] font-black text-[var(--label-3)]">جلسات در هفته</span>
            <input
              type="number"
              min="1"
              max="7"
              value={selectedTrainee?.daysPerWeek ?? ''}
              onChange={e => onPlanFieldChange('daysPerWeek', e.target.value)}
              className={`h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-base font-bold text-[var(--label)] outline-none transition-colors focus:border-amber-500/55 sm:text-[12.5px] ${FOCUS_RING}`}
            />
          </label>
        </div>
      </section>

      <section className="relative mt-4 border-t border-[var(--sep)] pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-black text-[var(--label)]">
            <Icon name="slider" size={14} className="text-[var(--amber)]" />
            <span>دستورالعمل خودتنظیمی برای شاگرد</span>
          </span>
          <span className="whitespace-nowrap rounded-full bg-[var(--surface-2)] px-2 py-1 text-[10px] font-bold text-[var(--label-3)]">
            سقف RIR: ۱ الی ۲ تکرار
          </span>
        </div>

        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <ToggleRow
            checked={selectedTrainee?.allowAutoSwap !== false}
            onChange={e => onPlanFieldChange('allowAutoSwap', e.target.checked)}
            icon="shuffle"
            label="مجوز جایگزینی حرکات مشابه"
          />
          <ToggleRow
            checked={selectedTrainee?.autoDeload !== false}
            onChange={e => onPlanFieldChange('autoDeload', e.target.checked)}
            icon="shield"
            label="دی‌لود خودکار در افت ریکاوری (زیر ۵۰٪)"
          />
        </div>
      </section>
    </motion.section>
  )
}
