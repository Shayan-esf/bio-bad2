import { useMemo, useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button, SearchField } from '@shared/ui/controls.jsx'
import { useUI } from '@store/ui/useUI.js'
import TraineeCard from './components/TraineeCard.jsx'
import TraineeFiltersSheet from './components/TraineeFiltersSheet.jsx'
import { BulkCheckinReminderSheet, BulkTemplateAssignSheet } from './components/BulkActionsSheets.jsx'

const fa = toPersianDigits

// Attention is a fixed order, not a sort: a pending evaluation outranks an absence, which
// outranks an almost-empty package. A trainee appears once, under the highest reason they hit,
// and the caller's order is kept inside each group so nothing is hidden or reshuffled.
function attentionRank(trainee) {
  if (trainee.hasPendingCheckin) return 1
  const absenceDays = trainee.daysSinceLastSession ?? 0
  if (trainee.churnRiskLevel === 'critical' || absenceDays > 7) return 2
  const quota = trainee.sessionQuota
  if (quota) {
    const total = quota.totalPackageSessions || 0
    const done = quota.completedSessions || 0
    const remaining = quota.remainingSessions ?? Math.max(total - done, 0)
    if (remaining <= 2) return 3
  }
  return 0
}

export default function TraineesDirectorySection({
  filteredTrainees,
  traineesCount,
  searchQuery,
  setSearchQuery,
  tierFilter,
  setTierFilter,
  churnRiskFilter,
  setChurnRiskFilter,
  traineeFilter,
  setTraineeFilter,
  onOpenIntakeModal,
  onPunchTraineeSession,
  onOpenTraineeDossier,
  onOpenFollowUp,
  onBulkExtendPlans,
  onBulkSendCheckinReminder,
  onBulkApplyWorkoutTemplate,
  coachBankWorkouts = [],
}) {
  const openSheet = useUI(s => s.openSheet)
  const [selectionMode, setSelectionMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState([])

  const hasBulkHandlers = Boolean(
    onBulkExtendPlans || onBulkSendCheckinReminder || onBulkApplyWorkoutTemplate
  )

  const toggleSelectionMode = () => {
    setSelectionMode(prev => {
      if (prev) setSelectedIds([])
      return !prev
    })
  }

  const toggleSelectTrainee = id => {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  const allFilteredSelected =
    filteredTrainees.length > 0 && filteredTrainees.every(t => selectedIds.includes(t.id))

  const toggleSelectAllFiltered = () => {
    if (allFilteredSelected) {
      setSelectedIds([])
      return
    }
    setSelectedIds(filteredTrainees.map(t => t.id))
  }

  const finishBulk = () => {
    setSelectedIds([])
    setSelectionMode(false)
  }

  const openBulkReminder = () =>
    openSheet(
      close => (
        <BulkCheckinReminderSheet
          count={selectedIds.length}
          onSend={msg => {
            onBulkSendCheckinReminder?.(selectedIds, msg)
            finishBulk()
          }}
          close={close}
        />
      ),
      { kind: 'sheet' }
    )

  const openBulkTemplate = () =>
    openSheet(
      close => (
        <BulkTemplateAssignSheet
          count={selectedIds.length}
          coachBankWorkouts={coachBankWorkouts}
          onApply={(days, split) => {
            onBulkApplyWorkoutTemplate?.(selectedIds, days, split)
            finishBulk()
          }}
          close={close}
        />
      ),
      { kind: 'sheet' }
    )

  const filterCount =
    (tierFilter !== 'all' ? 1 : 0) +
    (churnRiskFilter !== 'all' ? 1 : 0) +
    (traineeFilter !== 'all' ? 1 : 0)
  const hasActiveFilters = filterCount > 0 || !!searchQuery

  const clearFilters = () => {
    setSearchQuery('')
    setTierFilter('all')
    setChurnRiskFilter('all')
    setTraineeFilter('all')
  }

  const { attention, rest } = useMemo(() => {
    const urgent = []
    const calm = []
    for (const trainee of filteredTrainees) {
      if (attentionRank(trainee) > 0) urgent.push(trainee)
      else calm.push(trainee)
    }
    return { attention: urgent, rest: calm }
  }, [filteredTrainees])

  const openFilters = () =>
    openSheet(
      close => (
        <TraineeFiltersSheet
          tierFilter={tierFilter}
          setTierFilter={setTierFilter}
          churnRiskFilter={churnRiskFilter}
          setChurnRiskFilter={setChurnRiskFilter}
          traineeFilter={traineeFilter}
          setTraineeFilter={setTraineeFilter}
          onClear={clearFilters}
          close={close}
        />
      ),
      { kind: 'sheet' }
    )

  const cardProps = {
    onOpenTraineeDossier,
    onPunchTraineeSession,
    onOpenFollowUp,
    selectable: selectionMode,
    onToggleSelect: toggleSelectTrainee,
  }

  return (
    <div className="space-y-4 mb-6">
      <section className="coach-card space-y-3">
        <div className="directory-head">
          <h2 className="directory-head__title">فهرست شاگردان</h2>
          <span className="directory-head__count">{fa(traineesCount)} شاگرد</span>
          <div className="flex items-center gap-2">
            {hasBulkHandlers && filteredTrainees.length > 0 && (
              <Button
                variant={selectionMode ? 'primary' : 'tinted'}
                icon={selectionMode ? 'xmark' : 'check'}
                onClick={toggleSelectionMode}
              >
                {selectionMode ? 'لغو انتخاب' : 'اقدام گروهی'}
              </Button>
            )}
            <Button variant="primary" icon="plus" onClick={onOpenIntakeModal}>
              شاگرد جدید
            </Button>
          </div>
        </div>

        <div className="directory-controls">
          <SearchField
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery('')}
            placeholder="جستجو نام، هدف، شماره..."
            aria-label="جستجوی شاگرد"
          />
          <Button variant="tinted" icon="filter" onClick={openFilters} aria-haspopup="dialog">
            {filterCount > 0 ? `فیلترها (${fa(filterCount)})` : 'فیلترها'}
          </Button>
        </div>

        {selectionMode && (
          <div
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--amber)]/35 bg-[var(--amber)]/8 p-3"
            role="region"
            aria-label="نوار اقدامات گروهی شاگردان"
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleSelectAllFiltered}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-[11.5px] font-extrabold text-[var(--label)]"
              >
                <Icon name="check" size={13} />
                <span>{allFilteredSelected ? 'لغو انتخاب همه' : `انتخاب همه (${fa(filteredTrainees.length)})`}</span>
              </button>
              <span className="text-[11.5px] font-black text-[var(--label-2)]">
                {fa(selectedIds.length)} انتخاب‌شده
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {onBulkSendCheckinReminder && (
                <button
                  type="button"
                  disabled={selectedIds.length === 0}
                  onClick={openBulkReminder}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--label)] px-3 text-[11px] font-black text-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Icon name="clipboard" size={13} />
                  <span>یادآوری چک‌این</span>
                </button>
              )}

              {onBulkApplyWorkoutTemplate && (
                <button
                  type="button"
                  disabled={selectedIds.length === 0}
                  onClick={openBulkTemplate}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--amber)] px-3 text-[11px] font-black text-[#20160a] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Icon name="barbell" size={13} />
                  <span>انتساب الگوی تمرین</span>
                </button>
              )}

              {onBulkExtendPlans && (
                <button
                  type="button"
                  disabled={selectedIds.length === 0}
                  onClick={() => {
                    onBulkExtendPlans(selectedIds)
                    finishBulk()
                  }}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-[11px] font-black text-[var(--label)] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Icon name="repeat" size={13} />
                  <span>تمدید +۴ هفته</span>
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {filteredTrainees.length === 0 ? (
        <div className="empty directory-empty">
          <div className="ico">
            <Icon name="personCircle" />
          </div>
          {traineesCount === 0 ? (
            <>
              <p>هنوز شاگردی ثبت نشده است.</p>
              <Button variant="primary" icon="plus" onClick={onOpenIntakeModal}>
                ثبت اولین شاگرد
              </Button>
            </>
          ) : (
            <>
              <p>شاگردی با این فیلترها پیدا نشد.</p>
              {hasActiveFilters && (
                <Button variant="tinted" icon="reset" onClick={clearFilters}>
                  پاک کردن فیلترها
                </Button>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {attention.length > 0 && (
            <section className="dossier-group">
              <h3 className="dossier-group__title">
                نیازمند توجه <span>({fa(attention.length)})</span>
              </h3>
              <div className="directory-list">
                {attention.map(trainee => (
                  <TraineeCard
                    key={trainee.id}
                    trainee={trainee}
                    selected={selectedIds.includes(trainee.id)}
                    {...cardProps}
                  />
                ))}
              </div>
            </section>
          )}

          {rest.length > 0 && (
            <section className="dossier-group">
              {attention.length > 0 && (
                <h3 className="dossier-group__title">
                  بقیه شاگردان <span>({fa(rest.length)})</span>
                </h3>
              )}
              <div className="directory-list">
                {rest.map(trainee => (
                  <TraineeCard
                    key={trainee.id}
                    trainee={trainee}
                    selected={selectedIds.includes(trainee.id)}
                    {...cardProps}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
