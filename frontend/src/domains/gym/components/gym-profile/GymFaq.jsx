import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Section } from './Section.jsx'

const FAQS = [
  {
    q: 'عضویت در باشگاه چطور ثبت می‌شود؟',
    a: 'این باشگاه را از همین صفحه به‌عنوان باشگاه فعال انتخاب کنید؛ سپس شهریه و مدت عضویت را با مدیریت باشگاه هماهنگ کنید. کارت دیجیتال بیوپاد پس از فعال‌سازی صادر می‌شود.',
  },
  {
    q: 'برای ورود به سالن چه چیزی لازم است؟',
    a: 'کارت دیجیتال بیوپاد یا اسکن گیت هوشمند. پس از انتخاب باشگاه، کارت شما در بخش باشگاه‌های متصل در دسترس است.',
  },
  {
    q: 'سانس‌ها و کلاس‌ها را چطور ببینم؟',
    a: 'برنامه روزانه در بخش «ساعات کاری و سانس‌ها» همین صفحه آمده است. برای کلاس‌های گروهی، ظرفیت و ساعت را با باشگاه هماهنگ کنید.',
  },
  {
    q: 'شهریه ماهانه شامل چه چیزهایی است؟',
    a: 'شهریه آزاد باشگاه شامل دسترسی به سالن و امکانات پایه است. کلاس‌های تخصصی، مربی خصوصی یا خدمات تکمیلی ممکن است هزینه جداگانه داشته باشند.',
  },
]

export function GymFaq() {
  const [openFaq, setOpenFaq] = useState(null)
  return (
    <Section
      icon="info"
      title="سوالات متداول"
      hint="پاسخ کوتاه به سوال‌های قبل از عضویت"
    >
      <div className="space-y-2">
        {FAQS.map((item, index) => {
          const open = openFaq === index
          return (
            <div key={item.q} className="rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(open ? null : index)}
                aria-expanded={open}
                aria-controls={`gym-faq-${index}`}
                className="w-full flex items-center gap-2.5 p-3 text-start cursor-pointer"
              >
                <span className="w-6 h-6 rounded-lg bg-blue-500/12 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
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
                <div id={`gym-faq-${index}`} className="px-3 pb-3 ps-11 text-[10.5px] leading-relaxed text-[var(--label-2)]">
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
