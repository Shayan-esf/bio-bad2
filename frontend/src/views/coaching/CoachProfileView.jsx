import { t } from '@shared/lib/i18n/i18n.js'
import React, { useState } from 'react'
import SubPageHeader from '@shared/ui/SubPageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import {
  CoachRequestModal,
  CoachApplicationModal,
  CoachJoinBannerCta,
  CoachCareerTimeline,
} from '@domains/coaching/index.js'
import {
  CoachBioPadAdvantages,
  CoachCaseStudiesCarousel,
  CoachChallengesCarousel,
  CoachVideoCoursesCarousel,
  CoachFaq,
  CoachProcessTimeline,
  CoachTuitionMatrix,
} from '@domains/coaching/features/profile/CoachProfileSections.jsx'
import { useCoachProfile } from './coach-profile/useCoachProfile.js'
import { coachProfileDetail } from './coach-profile/coach-profile-model.js'
import { CoachProfileHero } from './coach-profile/CoachProfileHero.jsx'
import { CoachProfileStats } from './coach-profile/CoachProfileStats.jsx'
import { CoachProfileCta } from './coach-profile/CoachProfileCta.jsx'
import { formatToman } from '@domains/coaching/lib/format.js'

function scrollToSection(id) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function CoachProfileView() {
  const [showApplyModal, setShowApplyModal] = useState(false)
  const vm = useCoachProfile({})
  const {
    nav, coach, loading, setMyRequest, showRequestModal, setShowRequestModal, selectedPackageForModal,
    photoBroken, setPhotoBroken, back, isFa, user, profile, isCurrent, pendingHere, pendingElsewhere,
    actions, toast, handleSelectPackage, handleShare, update
  } = vm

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
        <SubPageHeader title={t("Coach profile")} backLabel={t("Coaches")} onBack={back} />
        <div className="p-10 text-center rounded-3xl bg-[var(--surface)] border border-[var(--sep)]">
          <div className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)] flex items-center justify-center mx-auto mb-3">
            <Icon name="personCircle" size={22} />
          </div>
          <div className="text-xs font-black text-[var(--label)]">
            {t("This coach was not found or is unavailable")}
          </div>
          <button
            type="button"
            onClick={() => nav('/coaches', { replace: true })}
            className="mt-4 px-4 py-2 rounded-xl bg-amber-500 text-stone-950 text-[11.5px] font-black cursor-pointer"
          >
            {t("Back to coaches")}
          </button>
        </div>
      </div>
    )
  }

  const {
    price, services, packages, onlinePackages, inPersonClasses, gallery, certificates, heroPhoto, specialtyChips, category,
    capacity, activeTrainees, onlineTrainees, freeSeats, capacityFull, usedPct, stats
  } = coachProfileDetail(coach, isFa)

  const hasAbout = Boolean(coach.bio || coach.aboutStructured)
  const hasCaseStudies = Array.isArray(coach.caseStudies) && coach.caseStudies.length > 0
  const jumpLinks = [
    hasAbout && { id: 'coach-about', label: isFa ? 'درباره مربی' : 'About' },
    { id: 'coach-packages', label: isFa ? 'پکیج‌ها و کلاس‌ها' : 'Packages' },
    hasCaseStudies && { id: 'coach-results', label: isFa ? 'نتایج شاگردان' : 'Results' },
    { id: 'coach-faq', label: isFa ? 'سوالات متداول' : 'FAQ' },
  ].filter(Boolean)

  return (
    <div className="narrow px-2 sm:px-0 py-2 sm:py-3.5 pb-0 sm:pb-4">
      <SubPageHeader title={t("Coach profile")} backLabel={t("Coaches")} onBack={back} />

      <CoachProfileHero
        coach={coach}
        isFa={isFa}
        isCurrent={isCurrent}
        pendingHere={pendingHere}
        actions={actions}
        heroPhoto={heroPhoto}
        photoBroken={photoBroken}
        setPhotoBroken={setPhotoBroken}
        specialtyChips={specialtyChips}
        handleShare={handleShare}
        onViewPackages={() => scrollToSection('coach-packages')}
      />

      {jumpLinks.length > 1 && (
        <nav
          aria-label={isFa ? 'دسترسی سریع به بخش‌ها' : 'Quick section navigation'}
          className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
        >
          {jumpLinks.map(link => (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollToSection(link.id)}
              className="shrink-0 px-3 py-1.5 rounded-full bg-[var(--surface)] hover:bg-[var(--surface-2)] border border-[var(--sep)] text-[11px] font-bold text-[var(--label-2)] hover:text-[var(--label)] transition-colors cursor-pointer active:scale-95"
            >
              {link.label}
            </button>
          ))}
        </nav>
      )}

      <div className={`space-y-2.5 sm:space-y-3.5 ${jumpLinks.length > 1 ? 'mt-2' : actions.length > 0 ? 'mt-2.5 sm:mt-3.5' : 'mt-3 sm:mt-4'}`}>
        <CoachProfileStats
          isFa={isFa}
          activeTrainees={activeTrainees}
          onlineTrainees={onlineTrainees}
          capacity={capacity}
          capacityFull={capacityFull}
          freeSeats={freeSeats}
          usedPct={usedPct}
          stats={stats}
          gallery={gallery}
          coach={coach}
          certificates={certificates}
          category={category}
          services={services}
        />

        {/* Career Path & Gym Affiliations Timeline */}
        <CoachCareerTimeline
          timeline={coach.careerTimeline}
          coach={coach}
          isFa={isFa}
        />

        {/* Tuition, Packages & Weekly Schedule Matrix with 2 Tabs (Online, In-Person) */}
        <div id="coach-packages" className="scroll-mt-16">
          <CoachTuitionMatrix
            packages={packages}
            onlinePackages={onlinePackages}
            inPersonClasses={inPersonClasses}
            currentPrice={price}
            onSelectPackage={handleSelectPackage}
            coach={coach}
            isFa={isFa}
          />
        </div>

        {/* Primary Coach Coaching / Class CTA Card */}
        <CoachProfileCta
          isFa={isFa}
          price={price}
          isCurrent={isCurrent}
          pendingHere={pendingHere}
          pendingElsewhere={pendingElsewhere}
          setShowRequestModal={setShowRequestModal}
        />

        {/* Case Studies & Real Trainee Transformations */}
        <div id="coach-results" className="scroll-mt-16">
          <CoachCaseStudiesCarousel coach={coach} isFa={isFa} />
        </div>

        {/* BioPad Ecosystem Synergy & Advantages (2 Tabs: For Trainee vs For Coach) */}
        <CoachBioPadAdvantages isFa={isFa} />

        {/* How the coaching relationship runs */}
        <CoachProcessTimeline isFa={isFa} />

        {/* FAQ */}
        <div id="coach-faq" className="scroll-mt-16">
          <CoachFaq isFa={isFa} />
        </div>

        {/* Coach-authored 30-day challenges (only when this coach has published any) */}
        <CoachChallengesCarousel coach={coach} isFa={isFa} />

        {/* Coach-published video courses (only when this coach has any) */}
        <CoachVideoCoursesCarousel coach={coach} isFa={isFa} />

        {/* Coach Recruitment CTA Banner */}
        <CoachJoinBannerCta onOpenApply={() => setShowApplyModal(true)} isFa={isFa} />
      </div>

      {/* Full-Width Sticky Bottom Action Bar */}
      <div className="sticky bottom-0 z-20 mt-4 -mx-2 sm:mx-0 rounded-t-3xl sm:rounded-2xl bg-[var(--surface)]/95 backdrop-blur-lg border-t sm:border border-[var(--sep)] shadow-[0_-8px_30px_rgba(0,0,0,0.12)] px-4 sm:px-5 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-baseline justify-between sm:flex-col sm:items-start gap-1 min-w-0">
          <div className="text-xs sm:text-[13px] font-bold text-[var(--label-3)]">
            {isFa ? 'شروع مربیگری آنلاین' : 'Starting monthly'}
          </div>
          <div className="text-xl sm:text-2xl font-black text-[var(--label)] tabular-nums leading-tight">
            {formatToman(price)}
            <span className="text-xs sm:text-sm font-bold text-[var(--label-3)] ms-1.5">{t("Toman")}</span>
          </div>
        </div>

        {isCurrent ? (
          <span className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-emerald-500/12 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-sm font-black inline-flex items-center justify-center gap-2">
            <Icon name="checkCircle" size={18} />
            {isFa ? 'مربی شما' : 'Your coach'}
          </span>
        ) : pendingHere ? (
          <span className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-amber-500/12 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-sm font-black inline-flex items-center justify-center gap-2">
            <Icon name="hourglass" size={18} />
            {isFa ? 'در انتظار تایید' : 'Pending'}
          </span>
        ) : (
          <button
            type="button"
            disabled={pendingElsewhere}
            onClick={() => setShowRequestModal(true)}
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-sm sm:text-[15px] font-black shadow-md shadow-amber-500/25 inline-flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Icon name="chat" size={18} />
            <span>{pendingElsewhere ? (isFa ? 'درخواست فعال دارید' : 'Request active') : t("Request coaching / class")}</span>
          </button>
        )}
      </div>

      {showRequestModal && (
        <CoachRequestModal
          key={selectedPackageForModal || 'coach-request-modal'}
          coach={{ ...coach, packages }}
          packages={packages}
          isFa={isFa}
          user={user}
          profile={profile}
          update={update}
          initialPackageId={selectedPackageForModal || 'monthly_plan'}
          toast={toast}
          onClose={() => setShowRequestModal(false)}
          onSubmitted={request => {
            if (request) setMyRequest(request)
          }}
        />
      )}

      {showApplyModal && (
        <CoachApplicationModal
          isOpen={showApplyModal}
          onClose={() => setShowApplyModal(false)}
          user={user}
          toast={toast}
        />
      )}
    </div>
  )
}