import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Section } from './Section.jsx'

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
