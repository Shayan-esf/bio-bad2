import React, { useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'
import {
  GymCapacityCard,
  GymFaq,
  GymMembershipSteps,
  GymSchedule,
  Section,
  gymAudience,
} from './GymProfileSections.jsx'

const FALLBACK_COVER = 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80'

const AMENITY_RULES = [
  [/استخر|شنا/, 'swim'],
  [/سونا|بخار|جکوزی/, 'flame'],
  [/فیزیوتراپی|ماساژ|ریکاوری/, 'heart'],
  [/کافه|بوفه|تغذیه|سلامت/, 'coffee'],
  [/کراس|وزنه|پاور|بدنسازی|دستگاه/, 'barbell'],
  [/پیلاتس|یوگا|کشش|تراکشن/, 'stretch'],
  [/کلاس|گروهی|ایروبیک|زومبا|تی.?آر/, 'figureRun'],
  [/رینگ|بوکس/, 'boxing'],
  [/دوچرخه|اسپین/, 'bike'],
  [/وای.?فای|wifi|اینترنت/, 'globe'],
  [/لاکر|کمد|رختکن/, 'lock'],
  [/گیت|هوشمند|بیوپاد/, 'shieldCheck'],
  [/پارکینگ/, 'tag'],
]

function amenityIcon(label) {
  const found = AMENITY_RULES.find(([re]) => re.test(label))
  return found ? found[1] : 'sparkles'
}

function toAsciiDigits(value) {
  return String(value || '')
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
}

function withProtocol(url) {
  if (!url) return ''
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
}

function instagramUrl(handle) {
  if (!handle) return ''
  if (/^https?:\/\//i.test(handle)) return handle
  return `https://instagram.com/${String(handle).replace(/^@/, '').trim()}`
}

export default function GymProfileModal({ gym, ...rest }) {
  if (!gym) return null
  return <GymProfileContent gym={gym} {...rest} />
}

function GymProfileContent({ gym, isCurrent = false, onSelectAsActive, onClose }) {
  const [lightbox, setLightbox] = useState(null)
  const [shareState, setShareState] = useState('')

  const cover = gym.coverImage || FALLBACK_COVER
  const phone = gym.phone || ''
  const mobile = gym.mobile || ''
  const primaryPhone = phone || mobile

  const gallery = useMemo(() => {
    const raw = Array.isArray(gym.gallery) ? gym.gallery : []
    const images = raw
      .map(item => (typeof item === 'string' ? { url: item } : item))
      .filter(item => item?.url)
    if (images.length) return images
    return cover ? [{ url: cover, caption: 'نمای اصلی مجموعه' }] : []
  }, [gym.gallery, cover])

  const mapHref = useMemo(() => {
    if (gym.mapUrl) return withProtocol(gym.mapUrl)
    const query = [gym.name, gym.city, gym.address].filter(Boolean).join('، ')
    return query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : ''
  }, [gym.mapUrl, gym.name, gym.city, gym.address])

  const features = Array.isArray(gym.features) ? gym.features.filter(Boolean) : []
  const sessions = Array.isArray(gym.sessions) ? gym.sessions : []
  const coaches = Array.isArray(gym.coaches) ? gym.coaches.filter(Boolean) : []
  const audience = gymAudience(sessions)
  const isPrivateGym = Boolean(gym.isPrivate || gym.privateOnly || gym.privateBooking)
  const licensed = gym.licensed !== false

  const actions = [
    primaryPhone && {
      key: 'call',
      icon: 'phone',
      label: 'تماس با باشگاه',
      href: `tel:${toAsciiDigits(primaryPhone)}`,
      tone: 'bg-blue-500 text-white shadow-md shadow-blue-500/25',
    },
    mapHref && {
      key: 'route',
      icon: 'mapPin',
      label: 'مسیریابی',
      href: mapHref,
      external: true,
      tone: 'bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)]',
    },
    gym.instagram && {
      key: 'instagram',
      icon: 'instagram',
      label: 'اینستاگرام',
      href: instagramUrl(gym.instagram),
      external: true,
      tone: 'bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)]',
    },
    gym.website && {
      key: 'website',
      icon: 'globe',
      label: 'وب‌سایت',
      href: withProtocol(gym.website),
      external: true,
      tone: 'bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)]',
    },
  ].filter(Boolean)

  const galleryTiles = gallery.slice(0, 6)
  const hiddenTiles = gallery.length - galleryTiles.length

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = e => {
      if (lightbox !== null) {
        if (e.key === 'Escape') setLightbox(null)
        else if (e.key === 'ArrowLeft') setLightbox(i => (i + 1) % gallery.length)
        else if (e.key === 'ArrowRight') setLightbox(i => (i - 1 + gallery.length) % gallery.length)
        return
      }
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [lightbox, onClose, gallery.length])

  const handleShare = async () => {
    const text = [gym.name, gym.city, gym.address].filter(Boolean).join(' · ')
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: gym.name, text })
        return
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        setShareState('کپی شد')
        setTimeout(() => setShareState(''), 1800)
        return
      }
      setShareState('کپی نشد')
    } catch {
      /* user cancelled the share sheet */
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-[var(--bg,var(--surface-2))] animate-in fade-in duration-200"
      dir="rtl"
    >
      <div className="relative w-full max-w-3xl mx-auto min-h-full bg-[var(--surface-2)] shadow-2xl">
        {/* Hero — the photo is the cover, identity sits on it */}
        <div className="relative h-[300px] sm:h-[400px] w-full overflow-hidden rounded-b-[34px]">
          <img src={cover} alt={gym.name} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/90 via-black/55 to-transparent" />

          <div className="absolute inset-x-0 top-0 p-3 sm:p-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن پروفایل باشگاه"
              className="w-9 h-9 rounded-full bg-black/35 text-white border border-white/15 flex items-center justify-center backdrop-blur-md hover:bg-black/55 active:scale-95 transition-all cursor-pointer"
            >
              <Icon name="xmark" size={17} />
            </button>
            <div className="flex items-center gap-2">
              {shareState && (
                <span className="text-[10px] font-black text-white/90 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full">
                  {shareState}
                </span>
              )}
              <button
                type="button"
                onClick={handleShare}
                aria-label="اشتراک‌گذاری پروفایل باشگاه"
                className="w-9 h-9 rounded-full bg-black/35 text-white border border-white/15 flex items-center justify-center backdrop-blur-md hover:bg-black/55 active:scale-95 transition-all cursor-pointer"
              >
                <Icon name="share" size={16} />
              </button>
            </div>
          </div>

          {/* Identity — held between the middle of the photo and the action rail so the
              headline sits on the image instead of being pinned to its edge */}
          <div className="absolute inset-x-0 bottom-0 px-4 sm:px-6 pb-24 sm:pb-28">
          

            <div className="flex items-center gap-3 mt-3 min-w-0">
              {gym.logoUrl ? (
                <img
                  src={gym.logoUrl}
                  alt={`لوگوی ${gym.name}`}
                  className="w-12 h-12 rounded-2xl object-cover border border-white/30 ring-2 ring-white/10 shadow-xl shrink-0"
                />
              ) : (
                <span className="w-12 h-12 rounded-2xl bg-white/15 text-white border border-white/25 ring-2 ring-white/10 backdrop-blur-md flex items-center justify-center shrink-0">
                  <Icon name="dumbbell" size={22} />
                </span>
              )}
              <h1 className="text-[26px] sm:text-[34px] font-black leading-[1.2] tracking-tight m-0 min-w-0 text-white line-clamp-2 drop-shadow-[0_2px_16px_rgba(0,0,0,0.6)]">
                {gym.name}
              </h1>
            </div>

            <div className="mt-2.5 flex items-center gap-2 flex-wrap">
              {(gym.city || gym.district) && (
                <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-white/95 bg-black/30 border border-white/15 backdrop-blur-md px-2.5 py-1 rounded-full">
                  <Icon name="mapPin" size={11} />
                  {gym.city}{gym.district ? ` · ${gym.district}` : ''}
                </span>
              )}
              {coaches.length > 0 && (
                <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-white/95 bg-black/30 border border-white/15 backdrop-blur-md px-2.5 py-1 rounded-full">
                  <Icon name="personCircle" size={11} />
                  {toPersianDigits(coaches.length)} مربی
                </span>
              )}
              {audience && (
                <span
                  className={`inline-flex items-center gap-1 text-[10.5px] font-bold border backdrop-blur-md px-2.5 py-1 rounded-full ${
                    audience === 'women'
                      ? 'bg-fuchsia-500/30 text-white border-fuchsia-300/30'
                      : 'bg-blue-500/30 text-white border-blue-300/30'
                  }`}
                >
                  <Icon name={audience === 'women' ? 'flower' : 'person'} size={11} />
                  {audience === 'women' ? 'مخصوص بانوان' : 'مخصوص آقایان'}
                </span>
              )}
              {isPrivateGym && (
                <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-white bg-amber-500/35 border border-amber-300/30 backdrop-blur-md px-2.5 py-1 rounded-full">
                  <Icon name="award" size={11} />
                  باشگاه اختصاصی
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Quick actions — floating over the hero edge */}
        {actions.length > 0 && (
          <div className="relative z-10 -mt-7 mx-3 sm:mx-4">
            <div className="flex items-stretch gap-1.5 p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-lg shadow-black/[0.06]">
              {actions.map(action => {
                const Tag = action.href ? 'a' : 'div'
                return (
                  <Tag
                    key={action.key}
                    href={action.href}
                    {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl text-[10px] font-black transition-all cursor-pointer ${action.tone}`}
                  >
                    <Icon name={action.icon} size={17} />
                    <span className="truncate">{action.label}</span>
                  </Tag>
                )
              })}
            </div>
          </div>
        )}

        <div className="px-4 sm:px-6 pt-4 pb-32 sm:pb-10 space-y-3.5 sm:space-y-4">
          <GymCapacityCard
            capacity={gym.hallCapacity || 50}
            attendance={gym.currentAttendance || 0}
            coachCount={gym.coachCount || coaches.length || 1}
            classesCount={gym.activeClassesCount || 0}
            sessionCount={sessions.length}
          />

          {/* About */}
          {gym.description && (
            <Section icon="note" title="درباره مجموعه" hint={gym.managerName ? `مدیریت: ${gym.managerName}` : undefined}>
              <p className="text-[12.5px] sm:text-sm text-[var(--label)] leading-7 font-medium m-0">
                {gym.description}
              </p>
              {gym.contractUntil && (
                <div className="mt-3 inline-flex items-center gap-1.5 text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                  <Icon name="checkCircle" size={11} />
                  قرارداد فعال با بیوپاد تا {gym.contractUntil}
                </div>
              )}
            </Section>
          )}

          {/* Schedule — today's state, closed and gender-specific days, sessions */}
          <GymSchedule
            sessions={sessions}
            closedOnWeekends={Boolean(gym.closedOnWeekends)}
            closedOnHolidays={Boolean(gym.closedOnHolidays)}
            hoursNote={gym.hoursNote || ''}
          />

          {/* Gallery — bento, first frame carries the set */}
          {gallery.length > 0 && (
            <Section
              icon="image"
              title="گالری تصاویر مجموعه"
              hint={`${toPersianDigits(gallery.length)} تصویر از سالن و امکانات`}
            >
              <div className="grid grid-cols-3 auto-rows-[78px] sm:auto-rows-[104px] gap-2 grid-flow-row-dense">
                {galleryTiles.map((image, index) => {
                  const isLastVisible = index === galleryTiles.length - 1 && hiddenTiles > 0
                  return (
                    <button
                      key={`${image.url}-${index}`}
                      type="button"
                      onClick={() => setLightbox(index)}
                      aria-label={
                        isLastVisible
                          ? `مشاهده ${toPersianDigits(hiddenTiles)} تصویر دیگر گالری`
                          : `مشاهده تصویر ${toPersianDigits(index + 1)} گالری`
                      }
                      className={`relative group overflow-hidden rounded-xl bg-[var(--surface-2)] cursor-pointer ${
                        index === 0 && galleryTiles.length > 1 ? 'col-span-2 row-span-2' : ''
                      }`}
                    >
                      <img
                        src={image.url}
                        alt={image.caption || `${gym.name} ${index + 1}`}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-80" />
                      {isLastVisible && (
                        <span className="absolute inset-0 bg-black/55 backdrop-blur-[2px] flex flex-col items-center justify-center gap-1 text-white">
                          <span className="text-lg font-black leading-none tabular-nums">
                            +{toPersianDigits(hiddenTiles)}
                          </span>
                          <span className="text-[9.5px] font-bold text-white/85">تصویر دیگر</span>
                        </span>
                      )}
                      {image.caption && !isLastVisible && (
                        <span className="absolute bottom-1.5 start-2 end-8 text-[9.5px] font-bold text-white truncate text-start">
                          {image.caption}
                        </span>
                      )}
                      {!isLastVisible && (
                        <span className="absolute bottom-1.5 end-1.5 w-5 h-5 rounded-md bg-black/40 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Icon name="expand" size={11} />
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </Section>
          )}

          {/* Amenities */}
          {features.length > 0 && (
            <Section
              icon="sparkles"
              title="امکانات قابل پشتیبانی"
              hint={`${toPersianDigits(features.length)} امکان فعال در این مجموعه`}
              tone="amber"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {features.map((feature, index) => (
                  <div
                    key={`${feature}-${index}`}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]"
                  >
                    <span className="w-7 h-7 rounded-lg bg-blue-500/12 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
                      <Icon name={amenityIcon(feature)} size={14} />
                    </span>
                    <span className="text-[11.5px] font-bold text-[var(--label)] truncate">{feature}</span>
                    <Icon name="check" size={12} className="text-emerald-500 shrink-0 ms-auto" />
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Coaches */}
          {coaches.length > 0 && (
            <Section icon="personCircle" title="مربیان مستقر در سالن" hint={`${toPersianDigits(coaches.length)} مربی رسمی`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {coaches.map((coach, index) => (
                  <div
                    key={`${coach}-${index}`}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]"
                  >
                    <span className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500/25 to-emerald-500/20 text-blue-700 dark:text-blue-300 flex items-center justify-center text-[12px] font-black shrink-0">
                      {String(coach).trim().charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11.5px] font-black text-[var(--label)] truncate">{coach}</div>
                      <div className="text-[10px] text-[var(--label-3)] font-medium">مربی مورد تأیید بیوپاد</div>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Location */}
          <Section icon="mapPin" title="آدرس و موقعیت مکانی" hint={gym.city || undefined} tone="rose">
            <div className="rounded-2xl overflow-hidden border border-[var(--sep)] bg-[var(--surface-2)]">
              <div className="relative h-28 sm:h-32 bg-blue-500/10">
                <div className="absolute inset-0 opacity-[0.18]" style={{
                  backgroundImage: 'radial-gradient(circle at 1px 1px, var(--label) 1px, transparent 0)',
                  backgroundSize: '16px 16px',
                }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/30">
                      <Icon name="mapPin" size={19} />
                    </span>
                    <span className="text-[10.5px] font-black text-[var(--label)]">{gym.name}</span>
                  </div>
                </div>
              </div>
              <div className="p-3 space-y-2.5">
                {gym.address && (
                  <p className="text-[12px] text-[var(--label)] leading-6 font-medium m-0">{gym.address}</p>
                )}
              </div>
            </div>

            {(phone || mobile) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2.5">
                {phone && (
                  <a
                    href={`tel:${toAsciiDigits(phone)}`}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-blue-500/40 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-blue-500/12 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
                      <Icon name="phone" size={14} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[9.5px] text-[var(--label-3)] font-bold">تلفن باشگاه</div>
                      <div className="text-[11.5px] font-black text-[var(--label)] ltr-text text-start truncate">{toPersianDigits(phone)}</div>
                    </div>
                  </a>
                )}
                {mobile && (
                  <a
                    href={`tel:${toAsciiDigits(mobile)}`}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-blue-500/40 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-blue-500/12 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
                      <Icon name="phoneScreen" size={14} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[9.5px] text-[var(--label-3)] font-bold">همراه مدیر</div>
                      <div className="text-[11.5px] font-black text-[var(--label)] ltr-text text-start truncate">{toPersianDigits(mobile)}</div>
                    </div>
                  </a>
                )}
              </div>
            )}
          </Section>

          <GymMembershipSteps />

          <GymFaq />

          {/* Pricing */}
          <section className="relative rounded-3xl overflow-hidden border border-blue-500/25 bg-gradient-to-br from-blue-500/15 via-[var(--surface)] to-emerald-500/10 shadow-xs">
            <span className="pointer-events-none absolute -top-12 -end-8 w-40 h-40 rounded-full bg-blue-500/15 blur-3xl" />
            <span className="pointer-events-none absolute -bottom-14 -start-10 w-40 h-40 rounded-full bg-emerald-500/15 blur-3xl" />
            <div className="relative p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="text-[10.5px] font-bold text-[var(--label-3)]">شهریه ماهانه آزاد</div>
                  {gym.membershipFeeMonthly > 0 ? (
                    <div className="text-2xl sm:text-3xl font-black text-[var(--label)] tabular-nums mt-1">
                      {formatToman(gym.membershipFeeMonthly)}
                    </div>
                  ) : (
                    <div className="text-lg font-black text-[var(--label)] mt-1">تماس بگیرید</div>
                  )}
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-[9.5px] font-black px-2.5 py-1.5 rounded-full ${
                    licensed
                      ? 'text-blue-700 dark:text-blue-300 bg-blue-500/12'
                      : 'text-amber-700 dark:text-amber-300 bg-amber-500/12'
                  }`}
                >
                  <Icon name={licensed ? 'shieldCheck' : 'hourglass'} size={11} />
                  {licensed ? 'تأیید بیوپاد' : 'در انتظار تأیید'}
                </span>
              </div>
              <div className="mt-3 pt-3 border-t border-[var(--sep)] grid grid-cols-3 gap-2">
                {['گیت هوشمند', 'کارت دیجیتال', 'برنامه اختصاصی'].map(item => (
                  <span key={item} className="flex items-center gap-1 text-[9.5px] font-bold text-[var(--label-2)] min-w-0">
                    <Icon name="check" size={10} className="text-emerald-500 shrink-0" />
                    <span className="truncate">{item}</span>
                  </span>
                ))}
              </div>

              {gym.vipPackagePrice > 0 && (
                <div className="mt-2.5 rounded-2xl border border-amber-500/25 bg-amber-500/[0.07] p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                      <Icon name="award" size={15} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-black text-[var(--label)] truncate">
                        {isPrivateGym ? 'عضویت باشگاه اختصاصی' : 'پکیج VIP و رزرو اختصاصی'}
                      </div>
                      <div className="text-[9.5px] text-[var(--label-3)] font-medium truncate">
                        سانس خصوصی، مربی همراه و خدمات ویژه
                      </div>
                    </div>
                  </div>
                  <div className="text-[11.5px] font-black text-amber-700 dark:text-amber-300 shrink-0 tabular-nums">
                    {formatToman(gym.vipPackagePrice)}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Sticky CTA */}
        <div className="sticky bottom-0 z-20 px-3 sm:px-6 py-3 bg-[var(--surface)]/95 backdrop-blur-xl border-t border-[var(--sep)] shadow-[0_-8px_24px_rgba(0,0,0,0.06)]">
          <button
            type="button"
            onClick={onSelectAsActive}
            disabled={isCurrent}
            className={`w-full py-3.5 rounded-2xl text-[12.5px] sm:text-sm font-black flex items-center justify-center gap-2 transition-all ${
              isCurrent
                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 cursor-default'
                : 'bg-blue-500 hover:bg-blue-600 text-white shadow-md shadow-blue-500/25 active:scale-[0.99] cursor-pointer'
            }`}
          >
            <Icon name={isCurrent ? 'checkCircle' : 'link'} size={16} />
            <span>{isCurrent ? 'این باشگاه، باشگاه فعال شماست' : 'انتخاب به عنوان باشگاه من'}</span>
          </button>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox !== null && gallery[lightbox] && (
        <div
          className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-label="گالری تصاویر باشگاه"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            onClick={e => { e.stopPropagation(); setLightbox(null) }}
            aria-label="بستن گالری"
            className="absolute top-4 end-4 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 cursor-pointer"
          >
            <Icon name="xmark" size={18} />
          </button>
          <img
            src={gallery[lightbox].url}
            alt={gallery[lightbox].caption || gym.name}
            className="max-h-[80vh] max-w-full rounded-2xl object-contain shadow-2xl"
            onClick={e => e.stopPropagation()}
          />
          {gallery[lightbox].caption && (
            <div className="absolute top-5 start-5 end-16 text-[11px] font-bold text-white/80 truncate text-start">
              {gallery[lightbox].caption}
            </div>
          )}
          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={e => { e.stopPropagation(); setLightbox((lightbox - 1 + gallery.length) % gallery.length) }}
                aria-label="تصویر قبلی"
                className="absolute start-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 cursor-pointer"
              >
                <Icon name="chevronRight" size={18} />
              </button>
              <button
                type="button"
                onClick={e => { e.stopPropagation(); setLightbox((lightbox + 1) % gallery.length) }}
                aria-label="تصویر بعدی"
                className="absolute end-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 cursor-pointer"
              >
                <Icon name="chevronLeft" size={18} />
              </button>
              <div className="absolute bottom-5 text-[11px] font-black text-white/80 bg-white/10 px-3 py-1 rounded-full">
                {toPersianDigits(lightbox + 1)} / {toPersianDigits(gallery.length)}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
