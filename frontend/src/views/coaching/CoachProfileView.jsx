import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { effectiveLang } from '@shared/lib/i18n/default-lang.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { profileOf, withProfileUpdated } from '@shared/lib/profile/profile-model.js'
import Icon from '@shared/ui/Icon.jsx'
import SubPageHeader from '@shared/ui/SubPageHeader.jsx'
import { DEFAULT_COACHES } from '@domains/coaching/components/CoachBrowsePanel.jsx'
import CoachGalleryBento from '@domains/coaching/components/CoachGalleryBento.jsx'
import CoachRequestModal from '@domains/coaching/components/CoachRequestModal.jsx'
import {
  CoachBioPadAdvantages,
  CoachCaseStudiesCarousel,
  CoachFaq,
  CoachHonorsShowcase,
  CoachProcessTimeline,
  CoachSocialShowcase,
  CoachTuitionMatrix,
  Section,
  getCoachSocialsList,
} from '@domains/coaching/features/profile/CoachProfileSections.jsx'
import { formatToman } from '@domains/coaching/lib/format.js'
import { normalizeCertificates, normalizeGallery } from '@domains/coaching/lib/coach-media.js'

// The photo dissolves into the page body, the same treatment the gym profile uses.
const PHOTO_FADE = {
  WebkitMaskImage: 'linear-gradient(to top, transparent 0%, #000 34%)',
  maskImage: 'linear-gradient(to top, transparent 0%, #000 34%)',
}

const CATEGORY_LABEL = {
  crossfit: { fa: 'کراس‌فیت و هایپرتروفی', en: 'CrossFit & hypertrophy' },
  corrective: { fa: 'اصلاحی و پیلاتس', en: 'Corrective & Pilates' },
  bodybuilding: { fa: 'فیزیک و بادی‌بیلدینگ', en: 'Physique & bodybuilding' },
}

function toAsciiDigits(value) {
  return String(value || '')
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
}

function initialsOf(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
}

function socialLinks(coach, isFa) {
  return [
    coach.instagram && {
      key: 'instagram',
      icon: 'instagram',
      label: isFa ? 'اینستاگرام' : 'Instagram',
      href: `https://instagram.com/${String(coach.instagram).replace('@', '').trim()}`,
      tone: 'bg-pink-500/12 text-pink-600 dark:text-pink-400',
    },
    coach.telegram && {
      key: 'telegram',
      icon: 'telegram',
      label: isFa ? 'تلگرام' : 'Telegram',
      href: `https://t.me/${String(coach.telegram).replace('@', '').trim()}`,
      tone: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
    },
    coach.whatsapp && {
      key: 'whatsapp',
      icon: 'whatsapp',
      label: isFa ? 'واتس‌اپ' : 'WhatsApp',
      href: `https://wa.me/${String(coach.whatsapp).replace(/\D/g, '')}`,
      tone: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
    },
    coach.bale && {
      key: 'bale',
      icon: 'bale',
      label: isFa ? 'بله' : 'Bale',
      href: `https://ble.ir/${String(coach.bale).replace('@', '').trim()}`,
      tone: 'bg-teal-500/12 text-teal-600 dark:text-teal-400',
    },
  ].filter(Boolean)
}

export default function CoachProfileView() {
  const { id } = useParams()
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const user = useStore(s => s.user)
  const config = useStore(s => s.config)
  const toast = useUI(s => s.toast)
  const isFa = effectiveLang(S, config) === 'fa'

  const profile = profileOf(S, user)
  const currentCoachId = profile.dedicatedCoachId || null

  const [coach, setCoach] = useState(null)
  const [loading, setLoading] = useState(true)
  const [myRequest, setMyRequest] = useState(null)
  const [showRequestModal, setShowRequestModal] = useState(false)
  const [selectedPackageForModal, setSelectedPackageForModal] = useState('monthly_plan')
  const [photoBroken, setPhotoBroken] = useState(false)

  useEffect(() => {
    let alive = true
    setLoading(true)
    setPhotoBroken(false)
    ;(async () => {
      try {
        const res = await api(`/api/coaches/${encodeURIComponent(id)}`)
        if (!alive) return
        if (res?.coach) {
          const def = DEFAULT_COACHES.find(d => d.id === res.coach.id)
          setCoach({
            ...def,
            ...res.coach,
            // A missing key means the record predates galleries, so the demo gallery still
            // renders. An explicitly empty array means the coach/admin cleared it.
            gallery: Array.isArray(res.coach.gallery) ? res.coach.gallery : (def?.gallery || []),
            certificates: Array.isArray(res.coach.certificates) ? res.coach.certificates : (def?.certificates || []),
            honors: Array.isArray(res.coach.honors) && res.coach.honors.length ? res.coach.honors : (def?.honors || []),
          })
        } else {
          setCoach(DEFAULT_COACHES.find(d => d.id === id) || null)
        }
      } catch (err) {
        // A server saying "not found" means hidden/suspended — never fall back to the local
        // demo roster for it. Only a browser with no server at all gets the demo coach.
        if (alive) setCoach(err?.status ? null : (DEFAULT_COACHES.find(d => d.id === id) || null))
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => { alive = false }
  }, [id])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const userId = user?.id || profile?.id || ''
        const res = await api(`/api/coaches/my-request?userId=${encodeURIComponent(userId)}`)
        if (!alive) return
        setMyRequest(res?.request || null)
        if (res?.request?.status === 'approved' && res.request.coachId && currentCoachId !== res.request.coachId) {
          update(s => {
            const next = withProfileUpdated(s, {
              dedicatedCoachId: res.request.coachId,
              dedicatedCoachName: res.request.coachName,
              dedicatedCoachSelectedAt: res.request.reviewedAt || new Date().toISOString(),
            })
            Object.assign(s, next)
          })
        }
      } catch {
        if (alive) setMyRequest(null)
      }
    })()
    return () => { alive = false }
  }, [user?.id])

  const back = () => {
    if ((window.history.state?.idx || 0) > 0) nav(-1)
    else nav('/coaches', { replace: true })
  }

  const isCurrent = Boolean(coach && currentCoachId === coach.id)
  const pendingHere = Boolean(coach && myRequest?.status === 'pending' && myRequest.coachId === coach.id)
  const pendingElsewhere = Boolean(myRequest?.status === 'pending' && myRequest.coachId !== coach?.id)

  const actions = useMemo(() => {
    if (!coach) return []
    return [
      coach.phone && {
        key: 'call',
        icon: 'phone',
        label: isFa ? 'تماس' : 'Call',
        href: `tel:${toAsciiDigits(coach.phone)}`,
        tone: 'bg-amber-500 text-stone-950 shadow-md shadow-amber-500/25',
      },
      ...socialLinks(coach, isFa),
    ].filter(Boolean)
  }, [coach, isFa])

  if (loading) {
    return (
      <div className="narrow px-3 py-3 sm:px-0">
        <div className="rounded-[26px] bg-[var(--surface)] border border-[var(--sep)] overflow-hidden animate-pulse">
          <div className="h-72 bg-[var(--surface-3)]" />
          <div className="p-4 space-y-3">
            <div className="h-3 rounded-lg bg-[var(--surface-3)] w-2/3" />
            <div className="h-2.5 rounded-lg bg-[var(--surface-3)] w-1/2" />
            <div className="h-20 rounded-2xl bg-[var(--surface-3)]" />
          </div>
        </div>
      </div>
    )
  }

  if (!coach) {
    return (
      <div className="narrow px-3 py-3 sm:px-0">
        <SubPageHeader title={isFa ? 'پروفایل مربی' : 'Coach profile'} backLabel={isFa ? 'مربیان' : 'Coaches'} onBack={back} />
        <div className="p-10 text-center rounded-3xl bg-[var(--surface)] border border-[var(--sep)]">
          <div className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)] flex items-center justify-center mx-auto mb-3">
            <Icon name="personCircle" size={22} />
          </div>
          <div className="text-xs font-black text-[var(--label)]">
            {isFa ? 'این مربی پیدا نشد یا در دسترس نیست' : 'This coach was not found or is unavailable'}
          </div>
          <button
            type="button"
            onClick={() => nav('/coaches', { replace: true })}
            className="mt-4 px-4 py-2 rounded-xl bg-amber-500 text-stone-950 text-[11.5px] font-black cursor-pointer"
          >
            {isFa ? 'بازگشت به لیست مربیان' : 'Back to coaches'}
          </button>
        </div>
      </div>
    )
  }

  const price = coach.monthlyPackagePrice || coach.sessionPrice || 0
  const services = Array.isArray(coach.services) ? coach.services.filter(Boolean) : []
  const packages = Array.isArray(coach.packages) ? coach.packages : []
  const galleryItems = normalizeGallery(coach.gallery || [])
  const gallery = galleryItems.length
    ? normalizeGallery([
      ...(coach.photoUrl ? [{ url: coach.photoUrl, caption: isFa ? 'عکس مربی' : 'Coach' }] : []),
      ...galleryItems,
    ])
    : []
  const certificates = normalizeCertificates(coach.certificates || [])
  const heroPhoto = coach.photoUrl || galleryItems[0]?.url || ''
  const specialtyChips = String(coach.specialty || '').split(/[،,]/).map(item => item.trim()).filter(Boolean)
  const category = CATEGORY_LABEL[coach.category] ? CATEGORY_LABEL[coach.category][isFa ? 'fa' : 'en'] : ''

  const capacity = Number(coach.maxCapacity) || 0
  const activeTrainees = Number(coach.activeTrainees) || 0
  const freeSeats = Math.max(0, capacity - activeTrainees)
  const capacityFull = capacity > 0 && freeSeats === 0
  const usedPct = capacity > 0 ? Math.min(100, Math.round((activeTrainees / capacity) * 100)) : 0

  const stats = [
    {
      icon: 'medal',
      label: isFa ? 'سابقه مربیگری' : 'Experience',
      value: isFa ? `${toPersianDigits(coach.experienceYears || 0)} سال` : `${coach.experienceYears || 0} yrs`,
    },
    {
      icon: 'calendar',
      label: isFa ? 'کلاس‌های فعال' : 'Classes',
      value: isFa ? `${toPersianDigits(coach.classesCount || 0)} کلاس` : String(coach.classesCount || 0),
    },
    {
      icon: 'figureStrength',
      label: isFa ? 'شاگردان موفق' : 'Trainees',
      value: isFa ? '+۱۵۰ نفر' : '+150 users',
    },
    {
      icon: 'star',
      label: isFa ? 'میزان رضایت' : 'Satisfaction',
      value: isFa ? '۹۹٪ رضایت' : '99% rating',
    },
  ]

  const handleSelectPackage = packageId => {
    setSelectedPackageForModal(packageId || 'monthly_plan')
    setShowRequestModal(true)
  }

  const handleShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : ''
    const text = [coach.name, coach.specialty].filter(Boolean).join(' · ')
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: coach.name, text, url })
        return
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
        toast(isFa ? 'لینک پروفایل کپی شد' : 'Profile link copied')
        return
      }
      toast(isFa ? 'اشتراک‌گذاری در این مرورگر ممکن نیست' : 'Sharing is unavailable in this browser')
    } catch {
      /* the share sheet was dismissed */
    }
  }

  return (
    <div className="narrow px-3 py-3 sm:px-0">
      <SubPageHeader title={isFa ? 'پروفایل مربی' : 'Coach profile'} backLabel={isFa ? 'مربیان' : 'Coaches'} onBack={back} />

      {/* Hero — the coach's own photo is the cover, never a generic avatar */}
      <div className="relative rounded-[26px] overflow-hidden border border-[var(--sep)] shadow-md bg-[var(--surface)]">
        <div className="relative h-72 sm:h-80">
          {heroPhoto && !photoBroken ? (
            <img
              src={heroPhoto}
              alt={coach.name}
              onError={() => setPhotoBroken(true)}
              className="absolute inset-0 w-full h-full object-cover object-[center_20%]"
              style={PHOTO_FADE}
            />
          ) : (
            <div
              className="absolute inset-0 bg-gradient-to-br from-amber-600 via-orange-700 to-stone-900 flex items-center justify-center"
              style={PHOTO_FADE}
            >
              <span className="text-6xl font-black tracking-widest text-white/25">{initialsOf(coach.name)}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" style={PHOTO_FADE} />

          {isCurrent ? (
            <span className="absolute top-3 start-3 text-[9.5px] font-black px-2.5 py-1 rounded-full bg-emerald-600/90 text-white shadow-md backdrop-blur-md border border-white/15 inline-flex items-center gap-1">
              <Icon name="checkCircle" size={10} />
              {isFa ? 'مربی اختصاصی شما' : 'Your coach'}
            </span>
          ) : pendingHere ? (
            <span className="absolute top-3 start-3 text-[9.5px] font-black px-2.5 py-1 rounded-full bg-amber-500/90 text-stone-950 shadow-md backdrop-blur-md inline-flex items-center gap-1">
              <Icon name="hourglass" size={10} />
              {isFa ? 'درخواست در انتظار تایید' : 'Request pending'}
            </span>
          ) : (
            <span className="absolute top-3 start-3 text-[9.5px] font-black px-2.5 py-1 rounded-full bg-amber-500/90 text-stone-950 shadow-md backdrop-blur-md inline-flex items-center gap-1">
              <Icon name="shield" size={10} />
              {isFa ? 'مربی رسمی فدراسیون' : 'Certified coach'}
            </span>
          )}

          <button
            type="button"
            onClick={handleShare}
            aria-label={isFa ? 'اشتراک‌گذاری پروفایل مربی' : 'Share coach profile'}
            className="absolute top-3 end-3 w-9 h-9 rounded-full bg-black/35 text-white border border-white/15 backdrop-blur-md flex items-center justify-center cursor-pointer hover:bg-black/55 active:scale-95 transition-all"
          >
            <Icon name="share" size={16} />
          </button>

          <div className="absolute bottom-8 inset-x-4 text-white min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-xl sm:text-2xl font-black truncate drop-shadow-sm">{coach.name}</span>
              <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-black shadow-xs shrink-0">
                <Icon name="check" size={9} />
              </span>
            </div>
            {specialtyChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-1 mt-1.5">
                {specialtyChips.slice(0, 3).map(chip => (
                  <span
                    key={chip}
                    className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-white/12 text-white/95 border border-white/15 backdrop-blur-sm"
                  >
                    {chip}
                  </span>
                ))}
                {specialtyChips.length > 3 && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-white/10 text-white/80 border border-white/10">
                    +{toPersianDigits(specialtyChips.length - 3)}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick actions — call and the coach's own socials, floating over the hero edge */}
      {actions.length > 0 && (
        <div className="relative z-10 -mt-6 mx-3 sm:mx-4">
          <div className="flex items-stretch gap-1.5 p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-lg shadow-black/[0.06]">
            {actions.map(action => {
              const Tag = action.href ? 'a' : 'div'
              return (
                <Tag
                  key={action.key}
                  href={action.href}
                  {...(action.href?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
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

      <div className={`space-y-3.5 ${actions.length > 0 ? 'mt-3.5' : 'mt-4'}`}>
        {/* Capacity and the coach's working numbers */}
        <div className="rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10.5px] font-bold text-[var(--label-3)]">
                  {isFa ? 'ظرفیت پذیرش شاگرد' : 'Trainee capacity'}
                </div>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-2xl sm:text-3xl font-black text-[var(--label)] tabular-nums">
                    {toPersianDigits(activeTrainees)}
                  </span>
                  <span className="text-[11px] font-bold text-[var(--label-3)]">
                    / {toPersianDigits(capacity)} {isFa ? 'نفر' : 'trainees'}
                  </span>
                </div>
              </div>
              <span
                className={`shrink-0 text-[10px] font-black px-2.5 py-1.5 rounded-full inline-flex items-center gap-1 ${
                  capacityFull
                    ? 'bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)]'
                    : 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300'
                }`}
              >
                <Icon name={capacityFull ? 'users' : 'checkCircle'} size={11} />
                {capacityFull
                  ? (isFa ? 'ظرفیت تکمیل' : 'Full')
                  : (isFa ? `${toPersianDigits(freeSeats)} جای خالی` : `${freeSeats} spots open`)}
              </span>
            </div>

            <div
              className="mt-3 h-2 rounded-full bg-[var(--surface-3)] overflow-hidden"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={capacity}
              aria-valuenow={Math.min(activeTrainees, capacity)}
              aria-label={isFa ? 'درصد پر شدن ظرفیت' : 'Capacity used'}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all"
                style={{ width: `${usedPct}%` }}
              />
            </div>
            <div className="mt-1.5 text-[9.5px] font-bold text-[var(--label-3)]">
              {isFa ? `${toPersianDigits(usedPct)}٪ ظرفیت پر شده` : `${usedPct}% filled`}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-[var(--sep)]">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={`px-1.5 py-3 flex flex-col items-center text-center gap-1 min-w-0 ${index % 2 !== 0 ? 'border-s border-[var(--sep)]' : ''} sm:border-s sm:first:border-s-0`}
              >
                <span className="w-7 h-7 rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                  <Icon name={stat.icon} size={14} />
                </span>
                <div className="text-[11px] sm:text-[12px] font-black text-[var(--label)] leading-none truncate max-w-full">
                  {stat.value}
                </div>
                <div className="text-[8.5px] sm:text-[9.5px] text-[var(--label-3)] font-bold leading-tight">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bento gallery — the coach's own portrait leads the grid */}
        {gallery.length > 0 && (
          <Section
            icon="image"
            title={isFa ? 'گالری تصاویر مربی' : 'Coach gallery'}
            hint={isFa ? `${toPersianDigits(gallery.length)} تصویر از تمرین و شاگردان` : `${gallery.length} training photos`}
          >
            <CoachGalleryBento images={gallery} isFa={isFa} />
          </Section>
        )}

        {/* About — the coach's own introduction */}
        {coach.bio && (
          <Section
            icon="note"
            title={isFa ? 'درباره مربی' : 'About the coach'}
            hint={coach.joinDate ? (isFa ? `عضویت در بیوپاد از ${toPersianDigits(coach.joinDate)}` : `With BioPad since ${coach.joinDate}`) : undefined}
          >
            <p className="text-[12.5px] sm:text-sm text-[var(--label)] leading-7 font-medium m-0">
              {coach.bio}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                <Icon name="shieldCheck" size={11} />
                {isFa ? 'مدرک رسمی فدراسیون و تایید بیوپاد' : 'Federation-certified and BioPad verified'}
              </span>
              {category && (
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-full">
                  <Icon name="dumbbell" size={11} />
                  {category}
                </span>
              )}
            </div>
          </Section>
        )}

        {/* Honors, Medals & Championships Showcase */}
        <CoachHonorsShowcase
          honors={coach.honors || []}
          certificates={certificates}
          isFa={isFa}
        />

        {/* Services & Specialties */}
        {services.length > 0 && (
          <Section
            icon="sparkles"
            title={isFa ? 'خدمات و تخصص‌های مربی' : 'Services & specialties'}
            hint={isFa ? `${toPersianDigits(services.length)} خدمت ارائه می‌شود` : `${services.length} services`}
            tone="sky"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {services.map((service, index) => (
                <div
                  key={`${service}-${index}`}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]"
                >
                  <span className="w-7 h-7 rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                    <Icon name="dumbbell" size={13} />
                  </span>
                  <span className="text-[11.5px] font-bold text-[var(--label)] truncate">{service}</span>
                  <Icon name="check" size={12} className="text-emerald-500 shrink-0 ms-auto" />
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Tuition & Packages Comparison Matrix */}
        <CoachTuitionMatrix
          packages={packages}
          currentPrice={price}
          onSelectPackage={handleSelectPackage}
          isFa={isFa}
        />

        {/* Case Studies & Real Trainee Transformations */}
        <CoachCaseStudiesCarousel coach={coach} isFa={isFa} />

        {/* Social Channels Showcase */}
        <CoachSocialShowcase coach={coach} isFa={isFa} toast={toast} />

        {/* BioPad Ecosystem Synergy & Advantages (2 Tabs: For Trainee vs For Coach) */}
        <CoachBioPadAdvantages isFa={isFa} />

        {/* How the coaching relationship runs */}
        <CoachProcessTimeline isFa={isFa} />

        {/* FAQ */}
        <CoachFaq isFa={isFa} />

        {/* Direct Contact & Social Channels Hub */}
        {(coach.email || coach.phone || getCoachSocialsList(coach, isFa).length > 0) && (
          <Section
            icon="envelope"
            title={isFa ? 'ارتباط مستقیم با مربی' : 'Direct contact & channels'}
            hint={isFa ? 'ایمیل، شماره تماس و پیام‌رسان‌های فعال جهت پاسخگویی' : 'Direct email, phone and active messaging'}
            tone="amber"
          >
            <div className="space-y-3">
              {/* Primary Email & Phone Contacts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {coach.email && (
                  <a
                    href={`mailto:${coach.email}`}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-amber-500/40 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                      <Icon name="envelope" size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[9.5px] text-[var(--label-3)] font-bold">{isFa ? 'ایمیل مربی' : 'Coach email'}</div>
                      <div className="text-[11.5px] font-black text-[var(--label)] truncate" style={{ unicodeBidi: 'isolate' }}>
                        {coach.email}
                      </div>
                    </div>
                    <Icon name="arrowUp" size={11} className="rotate-45 text-[var(--label-3)] shrink-0" />
                  </a>
                )}

                {coach.phone && (
                  <a
                    href={`tel:${coach.phone}`}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-emerald-500/40 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                      <Icon name="phone" size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[9.5px] text-[var(--label-3)] font-bold">{isFa ? 'تماس مستقیم / تلفن' : 'Phone'}</div>
                      <div className="text-[11.5px] font-black text-[var(--label)] truncate font-mono" dir="ltr">
                        {toPersianDigits(coach.phone)}
                      </div>
                    </div>
                    <Icon name="arrowUp" size={11} className="rotate-45 text-[var(--label-3)] shrink-0" />
                  </a>
                )}
              </div>

              {/* Direct Messaging and Social Media Quick Access */}
              {getCoachSocialsList(coach, isFa).length > 0 && (
                <div className="pt-2.5 border-t border-[var(--sep)] space-y-2">
                  <div className="text-[10.5px] font-bold text-[var(--label-2)] flex items-center gap-1.5">
                    <Icon name="link" size={12} className="text-amber-500" />
                    <span>{isFa ? 'شبکه‌های اجتماعی و پیام‌رسان‌های مربی:' : 'Social media & messaging channels:'}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {getCoachSocialsList(coach, isFa).map(s => (
                      <a
                        key={s.key}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-amber-500/50 hover:bg-[var(--surface-3)] transition-all group"
                      >
                        <span className="w-7 h-7 rounded-lg bg-[var(--surface)] flex items-center justify-center shrink-0 border border-[var(--sep)] text-[var(--label)]">
                          <Icon name={s.icon} size={14} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-black text-[var(--label)] truncate">{s.platform}</div>
                          <div className="text-[9px] text-[var(--label-3)] truncate font-mono" dir="ltr">{s.handle}</div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Section>
        )}

        {/* CTA */}
        <div className="relative overflow-hidden rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-500/15 via-[var(--surface)] to-orange-500/10 shadow-xs p-4 sm:p-5">
          <span className="pointer-events-none absolute -top-8 end-4 w-28 h-28 rounded-full bg-amber-500/20 blur-2xl" />
          <div className="relative flex items-center justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold text-[var(--label-3)]">
                {isFa ? 'شهریه ماهانه پکیج تمرین و تغذیه' : 'Monthly training & nutrition plan'}
              </div>
              <div className="text-xl sm:text-2xl font-black text-[var(--label)] mt-1">
                {formatToman(price)}
                <span className="text-[11px] font-bold text-[var(--label-3)] ms-1">{isFa ? 'تومان' : 'Toman'}</span>
              </div>
              <p className="text-[10.5px] text-[var(--label-2)] font-medium m-0 mt-1">
                {isFa
                  ? 'برنامه تمرینی و رژیم اختصاصی، اصلاح فرم حرکات و پایش هفتگی زیر نظر این مربی'
                  : 'A custom plan, form review and weekly check-ins run by this coach'}
              </p>
            </div>
            <span className="flex items-center gap-1.5 text-[10px] font-black text-amber-700 dark:text-amber-300 bg-amber-500/12 px-2.5 py-1.5 rounded-full">
              <Icon name="shieldCheck" size={12} />
              {isFa ? 'تایید بیوپاد' : 'BioPad verified'}
            </span>
          </div>

          <div className="relative mt-3.5">
            {isCurrent ? (
              <div className="w-full py-3 rounded-2xl bg-emerald-500/12 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-black text-[12px] flex items-center justify-center gap-2">
                <Icon name="checkCircle" size={15} />
                <span>{isFa ? 'این مربی، مربی اختصاصی شماست' : 'This coach is your dedicated coach'}</span>
              </div>
            ) : pendingHere ? (
              <div className="w-full py-3 rounded-2xl bg-amber-500/12 border border-amber-500/30 text-amber-800 dark:text-amber-300 font-black text-[12px] flex items-center justify-center gap-2">
                <Icon name="hourglass" size={15} />
                <span>{isFa ? 'درخواست شما در صف بررسی این مربی است' : 'Your request is under review'}</span>
              </div>
            ) : (
              <button
                type="button"
                disabled={pendingElsewhere}
                onClick={() => setShowRequestModal(true)}
                className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-[12.5px] shadow-md shadow-amber-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-amber-500"
              >
                <Icon name="chat" size={15} />
                <span>
                  {pendingElsewhere
                    ? (isFa ? 'یک درخواست دیگر در جریان دارید' : 'You already have a pending request')
                    : (isFa ? 'درخواست برنامه از این مربی' : 'Request coaching from this coach')}
                </span>
              </button>
            )}
          </div>
        </div>

        <p className="text-[10px] text-[var(--label-3)] font-medium text-center leading-relaxed px-2">
          {isFa
            ? 'پس از تایید مربی، برنامه اختصاصی در بخش تمرین فعال می‌شود و امکان پیگیری هفتگی با مربی فراهم است.'
            : 'Once the coach approves, your plan is activated in the workout section with weekly follow-ups.'}
        </p>
      </div>

      {showRequestModal && (
        <CoachRequestModal
          coach={coach}
          isFa={isFa}
          user={user}
          profile={profile}
          initialPackageId={selectedPackageForModal || 'monthly_plan'}
          toast={toast}
          onClose={() => setShowRequestModal(false)}
          onSubmitted={request => {
            if (request) setMyRequest(request)
          }}
        />
      )}
    </div>
  )
}
