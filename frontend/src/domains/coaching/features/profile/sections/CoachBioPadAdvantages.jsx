import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Section } from './Section.jsx'

export function CoachBioPadAdvantages({ isFa = true }) {
  const [activeTab, setActiveTab] = useState('trainee') // 'trainee' | 'coach'

  const traineeAdvantages = [
    {
      icon: 'sparkles',
      title: isFa ? 'پایش بیومتریک و ترکیب بدنی هوشمند' : 'Smart Biometric Tracking',
      desc: isFa
        ? 'ثبت خودکار وزن، درصد چربی و کالری مصرفی با همگام‌سازی لحظه‌ای جهت بازتنظیم هوشمند برنامه'
        : 'Automated weight, body fat & calorie sync with your coach for instant adjustments',
    },
    {
      icon: 'shieldCheck',
      title: isFa ? 'گارانتی تحویل و حفاظت مالی بیوپاد' : 'BioPad Payment Protection',
      desc: isFa
        ? 'شهریه پرداختی تا زمان تایید تحویل برنامه توسط شاگرد در صندوق امانی بیوپاد با امنیت ۱۰۰٪ نگهداری می‌شود'
        : 'Tuition is held in escrow until plan delivery and initial consultation are confirmed',
    },
    {
      icon: 'figureRun',
      title: isFa ? 'دستیار هوشمند فرم و دایره‌المعارف حرکات' : 'AI Form Review & Exercise Bank',
      desc: isFa
        ? 'ویدیوهای آموزشی استاندارد برای هر حرکت به همراه چک‌لیست بیومکانیک زیر نظر و راهنمایی مستقیم مربی'
        : 'HD exercise video demos with form cues verified and tailored by your coach',
    },
    {
      icon: 'chartLine',
      title: isFa ? 'برنامه تمرینی تعاملی و ثبت بدون وقفه رکوردها' : 'Interactive Workout Logger',
      desc: isFa
        ? 'تایمر استراحت هوشمند، محاسبه خودکار پیشرفت وزنه (PR) و ثبت تکرارها در حین تمرین در سالن'
        : 'Live rest timers, PR tracking and log auto-sync directly into coach portal',
    },
  ]

  const coachAdvantages = [
    {
      icon: 'clipboard',
      title: isFa ? 'پنل اختصاصی مدیریت شاگردان و برنامه‌نویسی' : 'Dedicated Coach Command Center',
      desc: isFa
        ? 'داشبورد جامع مدیریت اشتراک‌ها، آنالیز وضعیت بدنی و طراحی فوق‌سریع برنامه‌ها با الگوهای اختصاصی'
        : 'Unified workspace for subscription tracking, body stats and fast plan generation',
    },
    {
      icon: 'tag',
      title: isFa ? 'سیستم مالی خودکار و تسویه شفاف' : 'Automated Billing & Payouts',
      desc: isFa
        ? 'تعریف نامحدود پکیج‌های اختصاصی، صدور آنی فاکتور و تسویه شفاف بدون دردسر'
        : 'Custom pricing tiers, promo discounts, invoice generation and instant payout gateway',
    },
    {
      icon: 'bell',
      title: isFa ? 'هشدارهای هوشمند عدم تمرین و افت شاگرد' : 'Smart Attrition Alerts',
      desc: isFa
        ? 'تشخیص خودکار شاگردانی که تمرین نکرده‌اند یا از رژیم فاصله گرفته‌اند برای حفظ تعامل و نتایج عالی'
        : 'Smart alerts when trainees miss sessions or lag behind logging schedules',
    },
    {
      icon: 'globe',
      title: isFa ? 'صفحه اختصاصی برندینگ و ویترین افتخارات' : 'Personal Coach Landing & Brand',
      desc: isFa
        ? 'پروفایل استاندارد با بنتو گالری تطبیقی، جدول تعرفه‌ها و نشان رسمی فدراسیون در بستر اکوسیستم'
        : 'High-converting public showcase with adaptive bento, honors shelf and verified credentials',
    },
  ]

  const activeItems = activeTab === 'trainee' ? traineeAdvantages : coachAdvantages

  return (
    <Section
      icon="shieldCheck"
      title={isFa ? 'مزایای اکوسیستم بیوپاد برای مربی و شاگرد' : 'BioPad Ecosystem Advantages'}
      hint={isFa ? 'هم‌افزایی مربی حرفه‌ای و ابزارهای هوشمند بیوپاد' : 'Synergy of elite coaching & smart tooling'}
      tone="amber"
    >
      <div className="space-y-2.5 sm:space-y-3">
        {/* Sleek Tab Selector */}
        <div className="p-1 bg-[var(--surface-2)] rounded-xl sm:rounded-2xl border border-[var(--sep)] flex items-stretch gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('trainee')}
            className={`flex-1 py-1.5 sm:py-2 px-2.5 rounded-lg sm:rounded-xl text-[11.5px] sm:text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'trainee'
                ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs border border-[var(--sep)]'
                : 'text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="personCircle" size={13} className={activeTab === 'trainee' ? 'text-amber-500' : ''} />
            <span>{isFa ? 'مزایای بیوپاد برای شاگرد' : 'For Trainees'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('coach')}
            className={`flex-1 py-1.5 sm:py-2 px-2.5 rounded-lg sm:rounded-xl text-[11.5px] sm:text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'coach'
                ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs border border-[var(--sep)]'
                : 'text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="dumbbell" size={13} className={activeTab === 'coach' ? 'text-amber-500' : ''} />
            <span>{isFa ? 'مزایا و امکانات خود مربی' : 'For the Coach'}</span>
          </button>
        </div>

        {/* Advantage Cards Grid — Single-column on mobile for clarity and breathing room */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-2.5">
          {activeItems.map((item) => (
            <div
              key={item.title}
              className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/50 hover:bg-[var(--surface-2)] transition-all flex items-start gap-2.5"
            >
              <span className="w-8 h-8 rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0 border border-amber-500/20 mt-0.5">
                <Icon name={item.icon} size={15} />
              </span>

              <div className="min-w-0 flex-1">
                <h4 className="text-[12px] sm:text-[12.5px] font-black text-[var(--label)] leading-snug m-0">
                  {item.title}
                </h4>
                <p className="text-[10px] sm:text-[10.5px] text-[var(--label-2)] leading-relaxed m-0 mt-1 font-medium">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}
