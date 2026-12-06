import React, { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  summarizeCoachOverview,
  isAtRisk,
  hasPendingCheckin,
} from '@domains/coaching/lib/trainer/coach-overview.js'
import { useUI } from '@store/ui/useUI.js'
import CoachKpiRibbon from '@domains/coaching/components/CoachKpiRibbon.jsx'
import CoachActionCenterCard from '@domains/coaching/components/CoachActionCenterCard.jsx'
import CoachShortcutGrid from '../overview/CoachShortcutGrid.jsx'
import CoachClassesSummaryCard from '../overview/CoachClassesSummaryCard.jsx'
import CoachWeeklyTimetableCard from '../overview/CoachWeeklyTimetableCard.jsx'
import CoachTraineeHighlightsCard from '../overview/CoachTraineeHighlightsCard.jsx'
import CoachKpiDetailSheet from '../overview/CoachKpiDetailSheet.jsx'

function nearestLabel(trainee) {
  if (!trainee) return ''
  if (isAtRisk(trainee)) {
    return `${trainee.name} · ${toPersianDigits(trainee.daysSinceLastSession || 0)} روز بدون ثبت تمرین`
  }
  if (hasPendingCheckin(trainee)) {
    return `${trainee.name} · ارزیابی هفتگی منتظر فیدبک`
  }
  const days = trainee.planExpiryDays
  return typeof days === 'number'
    ? `${trainee.name} · ${toPersianDigits(days)} روز تا پایان دوره`
    : `${trainee.name} · بسته جلسات در حال اتمام`
}

export default function CoachOverviewPage({
  trainees = [],
  classes = [],
  pendingRequestsCount = 0,
  onNavigate,
  onOpenDossier,
  onOpenFollowUp,
  onExtendPlan,
  onAddTrainee,
  onOpenCheckins,
  onOpenAtRisk,
  onOpenSchedule,
  onAddClass,
  onManageClass,
}) {
  const openSheet = useUI(s => s.openSheet)
  const { counts, lists } = useMemo(
    () => summarizeCoachOverview({ trainees, classes, pendingRequestsCount }),
    [trainees, classes, pendingRequestsCount]
  )

  const inspectStat = metric =>
    openSheet(close => <CoachKpiDetailSheet metric={metric} close={close} />, { kind: 'center' })

  const nearest = lists.atRisk[0] || lists.pendingCheckins[0] || lists.expiringPlans[0]

  return (
    <div className="coach-overview">
      <section className="coach-hero">
        <p className="m-0 text-[10.5px] font-extrabold tracking-wide text-amber-700 dark:text-amber-300">
          امروز
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="coach-hero__value">{toPersianDigits(counts.urgent)}</span>
              <span className="text-xs font-extrabold text-[var(--label-2)]">
                اقدام فوری امروز
              </span>
            </div>
            <p className="m-0 mt-2 truncate text-[11.5px] font-bold text-[var(--label-2)]">
              {nearest ? nearestLabel(nearest) : 'مورد فوری‌ای وجود ندارد؛ همه‌چیز در مسیر است.'}
            </p>
          </div>

          {nearest ? (
            <button
              type="button"
              onClick={() => onOpenDossier?.(nearest.id)}
              className="shrink-0 cursor-pointer rounded-xl bg-[var(--label)] px-3.5 py-2 text-[11px] font-black text-[var(--surface)] transition-opacity hover:opacity-90"
            >
              بررسی پرونده
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate?.('students')}
              className="shrink-0 cursor-pointer rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3.5 py-2 text-[11px] font-black text-[var(--label)] transition-colors hover:bg-[var(--surface-2)]"
            >
              مشاهده شاگردان
            </button>
          )}
        </div>
      </section>

      <CoachKpiRibbon stats={counts} onInspect={inspectStat} />

      <div className="coach-overview__split">
        <div className="flex min-w-0 flex-col gap-3.5">
          <CoachActionCenterCard
            trainees={trainees}
            onOpenDossier={onOpenDossier}
            onOpenFollowUp={onOpenFollowUp}
            onExtendPlan={onExtendPlan}
            onViewMore={tab => {
              if (tab === 'at_risk') onOpenAtRisk?.()
              else if (tab === 'pending_checkin') onOpenCheckins?.()
              else onNavigate?.('students')
            }}
            maxItems={4}
          />

          <CoachWeeklyTimetableCard
            classes={classes}
            onManageSchedule={onOpenSchedule}
            onAddClass={onAddClass}
            onManageClass={onManageClass}
          />

          <CoachShortcutGrid
            onAddTrainee={onAddTrainee}
            onOpenBundlesCompare={() => onNavigate?.('bundles_compare')}
            onOpenCheckins={onOpenCheckins}
            onOpenAtRisk={onOpenAtRisk}
            onOpenClasses={() => onNavigate?.('classes')}
            onOpenDietBank={() => onNavigate?.('diet_bank')}
            onOpenSupplementBank={() => onNavigate?.('supplement_bank')}
            onOpenRequests={() => onNavigate?.('requests')}
            onOpenWorkoutBank={() => onNavigate?.('workout_bank')}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-3.5">
          <CoachClassesSummaryCard
            classes={lists.classesByRemaining}
            onOpenClasses={() => onNavigate?.('classes')}
          />
          <CoachTraineeHighlightsCard
            trainees={lists.traineesByPriority}
            total={counts.activeTrainees}
            onOpenTrainee={id => onOpenDossier?.(id)}
            onOpenStudents={() => onNavigate?.('students')}
            onAddTrainee={onAddTrainee}
          />
        </div>
      </div>
    </div>
  )
}
