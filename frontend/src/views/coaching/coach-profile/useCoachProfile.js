import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { effectiveLang } from '@shared/lib/i18n/default-lang.js'
import { profileOf, withProfileUpdated } from '@shared/lib/profile/profile-model.js'
import { DEFAULT_COACHES } from '@domains/coaching/components/CoachBrowsePanel.jsx'
import { toAsciiDigits, socialLinks } from './coach-profile-model.js'

export function useCoachProfile({}) {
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
        const res = await api(`/api/coaches/${encodeURIComponent(id)}`, { cache: 'no-store' })
        if (!alive) return
        if (res?.coach) {
          const def = DEFAULT_COACHES.find(d => d.id === res.coach.id)
          setCoach({
            ...def,
            ...res.coach,
            photoUrl: publicMediaUrl(res.coach.photoUrl ?? def?.photoUrl),
            cardPhotoUrl: publicMediaUrl(res.coach.cardPhotoUrl ?? def?.cardPhotoUrl),
            // A missing key means the record predates galleries, so the demo gallery still
            // renders. An explicitly empty array means the coach/admin cleared it.
            gallery: Array.isArray(res.coach.gallery) ? res.coach.gallery : (def?.gallery || []),
            certificates: Array.isArray(res.coach.certificates) ? res.coach.certificates : (def?.certificates || []),
            honors: Array.isArray(res.coach.honors) ? res.coach.honors : (def?.honors || []),
            careerTimeline: Array.isArray(res.coach.careerTimeline) ? res.coach.careerTimeline : (def?.careerTimeline || []),
            caseStudies: Array.isArray(res.coach.caseStudies) ? res.coach.caseStudies : (def?.caseStudies || []),
            aboutStructured: res.coach.aboutStructured || def?.aboutStructured || null,
            gymClasses: Array.isArray(res.coach.gymClasses) ? res.coach.gymClasses : (def?.gymClasses || []),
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
        tone: 'bg-amber-500 hover:bg-amber-400 text-stone-950 shadow-md shadow-amber-500/25',
      },
      coach.instagram && {
        key: 'instagram',
        icon: 'instagram',
        label: coach.instagram ? `@${String(coach.instagram).replace('@', '').trim()}` : (isFa ? 'اینستاگرام' : 'Instagram'),
        href: `https://instagram.com/${String(coach.instagram).replace('@', '').trim()}`,
        tone: 'bg-gradient-to-r from-purple-600 via-pink-600 to-rose-500 hover:opacity-95 text-white shadow-md shadow-pink-500/25',
        isPrimary: true,
      },
    ].filter(Boolean)
  }, [coach, isFa])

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

  return {
    nav, S, update, user, config, toast, isFa, profile, currentCoachId,
    coach, loading, myRequest, setMyRequest, showRequestModal, setShowRequestModal,
    selectedPackageForModal, photoBroken, setPhotoBroken, back,
    isCurrent, pendingHere, pendingElsewhere, actions, handleSelectPackage, handleShare
  }
}
