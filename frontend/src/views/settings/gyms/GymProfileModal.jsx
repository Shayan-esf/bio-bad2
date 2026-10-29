import React, { useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'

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

function Section({ icon, title, hint, children, tone = 'teal' }) {
  const toneClass = {
    teal: 'bg-teal-500/12 text-teal-600 dark:text-teal-300',
    amber: 'bg-amber-500/12 text-amber-600 dark:text-amber-300',
    sky: 'bg-sky-500/12 text-sky-600 dark:text-sky-300',
    rose: 'bg-rose-500/12 text-rose-600 dark:text-rose-300',
  }[tone]

  return (
    <section className="rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 sm:px-5 pt-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${toneClass}`}>
            <Icon name={icon} size={16} />
          </span>
          <div className="min-w-0">
            <h3 className="text-[13.5px] sm:text-sm font-black text-[var(--label)] m-0 truncate">{title}</h3>
            {hint && <p className="text-[10.5px] text-[var(--label-3)] font-medium mt-0.5 m-0 truncate">{hint}</p>}
          </div>
        </div>
      </div>
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3">{children}</div>
    </section>
  )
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

  const stats = [
    { icon: 'person', label: 'ظرفیت همزمان', value: `${toPersianDigits(gym.hallCapacity || 50)} نفر`, tone: 'text-[var(--label)]' },
    { icon: 'gauge', label: 'حاضر در سالن', value: `${toPersianDigits(gym.currentAttendance || 0)} نفر`, tone: 'text-teal-600 dark:text-teal-300' },
    { icon: 'personCircle', label: 'مربیان مستقر', value: `${toPersianDigits(gym.coachCount || 1)} مربی`, tone: 'text-[var(--label)]' },
    { icon: 'calendar', label: 'کلاس‌های فعال', value: `${toPersianDigits(gym.activeClassesCount || 0)} کلاس`, tone: 'text-[var(--label)]' },
  ]

  const actions = [
    primaryPhone && {
      key: 'call',
      icon: 'phone',
      label: 'تماس با باشگاه',
      href: `tel:${toAsciiDigits(primaryPhone)}`,
      tone: 'bg-teal-500 text-white shadow-md shadow-teal-500/25',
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

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = e => {
      if (e.key !== 'Escape') return
      if (lightbox !== null) setLightbox(null)
      else onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [lightbox, onClose])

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
        {/* Hero */}
        <div className="relative h-[300px] sm:h-[380px] w-full overflow-hidden">
          <img src={cover} alt={gym.name} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

          {/* Top bar */}
          <div className="absolute inset-x-0 top-0 p-3 sm:p-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن پروفایل باشگاه"
              className="w-9 h-9 rounded-full bg-black/45 text-white flex items-center justify-center backdrop-blur-md hover:bg-black/65 active:scale-95 transition-all cursor-pointer"
            >
              <Icon name="xmark" size={17} />
            </button>
            <div className="flex items-center gap-2">
              {shareState && (
                <span className="text-[10px] font-black text-white/90 bg-black/45 backdrop-blur-md px-2.5 py-1 rounded-full">
                  {shareState}
                </span>
              )}
              <button
                type="button"
                onClick={handleShare}
                aria-label="اشتراک‌گذاری پروفایل باشگاه"
                className="w-9 h-9 rounded-full bg-black/45 text-white flex items-center justify-center backdrop-blur-md hover:bg-black/65 active:scale-95 transition-all cursor-pointer"
              >
                <Icon name="share" size={16} />
              </button>
            </div>
          </div>

          {/* Hero content */}
          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex items-end gap-3.5 text-white">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 border border-white/25 backdrop-blur-md overflow-hidden flex items-center justify-center shrink-0 shadow-lg">
              {gym.logoUrl ? (
                <img src={gym.logoUrl} alt={`لوگوی ${gym.name}`} className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-black text-white/90">{gym.name?.trim()?.charAt(0) || 'G'}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
                <span className="text-[9.5px] font-black px-2 py-0.5 rounded-full bg-teal-500 text-white shadow-xs">
                  باشگاه همکار بیوپاد
                </span>
                {gym.licensed && (
                  <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/85 backdrop-blur-sm text-white flex items-center gap-1">
                    <Icon name="shieldCheck" size={10} />
                    دارای مجوز
                  </span>
                )}
                {isCurrent && (
                  <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-white flex items-center gap-1">
                    <Icon name="checkCircle" size={10} />
                    باشگاه فعال شما
                  </span>
                )}
              </div>
              <h1 className="text-lg sm:text-2xl font-black leading-snug m-0 drop-shadow-sm">
                {gym.name}
              </h1>
              <div className="flex items-center gap-3 flex-wrap mt-1.5 text-[11px] font-bold text-white/85">
                {(gym.city || gym.district) && (
                  <span className="flex items-center gap-1">
                    <Icon name="mapPin" size={11} />
                    {gym.city}{gym.district ? ` · ${gym.district}` : ''}
                  </span>
                )}
                {gym.rating && (
                  <span className="flex items-center gap-1 text-amber-300">
                    <Icon name="starFill" size={11} />
                    <span className="tabular-nums">{toPersianDigits(gym.rating)}</span>
                    <span className="text-white/70 font-medium">امتیاز ورزشکاران</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quick actions */}
        {actions.length > 0 && (
          <div className="relative z-10 px-3 sm:px-6 -mt-6">
            <div className="flex items-stretch gap-2 p-2 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-lg shadow-black/5">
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

        <div className="px-3 sm:px-6 pt-5 pb-28 sm:pb-8 space-y-4 sm:space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {stats.map(stat => (
              <div
                key={stat.label}
                className="rounded-2xl bg-[var(--surface)] border border-[var(--sep)] p-3 flex items-center gap-2.5 shadow-xs"
              >
                <span className="w-8 h-8 rounded-xl bg-teal-500/12 text-teal-600 dark:text-teal-300 flex items-center justify-center shrink-0">
                  <Icon name={stat.icon} size={15} />
                </span>
                <div className="min-w-0">
                  <div className="text-[9.5px] text-[var(--label-3)] font-bold truncate">{stat.label}</div>
                  <div className={`text-[12.5px] font-black mt-0.5 truncate ${stat.tone}`}>{stat.value}</div>
                </div>
              </div>
            ))}
          </div>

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

          {/* Gallery */}
          {gallery.length > 0 && (
            <Section
              icon="image"
              title="گالری تصاویر مجموعه"
              hint={`${toPersianDigits(gallery.length)} تصویر از سالن و امکانات`}
            >
              <div className="grid grid-cols-3 auto-rows-[92px] sm:auto-rows-[118px] gap-2">
                {gallery.map((image, index) => (
                  <button
                    key={`${image.url}-${index}`}
                    type="button"
                    onClick={() => setLightbox(index)}
                    aria-label={`مشاهده تصویر ${toPersianDigits(index + 1)} گالری`}
                    className={`relative group overflow-hidden rounded-xl bg-[var(--surface-2)] cursor-pointer ${
                      index === 0 && gallery.length > 1 ? 'col-span-2 row-span-2' : ''
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={image.caption || `${gym.name} ${index + 1}`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-80" />
                    {image.caption && (
                      <span className="absolute bottom-1.5 start-2 end-10 text-[9.5px] font-bold text-white truncate text-start">
                        {image.caption}
                      </span>
                    )}
                    <span className="absolute bottom-1.5 end-1.5 w-5 h-5 rounded-md bg-black/40 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Icon name="expand" size={11} />
                    </span>
                  </button>
                ))}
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
                    <span className="w-7 h-7 rounded-lg bg-teal-500/12 text-teal-600 dark:text-teal-300 flex items-center justify-center shrink-0">
                      <Icon name={amenityIcon(feature)} size={14} />
                    </span>
                    <span className="text-[11.5px] font-bold text-[var(--label)] truncate">{feature}</span>
                    <Icon name="check" size={12} className="text-emerald-500 shrink-0 ms-auto" />
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Working hours */}
          {sessions.length > 0 && (
            <Section icon="clock" title="ساعات کاری و سانس‌ها" hint="برنامه روزانه سالن" tone="sky">
              <div className="space-y-2">
                {sessions.map((session, index) => (
                  <div
                    key={`${session.title}-${index}`}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]"
                  >
                    <span className="flex items-center gap-2 text-[11.5px] font-black text-[var(--label)] min-w-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
                      <span className="truncate">{session.title}</span>
                    </span>
                    <span className="text-[11px] font-bold text-[var(--label-2)] font-mono shrink-0">{session.time}</span>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-[var(--label-3)] font-medium m-0 mt-2.5">
                ساعات کاری در تعطیلات رسمی ممکن است تغییر کند؛ برای اطمینان با باشگاه تماس بگیرید.
              </p>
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
                    <span className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-500/25 to-emerald-500/20 text-teal-700 dark:text-teal-300 flex items-center justify-center text-[12px] font-black shrink-0">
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
              <div className="relative h-28 sm:h-32 bg-teal-500/10">
                <div className="absolute inset-0 opacity-[0.18]" style={{
                  backgroundImage: 'radial-gradient(circle at 1px 1px, var(--label) 1px, transparent 0)',
                  backgroundSize: '16px 16px',
                }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="w-10 h-10 rounded-full bg-teal-500 text-white flex items-center justify-center shadow-lg shadow-teal-500/30">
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
                {mapHref && (
                  <a
                    href={mapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-[12px] font-black flex items-center justify-center gap-2 transition-colors"
                  >
                    <Icon name="mapPin" size={14} />
                    مسیریابی روی نقشه
                  </a>
                )}
              </div>
            </div>

            {(phone || mobile) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2.5">
                {phone && (
                  <a
                    href={`tel:${toAsciiDigits(phone)}`}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-teal-500/40 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-teal-500/12 text-teal-600 dark:text-teal-300 flex items-center justify-center shrink-0">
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
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-teal-500/40 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-teal-500/12 text-teal-600 dark:text-teal-300 flex items-center justify-center shrink-0">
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

          {/* Pricing */}
          <section className="rounded-3xl overflow-hidden border border-teal-500/25 bg-gradient-to-br from-teal-500/15 via-[var(--surface)] to-emerald-500/10 shadow-xs">
            <div className="p-4 sm:p-5 flex items-center justify-between gap-3 flex-wrap">
              <div>
                <div className="text-[10.5px] font-bold text-[var(--label-3)]">شهریه ماهانه آزاد</div>
                {gym.membershipFeeMonthly > 0 ? (
                  <div className="text-xl sm:text-2xl font-black text-[var(--label)] mt-1">
                    {formatToman(gym.membershipFeeMonthly)}
                    <span className="text-[11px] font-bold text-[var(--label-3)] ms-1">تومان</span>
                  </div>
                ) : (
                  <div className="text-sm font-black text-[var(--label)] mt-1">تماس بگیرید</div>
                )}
                <p className="text-[10.5px] text-[var(--label-2)] font-medium m-0 mt-1">
                  عضویت با گیت هوشمند بیوپاد، کارت دیجیتال و برنامه تمرینی اختصاصی
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-black text-teal-700 dark:text-teal-300 bg-teal-500/12 px-2.5 py-1.5 rounded-full">
                <Icon name="shieldCheck" size={12} />
                تأیید بیوپاد
              </div>
            </div>
          </section>
        </div>

        {/* Sticky CTA */}
        <div className="sticky bottom-0 z-20 px-3 sm:px-6 py-3 bg-[var(--surface)] border-t border-[var(--sep)] shadow-[0_-8px_24px_rgba(0,0,0,0.06)]">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onSelectAsActive}
              disabled={isCurrent}
              className={`flex-1 py-3 rounded-2xl text-[12.5px] sm:text-sm font-black flex items-center justify-center gap-2 transition-all ${
                isCurrent
                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 cursor-default'
                  : 'bg-teal-500 hover:bg-teal-600 text-white shadow-md shadow-teal-500/25 active:scale-[0.99] cursor-pointer'
              }`}
            >
              <Icon name={isCurrent ? 'checkCircle' : 'link'} size={16} />
              <span>{isCurrent ? 'این باشگاه، باشگاه فعال شماست' : 'انتخاب به عنوان باشگاه من'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] text-[12.5px] font-bold text-[var(--label)] hover:bg-[var(--surface-3)] cursor-pointer"
            >
              بستن
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox !== null && gallery[lightbox] && (
        <div
          className="fixed inset-0 z-[90] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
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
