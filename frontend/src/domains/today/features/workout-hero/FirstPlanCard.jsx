import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { profileOf, withProfileUpdated } from '@shared/lib/profile/profile-model.js'
import { buildTailoredTrialPlan, applyTrialPlanToStore } from '@domains/workout/lib/trial-plan.js'
import { CardHeader } from '@shared/ui'

const questions = [
  { key: 'goal', title: 'با چه هدفی می‌خواهی ورزش کنی؟', options: [['hypertrophy', 'عضله‌سازی'], ['fat_loss', 'چربی‌سوزی'], ['strength', 'افزایش قدرت'], ['fitness', 'تناسب اندام']] },
  { key: 'goalDetail', title: 'کدام نتیجه برایت مهم‌تر است؟' },
  { key: 'workoutDaysPerWeek', title: 'چند جلسه در هفته تمرین می‌کنی؟', options: [[2, '۲ جلسه'], [3, '۳ جلسه'], [4, '۴ جلسه'], [5, '۵ جلسه']] },
  { key: 'sessionDurationMinutes', title: 'برای هر جلسه چقدر زمان داری؟', options: [[30, '۳۰ دقیقه'], [45, '۴۵ دقیقه'], [60, '۶۰ دقیقه']] },
  { key: 'trainingIntensity', title: 'شدت تمرین را چطور می‌خواهی؟', options: [['light', 'سبک'], ['moderate', 'متوسط'], ['high', 'زیاد']] },
  { key: 'experienceYears', title: 'چقدر سابقه تمرین داری؟', options: [[0, 'تازه‌کار'], [1, 'حدود یک سال'], [3, '۱ تا ۳ سال'], [5, 'بیش از ۳ سال']] },
]

const goalDetails = {
  hypertrophy: [['balanced', 'عضله‌سازی متعادل'], ['split', 'تمرکز روی گروه‌های عضلانی'], ['upper', 'تأکید روی بالاتنه'], ['lower', 'تأکید روی پایین‌تنه']],
  fat_loss: [['balanced', 'کاهش چربی با تمرین مقاومتی'], ['conditioning', 'آمادگی و تمرین پرتحرک'], ['low_impact', 'تمرین کم‌پرش'], ['muscle', 'حفظ قدرت و عضله']],
  strength: [['foundation', 'قدرت حرکات اصلی'], ['balanced', 'قدرت عمومی بدن'], ['upper', 'تأکید بر قدرت بالاتنه'], ['lower', 'تأکید بر قدرت پایین‌تنه']],
  fitness: [['balanced', 'آمادگی عمومی'], ['conditioning', 'استقامت و تحرک بیشتر'], ['restart', 'بازگشت تدریجی به تمرین'], ['endurance', 'استقامت عضلانی']],
}

function PlanQuestions({ profile, onCreate }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({ goal: goalDetails[profile.goal] ? profile.goal : 'fitness', goalDetail: goalDetails[profile.goal]?.some(([value]) => value === profile.goalDetail) ? profile.goalDetail : (goalDetails[profile.goal] || goalDetails.fitness)[0][0], workoutDaysPerWeek: [2, 3, 4, 5].includes(profile.workoutDaysPerWeek) ? profile.workoutDaysPerWeek : 3, sessionDurationMinutes: [30, 45, 60].includes(profile.sessionDurationMinutes) ? profile.sessionDurationMinutes : 45, trainingIntensity: ['light', 'moderate', 'high'].includes(profile.trainingIntensity) ? profile.trainingIntensity : 'moderate', experienceYears: profile.experienceYears == null || profile.experienceYears < 1 ? 0 : profile.experienceYears <= 1 ? 1 : profile.experienceYears <= 3 ? 3 : 5 })
  const question = questions[step]
  const options = question.key === 'goalDetail' ? goalDetails[answers.goal] || goalDetails.fitness : question.options
  return <div className="flex min-h-0 flex-col" dir="rtl">
    <div className="mb-6 flex gap-1.5" role="progressbar" aria-label="پیشرفت مراحل" aria-valuemin={1} aria-valuemax={questions.length} aria-valuenow={step + 1}>
      {questions.map((item, index) => <div key={item.key} className={`h-1.5 flex-1 rounded-full ${index <= step ? 'bg-sky-600' : 'bg-black/10 dark:bg-white/10'}`} />)}
    </div>
    <main className="min-h-0 flex-1 overflow-y-auto">
      <h2 className="mb-5 text-lg font-black">{question.title}</h2>
      <div className="grid gap-2" role="radiogroup" aria-label={question.title}>
        {options.map(([value, label]) => <button key={value} type="button" role="radio" aria-checked={answers[question.key] === value} onClick={() => { setAnswers(current => ({ ...current, [question.key]: value, ...(question.key === 'goal' && value !== current.goal ? { goalDetail: goalDetails[value][0][0] } : {}) })); if (step < questions.length - 1) setStep(step + 1) }} className={`min-h-12 rounded-2xl border px-4 text-start font-bold ${answers[question.key] === value ? 'border-sky-600 bg-sky-500/10 text-sky-600' : 'border-black/10 bg-[var(--surface-2)]'}`}>{label}</button>)}
      </div>
    </main>
    <footer className="flex shrink-0 justify-between gap-2 pt-4">
      <button type="button" onClick={() => step === questions.length - 1 ? onCreate(answers) : setStep(step + 1)} className="min-h-12 flex-1 rounded-2xl bg-sky-600 px-6 font-bold text-white">{step === questions.length - 1 ? 'ساخت برنامه' : 'مرحله بعد'}</button>
      {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="min-h-12 rounded-2xl bg-[var(--surface-2)] px-5 font-bold">قبلی</button>}
    </footer>
  </div>
}

function PlanDialog({ children, isFa, onClose, questions }) {
  const dialog = useRef(null)
  useEffect(() => {
    const previous = document.activeElement
    const overflow = document.body.style.overflow
    dialog.current.showModal()
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = overflow; previous?.focus?.() }
  }, [])
  return createPortal(<dialog ref={dialog} aria-label={isFa ? 'ساخت برنامه' : 'Create plan'} dir={isFa ? 'rtl' : 'ltr'}
    className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-transparent p-0 backdrop:bg-black/60"
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className={`absolute bottom-0 left-1/2 max-h-[90dvh] w-full max-w-xl -translate-x-1/2 rounded-t-3xl bg-[var(--surface)] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-[var(--label)] ${questions ? 'flex flex-col overflow-hidden' : 'overflow-y-auto'}`}>
      {children}
    </div>
  </dialog>, document.body)
}

export function FirstPlanButton({ className = "mt-4 min-h-12 w-full rounded-xl bg-black px-4 font-bold text-white dark:bg-white dark:text-black" }) {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const profile = profileOf(S, user)
  const [view, setView] = useState(null)
  const close = () => setView(null)
  const create = answers => {
    const equipment = S.equipProfiles?.find(item => item.id === S.activeEquipId)?.equipment
    const plan = buildTailoredTrialPlan({ ...profile, ...answers, accessibleEquipment: equipment || profile.accessibleEquipment }, S)
    if (applyTrialPlanToStore(update, plan, null, isFa)) {
      update(state => Object.assign(state, withProfileUpdated(state, answers)))
      close()
    }
  }
  return <>
    <button type="button" className={className} onClick={() => setView('questions')}>{isFa ? 'شروع ساخت برنامه' : 'Create my plan'}</button>
    {view && <PlanDialog isFa={isFa} onClose={close} questions={view === 'questions'}>
        <div className="mx-auto mb-4 h-1 w-10 shrink-0 rounded-full bg-[var(--label-3)]" />
        <PlanQuestions profile={profile} onCreate={create} />
    </PlanDialog>}
  </>
}

export default function FirstPlanCard() {
  const isFa = baseLang(getLang()) === 'fa'
  return <section className="card blue p-5" data-tone="blue" dir={isFa ? 'rtl' : 'ltr'}>
    <CardHeader title={isFa ? 'اولین برنامه‌ات را بساز' : 'Build your first plan'} icon="dumbbell" tone="blue" showOpen={false} />
    <p className="mt-2 text-sm text-[var(--label-2)]">{isFa ? 'برنامه‌ای متناسب با شرایط و هدف خودت دریافت کن.' : 'Get a plan tailored to your goals.'}</p>
    <FirstPlanButton />
  </section>
}
