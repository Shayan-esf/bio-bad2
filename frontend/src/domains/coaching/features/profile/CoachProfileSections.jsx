import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

// The static, editorial half of the coach profile: shared card shell, the coaching process
// timeline and the pre-request FAQ. Split from the view page because none of it depends on
// fetched coach state.
export function Section({ icon, title, hint, children, tone = 'amber' }) {
  const toneClass = {
    amber: 'bg-amber-500/12 text-amber-600 dark:text-amber-300',
    sky: 'bg-sky-500/12 text-sky-600 dark:text-sky-300',
    emerald: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300',
  }[tone]

  return (
    <section className="rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
      <div className="flex items-center gap-2.5 px-4 sm:px-5 pt-4">
        <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${toneClass}`}>
          <Icon name={icon} size={16} />
        </span>
        <div className="min-w-0">
          <h3 className="text-[13.5px] sm:text-sm font-black text-[var(--label)] m-0 truncate">{title}</h3>
          {hint && <p className="text-[10.5px] text-[var(--label-3)] font-medium mt-0.5 m-0 truncate">{hint}</p>}
        </div>
      </div>
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3">{children}</div>
    </section>
  )
}

const PROCESS_STEPS = isFa => [
  {
    icon: 'clipboard',
    title: isFa ? 'آنالیز اولیه' : 'Initial assessment',
    desc: isFa
      ? 'بررسی هدف، سابقه تمرین، محدودیت‌ها و آنالیز ترکیب بدنی قبل از شروع'
      : 'Goal, training history, limitations and body composition reviewed before day one',
  },
  {
    icon: 'target',
    title: isFa ? 'طراحی برنامه اختصاصی' : 'Custom plan',
    desc: isFa
      ? 'برنامه تمرین و تغذیه بر اساس سطح، امکانات و سبک زندگی شما نوشته می‌شود'
      : 'Training and nutrition written around your level, equipment and lifestyle',
  },
  {
    icon: 'chartLine',
    title: isFa ? 'پایش هفتگی' : 'Weekly check-in',
    desc: isFa
      ? 'ارسال ویدیو فرم و تصاویر پیشرفت، بررسی و بازخورد هفتگی مربی'
      : 'Form videos and progress photos reviewed with weekly coach feedback',
  },
  {
    icon: 'swap',
    title: isFa ? 'اصلاح مسیر' : 'Course correction',
    desc: isFa
      ? 'تنظیم حجم، شدت و رژیم بر اساس بازخورد بدن تا رسیدن به هدف'
      : 'Volume, intensity and nutrition adjusted from your body’s feedback',
  },
]

export function CoachProcessTimeline({ isFa }) {
  const steps = PROCESS_STEPS(isFa)
  return (
    <Section
      icon="steps"
      title={isFa ? 'مراحل همکاری با مربی' : 'How coaching works'}
      hint={isFa ? 'از اولین آنالیز تا اصلاح مسیر' : 'From first assessment to course correction'}
      tone="sky"
    >
      <ol className="relative m-0 p-0 list-none">
        {steps.map((step, index) => (
          <li key={step.title} className="relative flex gap-3 pb-4 last:pb-0">
            {index < steps.length - 1 && (
              <span className="absolute top-8 start-4 bottom-0 w-px bg-gradient-to-b from-amber-500/40 to-transparent" />
            )}
            <span className="relative z-10 w-8 h-8 rounded-full bg-amber-500/12 text-amber-600 dark:text-amber-300 border border-amber-500/25 flex items-center justify-center shrink-0">
              <Icon name={step.icon} size={14} />
            </span>
            <div className="min-w-0 pt-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-black text-amber-600 dark:text-amber-300">
                  {toPersianDigits(index + 1)}
                </span>
                <h4 className="text-[12px] font-black text-[var(--label)] m-0">{step.title}</h4>
              </div>
              <p className="text-[10.5px] text-[var(--label-2)] leading-relaxed m-0 mt-0.5">{step.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}

const FAQS = isFa => [
  {
    q: isFa ? 'درخواست مربیگری چطور ثبت می‌شود؟' : 'How do I request coaching?',
    a: isFa
      ? 'از همین صفحه دکمه «درخواست برنامه از این مربی» را بزنید، پکیج و هدفتان را انتخاب کنید. درخواست برای بررسی به مربی ارسال می‌شود و پس از تأیید، مربی اختصاصی شما فعال می‌شود.'
      : 'Tap “Request coaching” on this page, choose a package and your goal. The coach reviews it and, once approved, becomes your dedicated coach.',
  },
  {
    q: isFa ? 'برنامه هر چند وقت یک‌بار به‌روزرسانی می‌شود؟' : 'How often is the plan updated?',
    a: isFa
      ? 'برنامه پایه اختصاصی است و بر اساس پایش هفتگی، حجم، شدت و رژیم در صورت نیاز اصلاح می‌شود.'
      : 'Your base plan is custom, and weekly check-ins drive any changes to volume, intensity and nutrition.',
  },
  {
    q: isFa ? 'پشتیبانی مربی شامل چه مواردی است؟' : 'What does coach support include?',
    a: isFa
      ? 'پاسخ‌گویی در پیام‌رسان، بررسی فرم حرکات، بازخورد روی تصاویر پیشرفت و تنظیم برنامه در طول دوره.'
      : 'Messaging, form reviews, feedback on progress photos and plan adjustments throughout the period.',
  },
  {
    q: isFa ? 'اگر تمرین یا رژیم را نتوانم اجرا کنم چه می‌شود؟' : 'What if I can’t follow the plan?',
    a: isFa
      ? 'به مربی اطلاع بدهید؛ برنامه بر اساس زمان، تجهیزات و شرایط شما بازطراحی می‌شود، نه اینکه رها شود.'
      : 'Tell your coach. The plan is rebuilt around your time, equipment and situation instead of being abandoned.',
  },
]

export function CoachFaq({ isFa }) {
  const [openFaq, setOpenFaq] = useState(null)
  return (
    <Section
      icon="info"
      title={isFa ? 'سوالات متداول' : 'Frequently asked questions'}
      hint={isFa ? 'پاسخ کوتاه به سوال‌های قبل از شروع' : 'Short answers before you start'}
    >
      <div className="space-y-2">
        {FAQS(isFa).map((item, index) => {
          const open = openFaq === index
          return (
            <div key={item.q} className="rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(open ? null : index)}
                aria-expanded={open}
                aria-controls={`coach-faq-${index}`}
                className="w-full flex items-center gap-2.5 p-3 text-start cursor-pointer"
              >
                <span className="w-6 h-6 rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                  <Icon name="info" size={12} />
                </span>
                <span className="flex-1 min-w-0 text-[11.5px] font-black text-[var(--label)]">{item.q}</span>
                <Icon
                  name="chevronDown"
                  size={14}
                  className={`text-[var(--label-3)] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                />
              </button>
              {open && (
                <div id={`coach-faq-${index}`} className="px-3 pb-3 ps-11 text-[10.5px] leading-relaxed text-[var(--label-2)]">
                  {item.a}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Section>
  )
}
