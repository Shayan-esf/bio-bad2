import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useState, useMemo } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import SubPageHeader from '@shared/ui/SubPageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  CoachCaseStudiesModal,
  CoachRequestModal,
} from '@domains/coaching/index.js'
import { useCoachProfile } from './coach-profile/useCoachProfile.js'

export default function CoachCaseStudiesView() {
  const { id } = useParams()
  const nav = useNavigate()
  const {
    coach,
    loading,
    isFa,
    back,
    showRequestModal,
    setShowRequestModal,
    setMyRequest,
  } = useCoachProfile({})

  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedCaseId, setSelectedCaseId] = useState(null)

  const caseStudies = useMemo(() => {
    return Array.isArray(coach?.caseStudies) ? coach.caseStudies : []
  }, [coach?.caseStudies])

  const categories = useMemo(() => {
    const list = []
    caseStudies.forEach((cs) => {
      if (cs?.category && !list.includes(cs.category)) {
        list.push(cs.category)
      }
    })
    return list
  }, [caseStudies])

  const filteredCaseStudies = useMemo(() => {
    if (selectedCategory === 'ALL') return caseStudies
    return caseStudies.filter((cs) => cs.category === selectedCategory)
  }, [caseStudies, selectedCategory])

  const openModal = (caseId = null) => {
    setSelectedCaseId(caseId)
    setModalOpen(true)
  }

  const handleBack = () => {
    if ((window.history.state?.idx || 0) > 0) {
      nav(-1)
    } else {
      nav(`/coaches/${id || ''}`, { replace: true })
    }
  }

  if (loading) {
    return (
      <div className="narrow px-2 sm:px-0 py-2 sm:py-3.5 space-y-4">
        <div className="h-10 rounded-xl bg-[var(--surface-3)] animate-pulse w-48" />
        <div className="h-28 rounded-2xl bg-[var(--surface-2)] animate-pulse border border-[var(--sep)]" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-80 rounded-2xl bg-[var(--surface-2)] animate-pulse border border-[var(--sep)]" />
          <div className="h-80 rounded-2xl bg-[var(--surface-2)] animate-pulse border border-[var(--sep)]" />
        </div>
      </div>
    )
  }

  if (!coach) {
    return (
      <div className="narrow px-2 sm:px-0 py-2 sm:py-3.5" dir={isFa ? 'rtl' : 'ltr'}>
        <SubPageHeader
          title={isFa ? 'کیس‌استادی‌های مربی' : 'Coach Case Studies'}
          backLabel={isFa ? 'مربیان' : 'Coaches'}
          onBack={() => nav('/coaches', { replace: true })}
        />
        <div className="p-10 text-center rounded-3xl bg-[var(--surface)] border border-[var(--sep)] mt-4">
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

  const coachName = coach.name || (isFa ? 'مربی' : 'Coach')

  return (
    <div className="narrow px-2 sm:px-0 py-2 sm:py-3.5 space-y-4 sm:space-y-5" dir={isFa ? 'rtl' : 'ltr'}>
      {/* Header */}
      <SubPageHeader
        title={isFa ? `کیس‌استادی‌های ${coachName}` : `Case Studies - ${coachName}`}
        backLabel={coachName}
        onBack={handleBack}
      />

      {/* Coach Overview Mini Card */}
      <div className="rounded-2xl sm:rounded-3xl bg-[var(--surface)] border border-[var(--sep)] p-3.5 sm:p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            {coach.avatar || coach.heroPhoto ? (
              <img
                src={coach.avatar || coach.heroPhoto}
                alt={coachName}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover border-2 border-amber-500/30"
              />
            ) : (
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-base border border-amber-500/20">
                {coachName.charAt(0)}
              </div>
            )}
            <span className="absolute -bottom-1 -end-1 w-5 h-5 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center text-[10px] shadow-xs">
              <Icon name="sparkles" size={10} />
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-black text-[var(--label)] m-0 truncate">
                {coachName}
              </h2>
              {coach.category && (
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)] font-medium">
                  {coach.category}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[var(--label-3)] font-medium mt-0.5 m-0 line-clamp-1">
              {isFa
                ? 'نتایج ملموس، مقایسه قبل و بعد و پرونده‌های مستند تغییرات شاگردان'
                : 'Documented before/after outcomes and verified trainee transformations'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--sep)] shrink-0">
          <span className="px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-xs border border-amber-500/20 flex items-center gap-1.5">
            <Icon name="award" size={14} />
            <span>
              {toPersianDigits(caseStudies.length)}{' '}
              {isFa ? 'پرونده تحول ثبت‌شده' : 'Documented Cases'}
            </span>
          </span>

          <Link
            to={`/coaches/${coach.id}`}
            className="px-3 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] text-xs font-bold border border-[var(--sep)] transition-colors flex items-center gap-1"
          >
            <span>{isFa ? 'پروفایل کامل' : 'Full Profile'}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
          </Link>
        </div>
      </div>

      {/* Category Filter Chips */}
      {categories.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
              selectedCategory === 'ALL'
                ? 'bg-amber-500 text-stone-950 shadow-sm shadow-amber-500/20'
                : 'bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)] border border-[var(--sep)]'
            }`}
          >
            {isFa ? `همه پرونده‌ها (${toPersianDigits(caseStudies.length)})` : `All (${caseStudies.length})`}
          </button>
          {categories.map((cat) => {
            const count = caseStudies.filter((cs) => cs.category === cat).length
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-amber-500 text-stone-950 shadow-sm shadow-amber-500/20'
                    : 'bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)] border border-[var(--sep)]'
                }`}
              >
                {cat} ({toPersianDigits(count)})
              </button>
            )
          })}
        </div>
      )}

      {/* Case Studies Grid */}
      {filteredCaseStudies.length === 0 ? (
        <div className="rounded-3xl bg-[var(--surface)] border border-[var(--sep)] p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)] flex items-center justify-center mx-auto">
            <Icon name="sparkles" size={20} />
          </div>
          <div className="text-xs font-black text-[var(--label)]">
            {isFa
              ? 'هیچ کیس‌استادی در این دسته‌بندی یافت نشد.'
              : 'No case studies found in this category.'}
          </div>
          {selectedCategory !== 'ALL' && (
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className="text-xs text-amber-600 dark:text-amber-400 font-bold hover:underline cursor-pointer"
            >
              {isFa ? 'مشاهده همه دسته‌بندی‌ها' : 'View all categories'}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filteredCaseStudies.map((cs, idx) => {
            const caseId = cs.id || cs.traineeName || `cs_${idx}`
            const weightDiff = (Number(cs.startWeight) || 0) - (Number(cs.endWeight) || 0)
            const fatDiff = (Number(cs.startFatPct) || 0) - (Number(cs.endFatPct) || 0)

            return (
              <div
                key={caseId}
                className="rounded-2xl sm:rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs hover:border-amber-500/40 transition-all overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {/* Card Header: Trainee Info + Tags */}
                  <div className="p-3.5 sm:p-4 border-b border-[var(--sep)] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black text-xs shrink-0 border border-amber-500/20">
                        {cs.traineeName ? cs.traineeName.charAt(0) : 'ش'}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-[13px] font-black text-[var(--label)] m-0 truncate">
                          {cs.traineeName || (isFa ? 'شاگرد مربی' : 'Trainee')}
                        </h4>
                        {cs.traineeRole && (
                          <p className="text-[10px] text-[var(--label-3)] font-medium mt-0.5 m-0 truncate">
                            {cs.traineeRole}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {cs.category && (
                        <span className="text-[9.5px] px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-bold">
                          {cs.category}
                        </span>
                      )}
                      {(cs.durationText || cs.durationWeeks) && (
                        <span className="text-[9.5px] px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--label-3)] border border-[var(--sep)] font-mono">
                          {cs.durationText || `${toPersianDigits(cs.durationWeeks)} هفته`}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Before / After Photos Split */}
                  <div className="relative aspect-[16/10] bg-stone-950 grid grid-cols-2 gap-0.5 overflow-hidden">
                    {/* Before Photo */}
                    <div className="relative h-full overflow-hidden">
                      <img
                        src={publicMediaUrl(cs.beforePhoto)}
                        alt={`${cs.traineeName || ''} قبل`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <span className="absolute bottom-2 start-2 px-2 py-0.5 rounded-md bg-stone-950/80 text-white text-[9.5px] font-black backdrop-blur-xs border border-white/10">
                        {isFa ? 'قبل از دوره' : 'Before'}
                      </span>
                    </div>

                    {/* After Photo */}
                    <div className="relative h-full overflow-hidden">
                      <img
                        src={publicMediaUrl(cs.afterPhoto)}
                        alt={`${cs.traineeName || ''} بعد`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <span className="absolute bottom-2 end-2 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[9.5px] font-black shadow-xs">
                        {isFa ? 'بعد از دوره' : 'After'}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-3.5 sm:p-4 space-y-3">
                    {/* Metrics Badges */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {cs.startWeight && cs.endWeight && (
                        <div className="px-2.5 py-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[11px] font-bold text-[var(--label)] flex items-center gap-1.5 font-mono">
                          <span className="text-[var(--label-3)] text-[10px] font-sans">
                            {isFa ? 'وزن:' : 'Weight:'}
                          </span>
                          <span dir="ltr">
                            {toPersianDigits(cs.startWeight)} → {toPersianDigits(cs.endWeight)} kg
                          </span>
                          {weightDiff > 0 && (
                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                              (-{toPersianDigits(weightDiff)} kg)
                            </span>
                          )}
                          {weightDiff < 0 && (
                            <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400">
                              (+{toPersianDigits(Math.abs(weightDiff))} kg)
                            </span>
                          )}
                        </div>
                      )}

                      {cs.startFatPct && cs.endFatPct && (
                        <div className="px-2.5 py-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[11px] font-bold text-[var(--label)] flex items-center gap-1.5 font-mono">
                          <span className="text-[var(--label-3)] text-[10px] font-sans">
                            {isFa ? 'چربی:' : 'Fat:'}
                          </span>
                          <span dir="ltr">
                            {toPersianDigits(cs.startFatPct)}% → {toPersianDigits(cs.endFatPct)}%
                          </span>
                          {fatDiff > 0 && (
                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                              (-{toPersianDigits(fatDiff)}%)
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Story summary */}
                    {cs.story && (
                      <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0 line-clamp-3">
                        {cs.story}
                      </p>
                    )}

                    {/* Key Results list */}
                    {Array.isArray(cs.keyResults) && cs.keyResults.length > 0 && (
                      <div className="pt-2 border-t border-[var(--sep)] space-y-1">
                        {cs.keyResults.slice(0, 3).map((res, rIdx) => (
                          <div key={rIdx} className="flex items-center gap-1.5 text-[10.5px] text-[var(--label-2)]">
                            <span className="w-4 h-4 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 text-[10px] font-bold">
                              ✓
                            </span>
                            <span className="truncate">{res}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer Action */}
                <div className="p-3.5 sm:p-4 pt-0">
                  <button
                    type="button"
                    onClick={() => openModal(caseId)}
                    className="w-full py-2.5 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-amber-500/25 active:scale-[0.98]"
                  >
                    <span>{isFa ? 'مشاهده اسلایدر لغزنده و جزئیات کامل' : 'View Slider & Full Case Details'}</span>
                    <Icon name={isFa ? 'arrowLeft' : 'arrowRight'} size={13} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Bottom CTA Card */}
      <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-amber-500/15 via-[var(--surface)] to-[var(--surface-2)] border border-amber-500/30 p-4 sm:p-6 text-center space-y-3.5">
        <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center mx-auto">
          <Icon name="sparkles" size={20} />
        </div>
        <div className="max-w-md mx-auto space-y-1">
          <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
            {isFa ? 'داستان تحول بعدی می‌تواند برای شما باشد' : 'Your Transformation Could Be Next'}
          </h3>
          <p className="text-[11px] sm:text-xs text-[var(--label-3)] font-medium m-0 leading-relaxed">
            {isFa
              ? `طراحی برنامه تمرینی اختصاصی، پایش رژیم غذایی و آنالیز مستمر زیر نظر ${coachName}`
              : `Personalized program design, nutritional guidance, and ongoing feedback with ${coachName}`}
          </p>
        </div>

        <div className="flex items-center justify-center gap-2.5 flex-wrap pt-1">
          <button
            type="button"
            onClick={() => setShowRequestModal(true)}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-stone-950 font-black text-xs transition-all shadow-md shadow-amber-500/20 cursor-pointer flex items-center gap-1.5"
          >
            <Icon name="arrowUpRight" size={14} />
            <span>{isFa ? 'درخواست مربیگری اختصاصی' : 'Request Coaching'}</span>
          </button>

          <Link
            to={`/coaches/${coach.id}`}
            className="px-4 py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-xs border border-[var(--sep)] transition-colors"
          >
            {isFa ? 'مشاهده پکیج‌های مربی' : 'View Coaching Packages'}
          </Link>
        </div>
      </div>

      {/* Deep-dive Interactive Modal */}
      {modalOpen && (
        <CoachCaseStudiesModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          coach={coach}
          caseStudies={caseStudies}
          initialCaseId={selectedCaseId}
          isFa={isFa}
        />
      )}

      {/* Coach Request Modal */}
      {showRequestModal && (
        <CoachRequestModal
          coach={coach}
          isFa={isFa}
          onClose={() => setShowRequestModal(false)}
          onSubmitted={(req) => {
            if (setMyRequest) setMyRequest(req)
            setShowRequestModal(false)
          }}
        />
      )}
    </div>
  )
}
