import { useState } from 'react'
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
        ? 'ثبت خودکار وزن، درصد چربی و کالری مصرفی و ارسال مستقیم گزارش تغییرات برای مربی جهت بازتنظیم برنامه'
        : 'Automated weight, body fat & calorie sync with your coach for instant adjustments',
      badge: isFa ? 'آنالیز زنده' : 'Live Sync',
      tone: 'border-amber-500/30 bg-amber-500/[0.06] text-amber-500',
    },
    {
      icon: 'shieldCheck',
      title: isFa ? 'گارانتی بازگشت وجه و امنیت مالی بیوپاد' : 'BioPad Payment Protection',
      desc: isFa
        ? 'شهریه پرداختی تا زمان تایید تحویل برنامه توسط شاگرد در صندوق امانی بیوپاد نگهداری و محافظت می‌شود'
        : 'Tuition is held in escrow until plan delivery and initial consultation are confirmed',
      badge: isFa ? 'ضمانت ۱۰۰٪' : 'Guaranteed',
      tone: 'border-emerald-500/30 bg-emerald-500/[0.06] text-emerald-500',
    },
    {
      icon: 'figureRun',
      title: isFa ? 'هوش مصنوعی تصحیح فرم و دایره‌المعارف حرکات' : 'AI Form Review & Exercise Bank',
      desc: isFa
        ? 'ویدیوهای آموزشی استاندارد برای هر حرکت به همراه چک‌لیست بیومکانیک زیر نظر و راهنمایی مستقیم مربی'
        : 'HD exercise video demos with form cues verified and tailored by your coach',
      badge: isFa ? 'تکنیک صحیح' : 'Smart Cues',
      tone: 'border-sky-500/30 bg-sky-500/[0.06] text-sky-500',
    },
    {
      icon: 'chartLine',
      title: isFa ? 'برنامه تمرینی تعاملی و ثبت بدون وقفه رکوردها' : 'Interactive Workout Logger',
      desc: isFa
        ? 'تایمر استراحت هوشمند، محاسبه پیشرفت وزنه (PR) و ثبت تکرارها در حین تمرین با بازخورد مربی'
        : 'Live rest timers, PR tracking and log auto-sync directly into coach portal',
      badge: isFa ? 'تعاملی' : 'Interactive',
      tone: 'border-purple-500/30 bg-purple-500/[0.06] text-purple-500',
    },
  ]

  const coachAdvantages = [
    {
      icon: 'clipboard',
      title: isFa ? 'پنل اختصاصی مدیریت شاگردان و برنامه‌نویسی' : 'Dedicated Coach Command Center',
      desc: isFa
        ? 'داشبورد جامع مدیریت اشتراک‌ها، آنالیز وضعیت بدنی و طراحی فوق‌سریع برنامه‌ها با الگوهای اختصاصی'
        : 'Unified workspace for subscription tracking, body stats and fast plan generation',
      badge: isFa ? 'مدیریت متمرکز' : 'Command Center',
      tone: 'border-amber-500/30 bg-amber-500/[0.06] text-amber-500',
    },
    {
      icon: 'tag',
      title: isFa ? 'سیستم مالی خودکار و تسویه سریع' : 'Automated Billing & Fast Payouts',
      desc: isFa
        ? 'تعریف نامحدود پکیج‌های اختصاصی با درصد تخفیف، صدور آنی فاکتور و تسویه شفاف بدون دردسر'
        : 'Custom pricing tiers, promo discounts, invoice generation and instant payout gateway',
      badge: isFa ? 'شفافیت مالی' : 'Auto Billing',
      tone: 'border-emerald-500/30 bg-emerald-500/[0.06] text-emerald-500',
    },
    {
      icon: 'bell',
      title: isFa ? 'هشدارهای هوشمند عدم تمرین و افت شاگرد' : 'Smart Attrition Alerts',
      desc: isFa
        ? 'تشخیص خودکار شاگردانی که تمرین نکرده‌اند یا از رژیم فاصله گرفته‌اند برای حفظ تعامل و نتایج عالی'
        : 'Smart alerts when trainees miss sessions or lag behind logging schedules',
      badge: isFa ? 'حفظ شاگرد' : 'Retention AI',
      tone: 'border-rose-500/30 bg-rose-500/[0.06] text-rose-500',
    },
    {
      icon: 'globe',
      title: isFa ? 'صفحه اختصاصی برندینگ، ویترین افتخارات و گالری' : 'Personal Coach Landing & Brand',
      desc: isFa
        ? 'پروفایل استاندارد با بنتو گالری تطبیقی، جدول تعرفه‌ها و نشان رسمی فدراسیون در بستر اکوسیستم'
        : 'High-converting public showcase with adaptive bento, honors shelf and verified credentials',
      badge: isFa ? 'برندینگ حرفه‌ای' : 'Verified Pro',
      tone: 'border-sky-500/30 bg-sky-500/[0.06] text-sky-500',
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
      <div className="space-y-3.5">
        {/* Tab Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-[var(--surface-2)] rounded-2xl border border-[var(--sep)]">
          <button
            type="button"
            onClick={() => setActiveTab('trainee')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'trainee'
                ? 'bg-amber-500 text-stone-950 shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="personCircle" size={14} />
            <span>{isFa ? 'مزایای بیوپاد برای شاگرد' : 'For Trainees'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('coach')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'coach'
                ? 'bg-amber-500 text-stone-950 shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="dumbbell" size={14} />
            <span>{isFa ? 'مزایا و امکانات خود مربی' : 'For the Coach'}</span>
          </button>
        </div>

        {/* Tab Intro Banner */}
        <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="font-black text-[var(--label)]">
              {activeTab === 'trainee'
                ? (isFa ? 'چرا دریافت برنامه از مربی در بیوپاد نتیجه‌بخش‌تر است؟' : 'Why training with a BioPad coach works better')
                : (isFa ? 'امکانات اختصاصی که بیوپاد در اختیار این مربی قرار می‌دهد' : 'Exclusive tools BioPad provides to this coach')}
            </span>
          </div>
          <span className="text-[10px] font-bold text-[var(--label-3)]">
            {toPersianDigits(activeItems.length)} {isFa ? 'مزیت کلیدی' : 'key benefits'}
          </span>
        </div>

        {/* Advantage Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {activeItems.map((item, idx) => (
            <div
              key={item.title}
              className={`p-3.5 rounded-2xl border transition-all ${item.tone} flex flex-col justify-between gap-2.5`}
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-[var(--surface-3)] flex items-center justify-center shrink-0 border border-[var(--sep)] text-[var(--label)]">
                      <Icon name={item.icon} size={16} />
                    </span>
                    <h4 className="text-[12px] font-black text-[var(--label)] leading-snug m-0">
                      {item.title}
                    </h4>
                  </div>
                  <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-[var(--surface-3)] text-[var(--label)] border border-[var(--sep)] shrink-0">
                    {item.badge}
                  </span>
                </div>
                <p className="text-[10.5px] text-[var(--label-2)] leading-relaxed m-0 mt-1">
                  {item.desc}
                </p>
              </div>

              <div className="pt-2 border-t border-[var(--sep)] flex items-center gap-1.5 text-[9.5px] font-bold text-emerald-600 dark:text-emerald-400">
                <Icon name="checkCircle" size={11} />
                <span>{isFa ? 'فعال و یکپارچه در این دوره' : 'Active and integrated'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}
