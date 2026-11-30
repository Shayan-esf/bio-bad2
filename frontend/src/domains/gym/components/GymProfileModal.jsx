import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import BentoGallery from '@shared/ui/BentoGallery.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'
import {
  BioPadGymServicesSection,
  GymAboutSection,
  GymCapacityCard,
  GymEquipmentAccordion,
  GymFaq,
  GymMembershipSteps,
  GymPromotionsCard,
  GymSchedule,
  GymSocialChannelsSection,
  GymTuitionAndPlansSection,
  Section,
  gymAudience,
} from './GymProfileSections.jsx'
import { DEFAULT_COACHES } from '@domains/coaching/index.js'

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

const SAMPLE_COACH_PHOTOS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
]

function resolveCoach(coachItem, index) {
  if (!coachItem) return null
  if (typeof coachItem === 'object' && coachItem.name) {
    return {
      id: coachItem.id || `c_${(index % 3) + 1}`,
      rawName: coachItem.name,
      name: coachItem.name,
      specialty: coachItem.specialty || 'مربی رسمی تناسب اندام',
      photoUrl: coachItem.photoUrl || coachItem.photo || SAMPLE_COACH_PHOTOS[index % SAMPLE_COACH_PHOTOS.length],
      experienceYears: coachItem.experienceYears || (5 + (index % 4)),
      activeTrainees: coachItem.activeTrainees || (12 + (index * 3)),
      rating: coachItem.rating || (4.8 + (index % 2) * 0.1).toFixed(1),
      bio: coachItem.bio || 'مربی رسمی با تاییدیه مدارک فدراسیون و اکوسیستم بیوپاد',
      instagram: coachItem.instagram || '',
    }
  }

  const raw = String(coachItem).trim()
  const found = (DEFAULT_COACHES || []).find(c => c.id === raw || raw.includes(c.name) || c.name.includes(raw))
  if (found) {
    return {
      ...found,
      rawName: raw,
    }
  }

  const match = raw.match(/^([^(]+)(?:\(([^)]+)\))?$/)
  const name = match ? match[1].trim() : raw
  const spec = match && match[2] ? match[2].trim() : 'بدنسازی و فیتنس'

  return {
    id: `c_${(index % 3) + 1}`,
    rawName: raw,
    name,
    specialty: `متخصص ${spec}`,
    photoUrl: SAMPLE_COACH_PHOTOS[index % SAMPLE_COACH_PHOTOS.length],
    experienceYears: 4 + (index % 6),
    activeTrainees: 10 + (index * 4),
    rating: (4.7 + (index % 3) * 0.1).toFixed(1),
    bio: 'مربی رسمی مستقر در سالن با گواهینامه معتبر فدراسیون',
    isOfficial: true,
  }
}

export default function GymProfileModal({ gym, ...rest }) {
  if (!gym) return null
  return <GymProfileContent gym={gym} {...rest} />
}

function GymProfileContent({ gym, isCurrent = false, onSelectAsActive, onClose, onLogoChange }) {
  const [shareState, setShareState] = useState('')
  const [copiedAddress, setCopiedAddress] = useState(false)
  const [customLogo, setCustomLogo] = useState(gym.logoUrl || '')
  const logoInputRef = useRef(null)

  const handleLogoFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      setCustomLogo(result)
      onLogoChange?.(result)
    }
    reader.readAsDataURL(file)
  }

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

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = e => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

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
           

            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              aria-label="آپلود لوگوی برند باشگاه"
              onChange={handleLogoFile}
            />

            <div className="flex items-center gap-3 mt-2.5 min-w-0">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                title="برای تغییر یا آپلود لوگوی برند کلیک کنید"
                className="group/logo relative rounded-2xl overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 cursor-pointer shrink-0 transition-transform active:scale-95"
              >
                {customLogo ? (
                  <img
                    src={customLogo}
                    alt={`لوگوی ${gym.name}`}
                    className="w-12 h-12 rounded-2xl object-cover border border-white/30 ring-2 ring-white/10 shadow-xl shrink-0 group-hover/logo:brightness-75 transition-all"
                  />
                ) : (
                  <span className="w-12 h-12 rounded-2xl bg-white/15 text-white border border-white/25 ring-2 ring-white/10 backdrop-blur-md flex items-center justify-center shrink-0 group-hover/logo:bg-white/25 transition-all">
                    <Icon name="dumbbell" size={22} />
                  </span>
                )}
                <span className="absolute inset-0 bg-black/40 opacity-0 group-hover/logo:opacity-100 flex items-center justify-center transition-opacity text-white">
                  <Icon name="camera" size={16} />
                </span>
              </button>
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
          <div className="relative z-10 -mt-8 mx-3.5 sm:mx-6">
            <div className="flex items-stretch gap-2 p-2 rounded-2xl bg-[var(--surface)]/95 backdrop-blur-xl border border-[var(--sep)] shadow-xl shadow-black/[0.08]">
              {actions.map(action => {
                const Tag = action.href ? 'a' : 'div'
                return (
                  <Tag
                    key={action.key}
                    href={action.href}
                    {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-1.5 py-2.5 px-1.5 rounded-xl text-[10.5px] font-black transition-all duration-200 cursor-pointer active:scale-95 hover:-translate-y-0.5 ${action.tone}`}
                  >
                    <Icon name={action.icon} size={18} />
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
            peakHours={gym.peakHours}
          />

          {/* Promotion / Member Perks */}
          <GymPromotionsCard gymName={gym.name} promotions={gym.promotions} />

          {/* BioPad Services for Gym, Coach & Trainees */}
          <BioPadGymServicesSection gym={gym} />

          {/* About — Structured Highlights, Story & Management */}
          {(gym.description || gym.managerName) && (
            <GymAboutSection gym={gym} />
          )}

          {/* Schedule — today's state, closed and gender-specific days, sessions */}
          <GymSchedule
            sessions={sessions}
            closedOnWeekends={Boolean(gym.closedOnWeekends)}
            closedOnHolidays={Boolean(gym.closedOnHolidays)}
            hoursNote={gym.hoursNote || ''}
          />

          {/* Gallery — adaptive bento + photo queue reel */}
          {gallery.length > 0 && (
            <Section
              icon="image"
              title="گالری تصاویر مجموعه"
              hint={`${toPersianDigits(gallery.length)} تصویر از سالن و امکانات`}
            >
              <BentoGallery images={gallery} isFa={true} accent="blue" maxBento={6} />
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

          {/* Collapsible Equipment & Specialized Gym Zones */}
          <GymEquipmentAccordion gym={gym} />

          {/* Coaches */}
          {coaches.length > 0 && (
            <Section icon="personCircle" title="مربیان مستقر در سالن" hint={`${toPersianDigits(coaches.length)} مربی رسمی با پروفایل فعال`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {coaches.map((coachItem, index) => {
                  const coach = resolveCoach(coachItem, index)
                  return (
                    <div
                      key={coach.id || index}
                      className="group relative rounded-2xl bg-[var(--surface-2)]/90 border border-[var(--sep)] p-3.5 hover:border-blue-500/40 hover:bg-[var(--surface-2)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-3 overflow-hidden shadow-xs"
                    >
                      <span className="pointer-events-none absolute -top-8 -end-8 w-20 h-20 rounded-full bg-blue-500/[0.06] blur-lg group-hover:bg-blue-500/[0.14] transition-colors" />

                      {/* Coach info header */}
                      <div className="relative flex items-start gap-3 min-w-0">
                        <div className="relative shrink-0">
                          <img
                            src={publicMediaUrl(coach.photoUrl)}
                            alt={coach.name}
                            className="w-13 h-13 rounded-2xl object-cover border border-white/20 shadow-md ring-2 ring-blue-500/10 group-hover:ring-blue-500/30 transition-all"
                            onError={e => {
                              e.target.style.display = 'none'
                              if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex'
                            }}
                          />
                          <span className="hidden w-13 h-13 rounded-2xl bg-gradient-to-br from-blue-500/30 to-emerald-500/25 text-blue-700 dark:text-blue-300 items-center justify-center text-sm font-black border border-blue-500/20">
                            {coach.name.charAt(0)}
                          </span>
                          <span
                            className="absolute -bottom-0.5 -end-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-[var(--surface-2)] shadow-xs"
                            title="مربی حاضر در سالن"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 justify-between">
                            <h4 className="text-[13px] font-black text-[var(--label)] truncate m-0">
                              {coach.rawName || coach.name}
                            </h4>
                            <span className="text-[10.5px] font-black text-amber-500 shrink-0 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 inline-flex items-center gap-1">
                              <Icon name="star" size={10} className="fill-amber-500 text-amber-500" />
                              <span>{toPersianDigits(coach.rating)}</span>
                            </span>
                          </div>
                          <div className="text-[11px] text-blue-600 dark:text-blue-400 font-bold truncate mt-0.5">
                            {coach.specialty}
                          </div>
                          <div className="text-[10px] text-[var(--label-3)] font-semibold flex items-center gap-1.5 mt-1">
                            <span className="inline-flex items-center gap-1">
                              <Icon name="award" size={11} className="text-blue-500" />
                              {toPersianDigits(coach.experienceYears)} سال سابقه
                            </span>
                            <span>·</span>
                            <span>{toPersianDigits(coach.activeTrainees)} شاگرد فعال</span>
                          </div>
                        </div>
                      </div>

                      {/* Profile action link */}
                      <div className="relative flex items-center gap-1.5 pt-2.5 border-t border-[var(--sep)]">
                        <a
                          href={`/coaches/${coach.id}`}
                          className="flex-1 py-2 px-2.5 rounded-xl bg-blue-500/12 hover:bg-blue-600 text-blue-600 dark:text-blue-300 hover:text-white text-[11px] font-black text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs group-hover:bg-blue-500 group-hover:text-white"
                        >
                          <Icon name="personCircle" size={14} />
                          <span>مشاهده پروفایل کامل</span>
                        </a>
                        <a
                          href={`/coaches/${coach.id}`}
                          className="py-2 px-3 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-3)] border border-[var(--sep)] text-[var(--label)] text-[11px] font-bold text-center transition-all flex items-center justify-center gap-1 cursor-pointer"
                          title="رزرو سانس خصوصی یا دریافت برنامه"
                        >
                          <span>رزرو</span>
                        </a>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Coach recruitment callout */}
              <div className="mt-3 p-3 rounded-2xl bg-gradient-to-l from-blue-500/[0.08] to-transparent border border-blue-500/20 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
                    <Icon name="award" size={14} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-[var(--label)]">مربی این مجموعه هستید؟</div>
                    <div className="text-[9.5px] text-[var(--label-3)] font-medium">به شبکه مربیان رسمی بیوپاد متصل شوید و شاگردان سالن را هوشمند مدیریت کنید.</div>
                  </div>
                </div>
                <a
                  href="/coach/setup"
                  className="px-3 py-1 rounded-lg bg-blue-500 text-white text-[10px] font-black shadow-sm shrink-0 cursor-pointer"
                >
                  ثبت‌نام مربی
                </a>
              </div>
            </Section>
          )}

          {/* Social Networks & Direct Communication Channels */}
          <GymSocialChannelsSection gym={gym} />

          {/* Location & Routing with Direct Google Maps Link */}
          <Section icon="mapPin" title="آدرس و موقعیت مکانی" hint={gym.city || undefined} tone="rose">
            <div className="rounded-3xl overflow-hidden border border-[var(--sep)] bg-[var(--surface-2)] shadow-sm">
              {/* Clickable Map Banner opening directly in Google Maps */}
              <a
                href={mapHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`مسیریابی ${gym.name} در گوگل مپ`}
                className="group relative block h-36 sm:h-40 bg-gradient-to-br from-rose-500/20 via-blue-500/15 to-[var(--surface)] overflow-hidden cursor-pointer"
              >
                <div
                  className="absolute inset-0 opacity-[0.25] group-hover:opacity-40 transition-opacity duration-300"
                  style={{
                    backgroundImage: 'radial-gradient(circle at 1px 1px, var(--label) 1.2px, transparent 0)',
                    backgroundSize: '18px 18px',
                  }}
                />
                <span className="pointer-events-none absolute -bottom-10 -end-10 w-36 h-36 rounded-full bg-blue-500/25 blur-3xl group-hover:bg-blue-500/40 transition-colors" />

                {/* Radar Concentric Rings around Pin */}
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 p-3 text-center">
                  <div className="relative flex items-center justify-center">
                    <span className="animate-ping absolute w-14 h-14 rounded-full bg-rose-500/30" />
                    <span className="animate-pulse absolute w-20 h-20 rounded-full border border-rose-500/20" />
                    <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white flex items-center justify-center shadow-xl shadow-rose-500/40 group-hover:scale-110 transition-transform duration-300 z-10">
                      <Icon name="mapPin" size={24} />
                    </span>
                  </div>
                  <div className="min-w-0 z-10">
                    <span className="block text-[13px] font-black text-[var(--label)] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors drop-shadow-sm">
                      {gym.name}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black text-white bg-black/70 backdrop-blur-md px-3 py-1 rounded-full mt-1 border border-white/20 shadow-md">
                      <Icon name="arrowUpRight" size={11} />
                      باز کردن موقعیت در Google Maps
                    </span>
                  </div>
                </div>
              </a>

              <div className="p-4 space-y-3">
                {gym.address && (
                  <div className="flex items-start justify-between gap-2.5 p-3 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
                    <a
                      href={mapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-2.5 min-w-0 flex-1 cursor-pointer group"
                    >
                      <Icon name="mapPin" size={16} className="text-rose-500 mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold text-[var(--label-3)]">نشانی دقیق مجموعه:</div>
                        <p className="text-[12.5px] text-[var(--label)] group-hover:text-blue-600 dark:group-hover:text-blue-400 leading-relaxed font-bold m-0 mt-0.5 transition-colors">
                          {gym.address}
                        </p>
                      </div>
                    </a>

                    <button
                      type="button"
                      onClick={async () => {
                        if (navigator.clipboard?.writeText) {
                          await navigator.clipboard.writeText(gym.address)
                          setCopiedAddress(true)
                          setTimeout(() => setCopiedAddress(false), 2000)
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[10px] font-bold text-[var(--label-2)] border border-[var(--sep)] shrink-0 flex items-center gap-1 cursor-pointer transition-colors"
                      title="کپی آدرس"
                    >
                      <Icon name={copiedAddress ? 'check' : 'bookmark'} size={11} className={copiedAddress ? 'text-emerald-500' : ''} />
                      <span>{copiedAddress ? 'کپی شد' : 'کپی'}</span>
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                  <a
                    href={mapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[140px] py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-[11.5px] font-black text-center flex items-center justify-center gap-2 shadow-md shadow-blue-500/25 transition-all cursor-pointer"
                  >
                    <Icon name="mapPin" size={14} />
                    <span>مسیریابی در گوگل مپ</span>
                  </a>
                  {gym.latitude && gym.longitude ? (
                    <a
                      href={`https://neshan.org/maps/@${gym.latitude},${gym.longitude},15z`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-3)] border border-[var(--sep)] text-[var(--label)] text-[11px] font-bold text-center flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>نشان</span>
                    </a>
                  ) : (
                    <a
                      href={`https://neshan.org/maps/search/${encodeURIComponent([gym.name, gym.city].filter(Boolean).join(' '))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-3)] border border-[var(--sep)] text-[var(--label)] text-[11px] font-bold text-center flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>نشان</span>
                    </a>
                  )}
                  {phone && (
                    <a
                      href={`tel:${toAsciiDigits(phone)}`}
                      className="py-2.5 px-3.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-3)] border border-[var(--sep)] text-[var(--label)] text-[11px] font-bold text-center flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Icon name="phone" size={13} />
                      <span>تماس مستقیم</span>
                    </a>
                  )}
                </div>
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

          {/* Multi-Model Tuition & Membership Plans with Statuses */}
          <GymTuitionAndPlansSection gym={gym} isCurrent={isCurrent} />
        </div>

        {/* Sticky CTA */}
        <div className="sticky bottom-0 z-20 px-3 sm:px-6 py-3.5 bg-[var(--surface)]/95 backdrop-blur-xl border-t border-[var(--sep)] shadow-[0_-8px_24px_rgba(0,0,0,0.08)]">
          <button
            type="button"
            onClick={onSelectAsActive}
            disabled={isCurrent}
            className={`w-full py-3.5 rounded-2xl text-[13px] sm:text-sm font-black flex items-center justify-center gap-2.5 transition-all duration-200 ${
              isCurrent
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 cursor-default'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/30 active:scale-[0.99] cursor-pointer'
            }`}
          >
            <Icon name={isCurrent ? 'checkCircle' : 'link'} size={17} />
            <span>{isCurrent ? 'این باشگاه، باشگاه فعال شماست' : 'انتخاب به عنوان باشگاه من'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
