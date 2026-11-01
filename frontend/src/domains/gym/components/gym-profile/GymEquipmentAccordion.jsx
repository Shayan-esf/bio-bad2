import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Section } from './Section.jsx'

export function GymEquipmentAccordion({ gym = {} }) {
  const [openZones, setOpenZones] = useState({ cardio: true, freeWeights: false })

  const toggleZone = key => {
    setOpenZones(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const ZONES = [
    {
      key: 'cardio',
      title: 'دستگاه‌های هوازی و کاردیو',
      icon: 'figureRun',
      count: '۱۲ دستگاه',
      brand: gym.cardioBrand || 'Technogym / Matrix',
      tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20',
      items: [
        'تردمیل‌های هوشمند با مانیتور لمسی و شیب برقی',
        'الپتیکال و اسکی‌فضایی مجهز به سنسور ضربان قلب',
        'دوچرخه ثابت اسپینینگ و مبله',
        'دستگاه قایقی کانسپت ۲ (Concept 2 RowErg)',
        'استپ‌میل پله‌نورد حرفه‌ای (StairMaster)',
      ],
    },
    {
      key: 'freeWeights',
      title: 'وزنه آزاد، دمبل و هالتر المپیک',
      icon: 'barbell',
      count: 'ست کامل تا ۶۰ کیلو',
      brand: gym.weightsBrand || 'Eleiko / Rogue',
      tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
      items: [
        'رک دمبل جفتی سنگین از ۲.۵ تا ۶۰ کیلوگرم',
        'میله هالترهای استاندارد مسابقه‌ای المپیک',
        'صفحه وزنه‌های تمام لاستیکی ضدضربه (Bumper Plates)',
        'نیمکت‌های مدرج چندحالته و نیمکت فیله کمر',
        'پاور رک و استند اسکوات فولادی ایمن',
      ],
    },
    {
      key: 'machines',
      title: 'دستگاه‌های سیم‌کش و بدنسازی تفکیکی',
      icon: 'dumbbell',
      count: '۲۴ ایستگاه تخصصی',
      brand: gym.machinesBrand || 'DHZ / Life Fitness',
      tone: 'text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20',
      items: [
        'پرس پا ۴۵ درجه و هاگ اسکوات سنگین',
        'دستگاه لت زیربغل و قایقی سیم‌کش دوبل',
        'دستگاه اسمیت با وزنه تعادل هیدرولیکی',
        'ایزوله جلو ران و پشت ران نشسته/خوابیده',
        'کراس‌اور چندکاره هشت ایستگاه با قرقره متحرک',
        'دستگاه فلای پروانه و سرشانه اهرمی',
      ],
    },
    {
      key: 'functional',
      title: 'کراس‌فیت، تی‌آر‌ایکس و تمرینات فانکشنال',
      icon: 'flame',
      count: 'زون اختصاصی',
      brand: 'CrossFit Certified Zone',
      tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20',
      items: [
        'بتل روپ (طناب ضخیم جنگی ۱۰ متری)',
        'دارحلقه ژیمناستیک و مانکی بار',
        'کتل‌بل‌های مسابقه‌ای از ۸ تا ۳۲ کیلوگرم',
        'جعبه‌های چوبی پلیومتریک (Plyo Box)',
        'بندهای تعلیقی تی‌آر‌ایکس (TRX Suspension)',
        'ایربایک مسابقه‌ای و اسکی‌ارگ (SkiErg)',
      ],
    },
    {
      key: 'recovery',
      title: 'زون ریکاوری، ماساژ و استرچینگ',
      icon: 'heart',
      count: 'سالن آرامش',
      brand: 'BioPad Recovery Lab',
      tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      items: [
        'گان ماساژور ضربه‌ای عمیق (Percussion Gun)',
        'فوم رولرهای متراکم و توپ‌های رهاسازی میوفاشیال',
        'تشک‌های ضخیم پیلاتس و کش‌های موبیلیتی',
        'سونای خشک و بخار فنلاندی',
        'حوضچه آب سرد ریکاوری و دوش شوک',
      ],
    },
  ]

  return (
    <Section
      icon="barbell"
      title="تفکیک دستگاه‌ها و تجهیزات تخصصی سالن"
      hint="مشاهده تجهیزات و امکانات هر زون ورزشی (بازشونده)"
      tone="blue"
    >
      <div className="space-y-2.5">
        {ZONES.map(zone => {
          const isOpen = Boolean(openZones[zone.key])
          return (
            <div
              key={zone.key}
              className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/70 overflow-hidden shadow-2xs transition-all"
            >
              <button
                type="button"
                onClick={() => toggleZone(zone.key)}
                aria-expanded={isOpen}
                aria-controls={`zone-${zone.key}-content`}
                className="w-full p-3 flex items-center justify-between gap-3 text-start cursor-pointer hover:bg-[var(--surface-2)] focus-visible:ring-2 focus-visible:ring-blue-500/50 outline-none transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${zone.tone}`}>
                    <Icon name={zone.icon} size={15} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[12px] font-black text-[var(--label)] truncate">
                      {zone.title}
                    </div>
                    <div className="text-[9.5px] text-[var(--label-3)] font-medium truncate mt-0.5">
                      برند: {zone.brand} · {zone.count}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[9px] font-black text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md">
                    {toPersianDigits(zone.items.length)} قلم
                  </span>
                  <Icon
                    name="chevronDown"
                    size={14}
                    className={`text-[var(--label-3)] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </div>
              </button>

              {isOpen && (
                <div
                  id={`zone-${zone.key}-content`}
                  role="region"
                  aria-label={zone.title}
                  className="p-3 pt-0 border-t border-[var(--sep)]/50 grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-2 animate-in fade-in duration-200"
                >
                  {zone.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] flex items-center gap-2"
                    >
                      <Icon name="check" size={12} className="text-emerald-500 shrink-0" />
                      <span className="text-[10.5px] font-medium text-[var(--label-2)] min-w-0 flex-1 truncate">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Section>
  )
}
