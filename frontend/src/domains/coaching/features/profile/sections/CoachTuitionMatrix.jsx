import Icon from '@shared/ui/Icon.jsx'
import { formatToman } from '@domains/coaching/lib/format.js'
import { Section } from './Section.jsx'

export function CoachTuitionMatrix({ packages = [], currentPrice, onSelectPackage, isFa = true }) {
  if (!packages.length) return null

  const DEFAULT_FEATURES = {
    single_session: [
      isFa ? 'آنالیز فرم و بیومکانیک حرکات' : 'Form & biomechanics review',
      isFa ? 'اجرای مشترک تمرین (آنلاین/حضوری)' : 'Guided live session',
      isFa ? 'رفع ایرادات پاسچر و تکنیک' : 'Posture correction',
    ],
    monthly_plan: [
      isFa ? 'طراحی روتین تمرینی اختصاصی ۴ هفته‌ای' : '4-week custom workout plan',
      isFa ? 'برنامه غذایی هدفمند و بالانس درشت‌مغذی‌ها' : 'Macro-balanced nutrition plan',
      isFa ? 'پایش هفتگی تغییرات و اصلاح برنامه' : 'Weekly check-in & adjustments',
      isFa ? 'پشتیبانی در پیام‌رسان (تلگرام / بله)' : 'Direct messaging support',
    ],
    vip_coaching: [
      isFa ? 'پایش بیومتریک روزانه و آنالیز مداوم' : 'Daily biometric monitoring',
      isFa ? 'جلسات ویدیویی هفتگی با استاد' : 'Weekly 1-on-1 video call',
      isFa ? 'طراحی فوق‌اختصاصی تمرین و رژیم مسابقه‌ای' : 'Elite competition plan',
      isFa ? 'اولویت اول در پاسخ‌گویی مستقیم مربی' : 'Priority direct line',
    ],
  }

  return (
    <Section
      icon="tag"
      title={isFa ? 'جدول شهریه و پکیج‌های مربیگری' : 'Tuition & Packages'}
      hint={isFa ? 'شفافیت در تعرفه‌ها با امکان انتخاب مستقیم پکیج' : 'Transparent pricing with direct selection'}
      tone="emerald"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {packages.map((pkg, idx) => {
          const isFeatured = idx === 1 || pkg.id === 'monthly_plan' || pkg.recommended
          const features = pkg.features && Array.isArray(pkg.features) && pkg.features.length
            ? pkg.features
            : (DEFAULT_FEATURES[pkg.id] || DEFAULT_FEATURES.monthly_plan)

          return (
            <div
              key={pkg.id || pkg.title}
              className={`relative rounded-2xl p-4 flex flex-col justify-between border transition-all ${
                isFeatured
                  ? 'border-amber-500/50 bg-gradient-to-b from-amber-500/[0.14] via-[var(--surface-2)] to-[var(--surface)] shadow-md shadow-amber-500/10'
                  : 'bg-[var(--surface-2)] border-[var(--sep)]'
              }`}
            >
              {isFeatured && (
                <span className="absolute -top-2.5 start-4 text-[9px] font-black px-2.5 py-0.5 rounded-full bg-amber-500 text-stone-950 shadow-sm flex items-center gap-1">
                  <Icon name="sparkles" size={10} />
                  <span>{isFa ? 'پیشنهاد طلایی مربی' : 'Recommended'}</span>
                </span>
              )}

              <div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <h4 className="text-[13px] font-black text-[var(--label)] m-0">{pkg.title || pkg.name}</h4>
                  <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--sep)] text-[var(--label-2)] shrink-0">
                    {pkg.period || (isFa ? 'ماهانه' : 'Monthly')}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400 tabular-nums">
                    {formatToman(pkg.price)}
                  </span>
                  <span className="text-[10.5px] font-bold text-[var(--label-3)]">
                    {isFa ? 'تومان' : 'Toman'}
                  </span>
                </div>

                {pkg.desc && (
                  <p className="text-[10.5px] text-[var(--label-2)] mt-1.5 leading-relaxed font-medium m-0">
                    {pkg.desc}
                  </p>
                )}

                {/* Features list */}
                <div className="mt-3.5 pt-3 border-t border-[var(--sep)] space-y-2">
                  <div className="text-[10px] font-black text-[var(--label-3)]">
                    {isFa ? 'خدمات این پکیج:' : 'Included features:'}
                  </div>
                  {features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2 text-[11px] text-[var(--label)] font-medium">
                      <span className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon name="check" size={10} />
                      </span>
                      <span className="leading-snug">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectPackage?.(pkg.id)}
                className={`mt-4 w-full py-2.5 px-3 rounded-xl text-[11.5px] font-black flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all ${
                  isFeatured
                    ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 shadow-md shadow-amber-500/20'
                    : 'bg-emerald-500/15 hover:bg-emerald-500 text-emerald-600 dark:text-emerald-300 hover:text-white border border-emerald-500/30'
                }`}
              >
                <Icon name="checkCircle" size={13} />
                <span>{isFa ? 'انتخاب و ثبت درخواست' : 'Select Package'}</span>
              </button>
            </div>
          )
        })}
      </div>
    </Section>
  )
}
