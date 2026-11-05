import Icon from '@shared/ui/Icon.jsx'
import { sessionsRemaining } from '@domains/coaching/lib/trainer/coach-overview.js'
import { useUI } from '@store/ui/useUI.js'
import CoachKpiDetailSheet from '../overview/CoachKpiDetailSheet.jsx'
import CoachTraineePickerSheet from './CoachTraineePickerSheet.jsx'
import DossierActionsSheet from './DossierActionsSheet.jsx'
import { getDossierSignals } from './dossier-signals.js'

export default function CoachDossierHeader({
  trainee,
  traineesList = [],
  setSelectedTraineeId,
  setDossierSubTab,
  setIsExportModalOpen,
  handlePunchTraineeSession,
  handleExtendTraineePlan,
  handleOpenFollowUp,
}) {
  const openSheet = useUI(s => s.openSheet)
  if (!trainee) return null

  const signals = getDossierSignals(trainee)
  const pendingCheckin = signals.some(signal => signal.key === 'checkin')
  const remaining = sessionsRemaining(trainee)
  const expiryDays = typeof trainee.planExpiryDays === 'number' ? trainee.planExpiryDays : null
  const needsRenewal =
    trainee.planStatus === 'needs_renewal' ||
    remaining <= 2 ||
    (expiryDays !== null && expiryDays <= 4)

  const primaryAction = pendingCheckin
    ? { label: 'بررسی چک‌این', icon: 'clipboard', run: () => setDossierSubTab('weekly_checkins') }
    : needsRenewal
      ? { label: 'تمدید دوره', icon: 'refreshCw', run: () => handleExtendTraineePlan?.(trainee.id) }
      : { label: 'پانچ حضور', icon: 'check', run: () => handlePunchTraineeSession?.(trainee.id) }

  const openPicker = () =>
    openSheet(
      close => (
        <CoachTraineePickerSheet
          trainees={traineesList}
          selectedId={trainee.id}
          onSelect={setSelectedTraineeId}
          close={close}
        />
      ),
      { kind: 'sheet' }
    )

  const openActions = () =>
    openSheet(
      close => (
        <DossierActionsSheet
          onExportPdf={() => setIsExportModalOpen?.(true)}
          onFollowUp={() => handleOpenFollowUp?.(trainee)}
          onExtendPlan={() => handleExtendTraineePlan?.(trainee.id)}
          onNavigate={setDossierSubTab}
          close={close}
        />
      ),
      { kind: 'sheet' }
    )

  const inspectSignal = signal =>
    openSheet(
      close => (
        <CoachKpiDetailSheet
          metric={{ key: signal.key, label: signal.label, icon: 'info' }}
          summary={signal.summary}
          basis={signal.basis}
          close={close}
        />
      ),
      { kind: 'center' }
    )

  const isPrivate = trainee.membershipTier === 'private'

  return (
    <header className="dossier-header">
      <div className="dossier-header__top">
        <span className="dossier-avatar" aria-hidden="true">
          {trainee.initials || 'ش'}
        </span>

        <button type="button" onClick={openPicker} className="dossier-picker-btn" title="تغییر شاگرد">
          <span className="dossier-picker-btn__name">{trainee.name}</span>
          <Icon name="chevronDown" size={13} className="text-[var(--label-3)]" />
        </button>

        <span className={`dossier-pill${isPrivate ? ' dossier-pill--private' : ''}`}>
          {isPrivate ? 'خصوصی' : 'نیمه‌خصوصی'}
        </span>

        {trainee.planStatus === 'needs_renewal' && (
          <span className="dossier-pill">دوره نیازمند تمدید</span>
        )}
      </div>

      {signals.length > 0 && (
        <div className="dossier-signals" aria-label="وضعیت جاری شاگرد">
          {signals.map(signal => (
            <button
              key={signal.key}
              type="button"
              onClick={() => inspectSignal(signal)}
              aria-haspopup="dialog"
              className={`dossier-signal${signal.attention ? ' is-attention' : ''}`}
            >
              <span>{signal.label}</span>
            </button>
          ))}
        </div>
      )}

      <div className="dossier-header__actions">
        <button type="button" onClick={primaryAction.run} className="dossier-cta">
          <Icon name={primaryAction.icon} size={14} />
          <span>{primaryAction.label}</span>
        </button>

        <button
          type="button"
          onClick={openActions}
          aria-haspopup="dialog"
          aria-label="کارهای پرونده"
          className="dossier-more-btn"
        >
          <Icon name="more" size={16} />
        </button>
      </div>
    </header>
  )
}
