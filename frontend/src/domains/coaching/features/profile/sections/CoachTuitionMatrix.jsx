import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { formatToman } from '@domains/coaching/lib/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Section } from './Section.jsx'
import { CoachScheduleFullscreenModal } from '../components/CoachScheduleFullscreenModal.jsx'

export function CoachTuitionMatrix({
  packages = [],
  onlinePackages = [],
  inPersonClasses = [],
  currentPrice,
  onSelectPackage,
  coach,
  isFa = true,
}) {
  const [activeTab, setActiveTab] = useState('online') // 'online' | 'in_person'
  const [showScheduleModal, setShowScheduleModal] = useState(false)

  // Normalize remote/online packages
  const activeOnlinePackages = onlinePackages.length > 0 ? onlinePackages : packages.filter(p => p.category !== 'in_person')
  // Normalize in-person classes & sessions
  const activeInPersonClasses = inPersonClasses.length > 0 ? inPersonClasses : packages.filter(p => p.category === 'in_person')

  const REMOTE_HIGHLIGHTS = [
    {
      icon: 'sparkles',
      title: isFa ? 'مربی مجازی ۲۴/۷' : '24/7 AI Coach',
      desc: isFa ? 'پاسخگویی به سوالات، جایگزینی هوشمند حرکات در باشگاه و راهنمایی مداوم بین جلسات' : 'Instant Q&A, exercise swaps and real-time routine advice',
    },
    {
      icon: 'figureRun',
      title: isFa ? 'برنامه تعاملی در اپ' : 'Interactive App Plan',
      desc: isFa ? 'نمایش ویدئوی استاندارد اجرای حرکات، ثبت ست‌ها، وزنه‌ها و تایمر استراحت' : 'Form video cues, sets & weight logging with rest timer',
    },
    {
      icon: 'video',
      title: isFa ? 'آنالیز ویدیویی تکنیک' : 'Video Form Review',
      desc: isFa ? 'آپلود ویدئوی اجرای حرکات در اپ و دریافت فیدبک صوتی/متنی تکنیک از استاد' : 'Submit lift videos for personal audio & text biomechanical feedback',
    },
    {
      icon: 'chartLine',
      title: isFa ? 'پایش بیومتریک هفتگی' : 'Weekly Biometrics',
      desc: isFa ? 'چک‌این منظم وزن و تغییرات بدنی و بازتنظیم هوشمند کالری و فشار تمرین' : 'Weight & progress tracking with automatic macro adjustments',
    },
  ]

  return (
    <Section
      icon="tag"
      title={isFa ? 'خدمات، پکیج‌ها و کلاس‌های مربی' : 'Services, Packages & Classes'}
      hint={isFa ? 'تفکیک شفاف خدمات غیرحضوری و کلاس‌های حضوری با ثبت‌نام مستقیم' : 'Online coaching and in-person gym classes'}
      tone="emerald"
    >
      {/* Segmented Control / Tab Switcher */}
      <div className="p-1 rounded-xl sm:rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-stretch gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('online')}
          className={`flex-1 py-2 sm:py-2.5 px-2 rounded-lg sm:rounded-xl text-xs sm:text-[13px] font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'online'
              ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs border border-[var(--sep)]'
              : 'text-[var(--label-3)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="sparkles" size={14} className={activeTab === 'online' ? 'text-amber-500' : ''} />
          <span>{isFa ? 'خدمات غیرحضوری' : 'Online & Virtual Packages'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('in_person')}
          className={`flex-1 py-2 sm:py-2.5 px-2 rounded-lg sm:rounded-xl text-xs sm:text-[13px] font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'in_person'
              ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs border border-[var(--sep)]'
              : 'text-[var(--label-3)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="dumbbell" size={14} className={activeTab === 'in_person' ? 'text-amber-500' : ''} />
          <span>{isFa ? 'کلاس‌ها و مربیگری' : 'In-Person Gym Classes'}</span>
        
        </button>
      </div>

      {/* Tab 1: Remote & Virtual Coaching */}
      {activeTab === 'online' && (
        <div className="mt-3.5 space-y-3.5">
          {/* Spotlight on Remote & Virtual Features */}
          <div className="rounded-xl sm:rounded-2xl p-3 sm:p-4 bg-[var(--surface-2)]/60 border border-[var(--sep)]">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-1.5 text-xs font-black text-[var(--label)]">
                <Icon name="sparkles" size={14} className="text-amber-500" />
                <span>{isFa ? 'مزایای خدمات غیرحضوری و مربی مجازی' : 'Remote & Virtual Highlights'}</span>
              </div>
           
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
              {REMOTE_HIGHLIGHTS.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-[var(--surface)] border border-[var(--sep)]/70 flex items-start gap-2.5"
                >
                  <span className="w-7 h-7 rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon name={item.icon} size={13} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold text-[var(--label)] leading-snug">{item.title}</div>
                    <div className="text-[10.5px] text-[var(--label-3)] leading-relaxed mt-0.5 font-medium">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Remote Packages Stack — Clean single column cards for .narrow view with balanced breathing room */}
          <div className="space-y-4 pt-1.5">
            {activeOnlinePackages.map((pkg, idx) => {
              const isFeatured = idx === 0 || pkg.recommended || pkg.id === 'monthly_plan'
              const isVip = pkg.id === 'vip_coaching' || pkg.badge?.includes('VIP') || pkg.badge?.includes('ویژه')
              const features = pkg.features || []

              // Distinct theme styling per tier
              const cardTheme = isFeatured
                ? 'border-2 border-amber-500/50 dark:border-amber-400/40 bg-gradient-to-b from-amber-500/[0.08] via-[var(--surface-2)] to-[var(--surface)] shadow-xs'
                : isVip
                ? 'border-2 border-purple-500/35 dark:border-purple-400/35 bg-gradient-to-b from-purple-500/[0.07] via-[var(--surface-2)] to-[var(--surface)] shadow-xs'
                : 'border border-[var(--sep)] bg-[var(--surface-2)]/70 hover:bg-[var(--surface-2)] shadow-xs'

              const badgeTheme = isFeatured
                ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-stone-950 shadow-xs'
                : isVip
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-xs'
                : 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-500/30 shadow-xs'

              const priceColor = isFeatured
                ? 'text-amber-600 dark:text-amber-400'
                : isVip
                ? 'text-purple-600 dark:text-purple-300'
                : 'text-[var(--label)]'

              const buttonTheme = isFeatured
                ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 shadow-xs'
                : isVip
                ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-xs'
                : 'bg-[var(--surface)] hover:bg-sky-500 hover:text-white text-[var(--label)] border border-[var(--sep)] hover:border-sky-500/30'

              return (
                <div
                  key={pkg.id || idx}
                  className={`relative rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-all ${cardTheme}`}
                >
                  {pkg.badge && (
                    <span className={`absolute -top-2.5 start-4 text-[10px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 ${badgeTheme}`}>
                      <Icon name="sparkles" size={10} />
                      <span>{pkg.badge}</span>
                    </span>
                  )}

                  <div>
                    {/* Header Row: Title & Period */}
                    <div className="flex items-start justify-between gap-2 mt-0.5">
                      <h4 className="text-[13.5px] sm:text-[14.5px] font-black text-[var(--label)] m-0 leading-snug">
                        {pkg.title}
                      </h4>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--sep)] text-[var(--label-2)] shrink-0">
                        {pkg.period || (isFa ? 'ماهانه' : 'Monthly')}
                      </span>
                    </div>

                    {/* Price Row */}
                    <div className="mt-2.5 flex items-baseline gap-1.5">
                      <span className={`text-xl sm:text-2xl font-black tabular-nums ${priceColor}`}>
                        {formatToman(pkg.price)}
                      </span>
                      <span className="text-[10.5px] font-bold text-[var(--label-3)]">
                        {isFa ? 'تومان' : 'Toman'}
                      </span>
                    </div>

                    {pkg.desc && (
                      <p className="text-[11.5px] text-[var(--label-2)] mt-2 leading-relaxed font-medium m-0">
                        {pkg.desc}
                      </p>
                    )}

                    {features.length > 0 && (
                      <div className="mt-3.5 pt-3 border-t border-[var(--sep)]/70 space-y-2">
                        <div className="text-[10.5px] font-bold text-[var(--label-3)]">
                          {isFa ? 'ویژگی‌های این پکیج آنلاین:' : 'Included in this plan:'}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {features.map((feat, fIdx) => (
                            <div key={fIdx} className="flex items-start gap-2 text-[11px] sm:text-[11.5px] text-[var(--label-2)] leading-snug">
                              <span className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                                <Icon name="check" size={10} />
                              </span>
                              <span>{feat}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPackage?.(pkg.id)}
                    className={`mt-4 w-full py-2.5 sm:py-3 px-3 rounded-xl sm:rounded-2xl text-xs sm:text-[13px] font-black flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all ${buttonTheme}`}
                  >
                    <Icon name="checkCircle" size={13} />
                    <span>
                      {isVip
                        ? (isFa ? 'انتخاب پکیج VIP' : 'Select VIP Plan')
                        : isFeatured
                        ? (isFa ? 'انتخاب پکیج آنلاین' : 'Select Online Plan')
                        : (isFa ? 'انتخاب ارزیابی آنلاین' : 'Select Online Review')}
                    </span>
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Tab 2: In-Person Gym Classes & Sessions */}
      {activeTab === 'in_person' && (
        <div className="mt-3.5 space-y-3.5">
          <div className="p-3 sm:p-3.5 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Icon name="dumbbell" size={16} />
              </span>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black text-[var(--label)] truncate">
                  {isFa ? 'سانس‌ها و مربیگری حضوری' : 'Gym Classes & In-Person Sessions'}
                </div>
                <div className="text-[10.5px] sm:text-[11px] text-[var(--label-3)] font-medium mt-0.5 truncate">
                  {isFa ? 'تمرین زیر نظر مستقیم مربی در سالن و جایگاه اختصاصی' : 'Hands-on coaching at the gym'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowScheduleModal(true)}
              className="w-full sm:w-auto px-4 py-2 sm:py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-stone-950 text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs shrink-0"
            >
              <Icon name="calendar" size={14} />
              <span>{isFa ? 'مشاهده جدول زمان‌بندی هفتگی' : 'Weekly Timetable'}</span>
              <Icon name="expand" size={12} />
            </button>
          </div>

          <div className="space-y-4 pt-1.5">
            {activeInPersonClasses.map((item, idx) => {
              const isFull = item.isFull || (item.freeSeats === 0)
              const features = item.features || []

              return (
                <div
                  key={item.id || idx}
                  className="rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-[var(--surface-2)]/70 border border-[var(--sep)] flex flex-col justify-between shadow-xs transition-all hover:bg-[var(--surface-2)]"
                >
                  <div>
                    {/* Header Row: Title & Chips */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-[13.5px] sm:text-[14.5px] font-black text-[var(--label)] m-0 leading-snug">
                          {item.title}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/12 text-amber-600 dark:text-amber-300">
                            {item.tier}
                          </span>
                          {item.level && (
                            <span className="text-[9.5px] text-[var(--label-3)]">
                              • {item.level}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Status / Seats Pill */}
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 border ${
                          isFull
                            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                        }`}
                      >
                        {isFull
                          ? (isFa ? 'تکمیل ظرفیت' : 'Fully Booked')
                          : (isFa ? `${toPersianDigits(item.freeSeats)} جای خالی` : `${item.freeSeats} seats left`)}
                      </span>
                    </div>

                    {/* Schedule & Venue info */}
                    <div className="mt-3 p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)]/70 space-y-1.5">
                      {item.schedule && (
                        <div className="flex items-center gap-2 text-[11px] font-medium text-[var(--label-2)]">
                          <Icon name="calendar" size={12} className="text-amber-500 shrink-0" />
                          <span>{item.schedule}</span>
                        </div>
                      )}
                      {item.venue && (
                        <div className="flex items-center gap-2 text-[11px] font-medium text-[var(--label-3)]">
                          <Icon name="house" size={12} className="shrink-0" />
                          <span>{item.venue}</span>
                        </div>
                      )}
                    </div>

                    {/* Price */}
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400 tabular-nums">
                        {formatToman(item.price)}
                      </span>
                      <span className="text-[10.5px] font-bold text-[var(--label-3)]">
                        {isFa ? 'تومان' : 'Toman'}
                      </span>
                      {item.period && (
                        <span className="text-[10px] text-[var(--label-3)] font-medium">
                          / {item.period}
                        </span>
                      )}
                    </div>

                    {/* Features list */}
                    {features.length > 0 && (
                      <div className="mt-3.5 pt-3 border-t border-[var(--sep)]/70 space-y-2">
                        <div className="text-[10.5px] font-bold text-[var(--label-3)]">
                          {isFa ? 'مزایای این سانس حضوری:' : 'Class perks:'}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {features.map((feat, fIdx) => (
                            <div key={fIdx} className="flex items-start gap-2 text-[11px] sm:text-[11.5px] text-[var(--label-2)] leading-snug">
                              <span className="w-4 h-4 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                                <Icon name="check" size={10} />
                              </span>
                              <span>{feat}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPackage?.(item.id)}
                    className={`mt-4 w-full py-2.5 sm:py-3 px-3 rounded-xl sm:rounded-2xl text-xs sm:text-[13px] font-black flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all ${
                      isFull
                        ? 'bg-[var(--surface-3)] text-[var(--label-3)] border border-[var(--sep)]'
                        : 'bg-amber-500 hover:bg-amber-400 text-stone-950 shadow-xs'
                    }`}
                  >
                    <Icon name={isFull ? 'clock' : 'checkCircle'} size={13} />
                    <span>
                      {isFull
                        ? (isFa ? 'رزرو نوبت لیست انتظار' : 'Join Waitlist')
                        : (isFa ? 'درخواست ثبت‌نام در کلاس' : 'Register for Class')}
                    </span>
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Fullscreen Weekly Class Schedule Modal */}
      <CoachScheduleFullscreenModal
        isOpen={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        coach={coach}
        inPersonClasses={activeInPersonClasses}
        onSelectClass={item => {
          onSelectPackage?.(item.id)
          setShowScheduleModal(false)
        }}
        isFa={isFa}
      />
    </Section>
  )
}
