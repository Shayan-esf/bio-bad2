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

  const {
    price, services, packages, onlinePackages, inPersonClasses, gallery, certificates, heroPhoto, specialtyChips, category,
    capacity, activeTrainees, onlineTrainees, freeSeats, capacityFull, usedPct, stats
  } = coachProfileDetail(coach, isFa)

  return (
    <div className="narrow px-2 sm:px-0 py-2 sm:py-3.5">
      <SubPageHeader title={isFa ? 'پروفایل مربی' : 'Coach profile'} backLabel={isFa ? 'مربیان' : 'Coaches'} onBack={back} />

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
      />

      <div className={`space-y-2.5 sm:space-y-3.5 ${actions.length > 0 ? 'mt-2.5 sm:mt-3.5' : 'mt-3 sm:mt-4'}`}>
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

        {/* Tuition, Packages & Weekly Schedule Matrix with 3 Tabs (Online, In-Person, Schedule) */}
        <CoachTuitionMatrix
          packages={packages}
          onlinePackages={onlinePackages}
          inPersonClasses={inPersonClasses}
          currentPrice={price}
          onSelectPackage={handleSelectPackage}
          coach={coach}
          isFa={isFa}
        />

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
        <CoachCaseStudiesCarousel coach={coach} isFa={isFa} />

        {/* BioPad Ecosystem Synergy & Advantages (2 Tabs: For Trainee vs For Coach) */}
        <CoachBioPadAdvantages isFa={isFa} />

        {/* How the coaching relationship runs */}
        <CoachProcessTimeline isFa={isFa} />

        {/* FAQ */}
        <CoachFaq isFa={isFa} />

        {/* Coach-authored 30-day challenges (only when this coach has published any) */}
        <CoachChallengesCarousel coach={coach} isFa={isFa} />

        {/* Coach-published video courses (only when this coach has any) */}
        <CoachVideoCoursesCarousel coach={coach} isFa={isFa} />

        {/* Coach Recruitment CTA Banner */}
        <CoachJoinBannerCta onOpenApply={() => setShowApplyModal(true)} isFa={isFa} />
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