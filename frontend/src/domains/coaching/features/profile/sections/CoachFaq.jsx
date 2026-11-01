import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Section } from './Section.jsx'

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
