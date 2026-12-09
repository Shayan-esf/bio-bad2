import React, { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ProfilePortal, SocialAvatar, VerifiedBadge } from './ProfileShared.jsx'

/** Animated diagonal/horizontal background marquee (mirrors GymMane's NameTicker) */
export function NameTicker({ text = 'BIOPAD', className = '' }) {
  const repeated = `${text}  ·  ${text}  ·  ${text}  ·  ${text}  ·  `
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden flex flex-col justify-center gap-1 ${className}`}
    >
      {[0, 1, 2, 3, 4, 5].map(row => (
        <div
          key={row}
          className="whitespace-nowrap text-[64px] sm:text-[84px] font-black leading-[0.9] tracking-tighter opacity-[0.06]"
          style={{
            transform: `translateX(${row % 2 === 0 ? '-6%' : '4%'})`,
          }}
        >
          {repeated}
        </div>
      ))}
    </div>
  )
}

/** Concentric expanding story rings around avatar (mirrors GymMane's StoryRings) */
export function StoryRings({ size = 136 }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <div
        style={{ width: size + 18, height: size + 18 }}
        className="rounded-full border border-white/45 animate-ping"
      />
      <div
        style={{ width: size + 14, height: size + 14 }}
        className="absolute rounded-full border-2 border-white/55"
      />
    </div>
  )
}

/**
 * Interactive Monthly Recap Story Modal (mirrors GymMane's RecapScreen):
 * Tap right/left to step through story slides, with progress bars & shareable summary card.
 */
export default function MonthlyRecapModal({
  displayName,
  handle,
  badge,
  photoUrl,
  avatarId,
  recap,
  onShare,
  onClose,
  isFa = true,
}) {
  const fmt = n => (isFa ? toPersianDigits(n) : String(n))

  const slides = useMemo(() => {
    const list = [
      {
        id: 'hello',
        bg: 'from-[#0F172A] via-[#1E293B] to-[#0284C7]',
        ticker: displayName,
        eyebrow: isFa ? `خلاصه ${recap.monthName} ${fmt(recap.year)}` : `${recap.monthName} ${recap.year} Recap`,
        title: displayName,
        subtitle: isFa
          ? 'مرور سریع عملکرد و دستاوردهای این ماهت'
          : 'A quick look back at your training month',
        isHero: true,
      },
      {
        id: 'workouts',
        bg: 'from-[#18181B] via-[#7C2D12] to-[#EA580C]',
        ticker: isFa ? 'تمرین' : 'WORKOUTS',
        eyebrow: isFa ? 'تعداد جلسات' : 'SESSIONS LOGGED',
        bigValue: fmt(recap.workouts),
        unit: isFa ? 'جلسه تمرین' : 'workouts',
        subtitle: recap.workouts > 0
          ? (isFa ? 'هر جلسه یک قدم نزدیک‌تر به بهترین نسخه خودت.' : 'Every session counts toward lasting progress.')
          : (isFa ? 'هنوز در این ماه تمرینی ثبت نشده — همین امروز شروع کن!' : 'No sessions logged this month yet — start today!'),
      },
      {
        id: 'volume',
        bg: 'from-[#0F172A] via-[#1E3A8A] to-[#2563EB]',
        ticker: isFa ? 'قدرت' : 'VOLUME',
        eyebrow: isFa ? 'حجم جابه‌جا شده' : 'TOTAL LIFTED',
        bigValue: recap.volumeSpan.value,
        unit: recap.volumeSpan.unit,
        subtitle: isFa
          ? `در مجموع ${fmt(recap.sets)} ست تمرینی و ${recap.timeSpan.value} ${recap.timeSpan.unit} زمان مفید`
          : `${recap.sets} sets across ${recap.timeSpan.value} ${recap.timeSpan.unit} of active training`,
      },
      {
        id: 'summary',
        bg: 'from-[#111827] via-[#312E81] to-[#6D28D9]',
        ticker: 'BIOPAD',
        eyebrow: isFa ? 'کارت خلاصه ماه' : 'MONTHLY SUMMARY',
        isSummary: true,
      },
    ]
    return list
  }, [displayName, recap, isFa])

  const [index, setIndex] = useState(0)
  const slide = slides[index] || slides[0]

  const go = delta => {
    setIndex(i => {
      const next = i + delta
      if (next < 0) return 0
      if (next >= slides.length) return slides.length - 1
      return next
    })
  }

  return (
    <ProfilePortal>
      <div
        dir={isFa ? 'rtl' : 'ltr'}
        className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4"
        onClick={onClose}
      >
      <div
        className={`relative w-full h-full sm:max-w-[420px] sm:h-[740px] sm:max-h-[90vh] sm:rounded-[32px] overflow-hidden bg-gradient-to-br ${slide.bg} text-white flex flex-col shadow-2xl select-none`}
        onClick={e => e.stopPropagation()}
      >
        <NameTicker text={slide.ticker} className="absolute inset-0 text-white" />

        {/* Story Progress Bars */}
        <div className="relative z-20 px-4 pt-4 flex items-center gap-1.5">
          {slides.map((s, i) => (
            <div key={s.id} className="flex-1 h-1 rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-300"
                style={{ width: i <= index ? '100%' : '0%' }}
              />
            </div>
          ))}
        </div>

        {/* Top Bar */}
        <div className="relative z-20 px-4 pt-3 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <SocialAvatar photoUrl={photoUrl} avatarId={avatarId} size={28} bordered={false} />
            <span className="text-[12.5px] font-extrabold text-white/90 truncate">{displayName}</span>
            <VerifiedBadge badge={badge} size={14} />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/30 hover:bg-black/45 flex items-center justify-center text-white cursor-pointer"
          >
            <Icon name="xmark" style={{ fontSize: 14 }} />
          </button>
        </div>

        {/* Interactive Tap Zones */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">
          {!slide.isSummary && (
            <>
              <button
                type="button"
                aria-label="previous"
                onClick={() => go(isFa ? 1 : -1)}
                className="absolute inset-y-0 start-0 w-1/3 cursor-pointer"
              />
              <button
                type="button"
                aria-label="next"
                onClick={() => go(isFa ? -1 : 1)}
                className="absolute inset-y-0 end-0 w-2/3 cursor-pointer"
              />
            </>
          )}

          {slide.isHero && (
            <div className="flex flex-col items-center">
              <div className="relative flex items-center justify-center">
                <StoryRings size={136} />
                <SocialAvatar photoUrl={photoUrl} avatarId={avatarId} size={136} bordered={false} className="ring-4 ring-white/25 shadow-2xl" />
              </div>
              <div className="mt-7 text-[12px] font-extrabold tracking-widest text-white/70 uppercase">
                {slide.eyebrow}
              </div>
              <h2 className="mt-2 text-[30px] font-black leading-tight">{slide.title}</h2>
              <p className="mt-2 text-[13.5px] font-medium text-white/80 max-w-[260px] leading-relaxed">
                {slide.subtitle}
              </p>
            </div>
          )}

          {!slide.isHero && !slide.isSummary && (
            <div className="flex flex-col items-center">
              <div className="text-[12px] font-extrabold tracking-widest text-white/70 uppercase">
                {slide.eyebrow}
              </div>
              <div className="mt-4 flex items-baseline justify-center gap-2">
                <span className="text-[76px] font-black leading-none tracking-tight tabular-nums">
                  {slide.bigValue}
                </span>
              </div>
              <div className="mt-1 text-[20px] font-extrabold text-white/85">
                {slide.unit}
              </div>
              <p className="mt-5 text-[13.5px] font-medium text-white/80 max-w-[270px] leading-relaxed">
                {slide.subtitle}
              </p>
            </div>
          )}

          {slide.isSummary && (
            <div className="w-full max-w-[330px] rounded-[26px] bg-white/12 backdrop-blur-xl border border-white/20 p-5 text-start shadow-2xl">
              <div className="flex items-center gap-3">
                <SocialAvatar photoUrl={photoUrl} avatarId={avatarId} size={48} bordered={false} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[16px] font-black text-white truncate">{displayName}</span>
                    <VerifiedBadge badge={badge} size={15} />
                  </div>
                  <div dir="ltr" className="text-[12px] font-semibold text-white/65" style={{ textAlign: isFa ? 'right' : 'left' }}>
                    @{handle}
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-black/25 p-3">
                  <div className="text-[10.5px] font-bold text-white/60">{isFa ? 'تمرین‌ها' : 'Workouts'}</div>
                  <div className="mt-1 text-[22px] font-black tabular-nums">{fmt(recap.workouts)}</div>
                </div>
                <div className="rounded-2xl bg-black/25 p-3">
                  <div className="text-[10.5px] font-bold text-white/60">{isFa ? 'حجم کل' : 'Volume'}</div>
                  <div className="mt-1 text-[20px] font-black tabular-nums">
                    {recap.volumeSpan.value} <span className="text-[11px] font-bold text-white/70">{recap.volumeSpan.unit}</span>
                  </div>
                </div>
                <div className="rounded-2xl bg-black/25 p-3">
                  <div className="text-[10.5px] font-bold text-white/60">{isFa ? 'مدال‌ها' : 'Medals'}</div>
                  <div className="mt-1 text-[22px] font-black tabular-nums">{fmt(recap.earnedCount)}</div>
                </div>
                <div className="rounded-2xl bg-black/25 p-3">
                  <div className="text-[10.5px] font-bold text-white/60">{isFa ? 'سطح ورزشکار' : 'Level'}</div>
                  <div className="mt-1 text-[22px] font-black tabular-nums">{fmt(recap.level)}</div>
                </div>
              </div>

              {recap.favWeekday && (
                <div className="mt-3 text-[11.5px] font-bold text-white/75 text-center">
                  {isFa ? `روز محبوب تمرین: ${recap.favWeekday}` : `Favorite day: ${recap.favWeekday}`}
                </div>
              )}

              <button
                type="button"
                onClick={onShare}
                className="mt-4 w-full h-11 rounded-2xl bg-white text-[#0A090A] text-[13px] font-black flex items-center justify-center gap-2 active:scale-95 transition-transform cursor-pointer"
              >
                <Icon name="share" style={{ fontSize: 15 }} />
                <span>{isFa ? 'اشتراک‌گذاری خلاصه ماه' : 'Share monthly recap'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Bottom Navigation Hint */}
        <div className="relative z-20 px-5 pb-5 flex items-center justify-between text-[11.5px] font-bold text-white/65">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => go(-1)}
            className="px-3 py-1.5 rounded-full bg-white/10 disabled:opacity-30 cursor-pointer"
          >
            {isFa ? 'قبلی' : 'Prev'}
          </button>
          <span className="tabular-nums">
            {fmt(index + 1)} / {fmt(slides.length)}
          </span>
          <button
            type="button"
            onClick={() => (index === slides.length - 1 ? onClose() : go(1))}
            className="px-3 py-1.5 rounded-full bg-white/15 text-white cursor-pointer"
          >
            {index === slides.length - 1 ? (isFa ? 'پایان' : 'Done') : (isFa ? 'بعدی' : 'Next')}
          </button>
        </div>
      </div>
    </div>
    </ProfilePortal>
  )
}
