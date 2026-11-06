import { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button, SearchField } from '@shared/ui/controls.jsx'
import { useUI } from '@store/ui/useUI.js'
import TraineeCard from './components/TraineeCard.jsx'
import TraineeFiltersSheet from './components/TraineeFiltersSheet.jsx'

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
}) {
  const openSheet = useUI(s => s.openSheet)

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
  }

  return (
    <div className="space-y-4 mb-6">
      <section className="coach-card space-y-3">
        <div className="directory-head">
          <h2 className="directory-head__title">فهرست شاگردان</h2>
          <span className="directory-head__count">{fa(traineesCount)} شاگرد</span>
          <Button variant="primary" icon="plus" onClick={onOpenIntakeModal}>
            شاگرد جدید
          </Button>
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
                  <TraineeCard key={trainee.id} trainee={trainee} {...cardProps} />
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
                  <TraineeCard key={trainee.id} trainee={trainee} {...cardProps} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
