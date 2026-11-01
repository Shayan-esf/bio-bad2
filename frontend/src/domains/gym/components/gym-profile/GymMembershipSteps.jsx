import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Section } from './Section.jsx'

const STEPS = [
  {
    icon: 'mapPin',
    title: 'انتخاب باشگاه',
    desc: 'باشگاه همکار نزدیک خودتان را از فهرست بیوپاد انتخاب و به‌عنوان باشگاه فعال ثبت کنید',
  },
  {
    icon: 'shieldCheck',
    title: 'ورود با گیت هوشمند',
    desc: 'با کارت دیجیتال بیوپاد یا اسکن گیت بدون تماس وارد سالن شوید',
  },
  {
    icon: 'calendar',
    title: 'رزرو سانس و کلاس',
    desc: 'از برنامه روزانه باشگاه سانس یا کلاس دلخواهتان را انتخاب کنید',
  },
  {
    icon: 'chartLine',
    title: 'پایش حضور و پیشرفت',
    desc: 'حضور، ست‌ها و پیشرفت تمرین‌تان در بیوپاد ثبت و پیگیری می‌شود',
  },
]

export function GymMembershipSteps() {
  return (
    <Section
      icon="steps"
      title="چطور از باشگاه استفاده کنم؟"
      hint="از انتخاب باشگاه تا پایش حضور"
      tone="emerald"
    >
      <ol className="relative m-0 p-0 list-none">
        {STEPS.map((step, index) => (
          <li key={step.title} className="relative flex gap-3 pb-4 last:pb-0">
            {index < STEPS.length - 1 && (
              <span className="absolute top-8 start-4 bottom-0 w-px bg-gradient-to-b from-blue-500/40 to-transparent" />
            )}
            <span className="relative z-10 w-8 h-8 rounded-full bg-blue-500/12 text-blue-600 dark:text-blue-300 border border-blue-500/25 flex items-center justify-center shrink-0">
              <Icon name={step.icon} size={14} />
            </span>
            <div className="min-w-0 pt-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-black text-blue-600 dark:text-blue-300">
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
