import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import { sessionsRemaining } from '@domains/coaching/lib/trainer/coach-overview.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import { useUI } from '@store/ui/useUI.js'
import CoachKpiDetailSheet from '../overview/CoachKpiDetailSheet.jsx'
import CoachTraineePickerSheet from './CoachTraineePickerSheet.jsx'
import DossierActionsSheet from './DossierActionsSheet.jsx'
import SolarProgramSheet from './SolarProgramSheet.jsx'
import { SolarBookAppointmentModal } from '@domains/solar/index.js'
import { TraineeProductPrescribeSheet } from '@domains/shop/index.js'
import DossierContextStrip from './DossierContextStrip.jsx'
import { getDossierSignals } from './dossier-signals.js'

export default function CoachDossierHeader({
  trainee,
  traineesList = [],
  setSelectedTraineeId,
  setDossierSubTab,
  dossierSubTab,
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
      ? { label: 'تمدید دوره', icon: 'repeat', run: () => handleExtendTraineePlan?.(trainee.id) }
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
          onSolarProgram={() => openSolarProgram()}
          onSolarAppointment={() => openSolarAppointment()}
          onExtendPlan={() => handleExtendTraineePlan?.(trainee.id)}
          onPrescribeShop={() => openPrescribeShop()}
          onNavigate={setDossierSubTab}
          close={close}
        />
      ),
      { kind: 'sheet' }
    )

  const openPrescribeShop = () =>
    openSheet(
      close => (
        <TraineeProductPrescribeSheet
          traineeId={trainee.id}
          traineeName={trainee.name || trainee.fullName}
          coachId={trainee.coachId || ''}
          onClose={close}
          onSuccess={() => {
            useUI.getState().toast?.('تجویز کالا با موفقیت برای شاگرد ثبت شد')
          }}
        />
      ),
      { kind: 'sheet' }
    )

  const openSolarProgram = () =>
    openSheet(close => <SolarProgramSheet trainee={trainee} close={close} />, { kind: 'sheet' })

  const openSolarAppointment = () =>
    openSheet(
      close => (
        <SolarBookAppointmentModal
          coachId={trainee?.coachId || ''}
          trainees={traineesList}
          initialTraineeId={trainee?.id}
          onBooked={() => {}}
          onClose={close}
          toast={useUI.getState().toast}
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
  const [photoBroken, setPhotoBroken] = useState(false)
  const photo = !photoBroken && (trainee.photoUrl || trainee.avatarUrl || trainee.photo || trainee.image || (typeof trainee.avatar === 'string' && (trainee.avatar.startsWith('data:') || trainee.avatar.includes('/') || trainee.avatar.startsWith('http')) ? trainee.avatar : null))
  const avatarId = trainee.avatarId || (!photo && typeof trainee.avatar === 'string' && !trainee.avatar.includes('/') ? trainee.avatar : null)

  return (
    <header className="grid grid-cols-1 gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-3 sm:gap-y-2 sm:p-3.5">
      <div className="flex items-center gap-2 sm:col-start-1 sm:row-start-1">
        <button
          type="button"
          onClick={openPicker}
          title="تغییر شاگرد"
          aria-label={`${trainee.name} — تغییر شاگرد`}
          className="-mx-1 flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-xl px-1 text-start transition-colors active:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amber)] sm:flex-none"
        >
          <span
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] text-[13px] font-black text-[var(--label-2)] overflow-hidden"
          >
            {photo ? (
              <img
                src={photo}
                alt={trainee.name}
                className="w-full h-full object-cover"
                onError={() => setPhotoBroken(true)}
              />
            ) : avatarId ? (
              <CharacterAvatar id={avatarId} size={40} ring={false} />
            ) : (
              trainee.initials || 'ش'
            )}
          </span>
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-[15px] font-black leading-tight tracking-[-0.02em] text-[var(--label)]">
              {trainee.name}
            </span>
            <Icon name="chevronDown" size={13} className="shrink-0 text-[var(--label-3)]" />
          </span>
        </button>

        <StatusPill tone="neutral">
          {isPrivate ? 'خصوصی' : 'نیمه‌خصوصی'}
        </StatusPill>
      </div>

      {dossierSubTab && dossierSubTab !== 'summary' && (
        <div className="sm:col-span-2">
          <DossierContextStrip trainee={trainee} onOpenSummary={() => setDossierSubTab('summary')} />
        </div>
      )}

      {signals.length > 0 && (
        <div className="dossier-rail dossier-header-signals sm:col-span-2" role="group" aria-label="وضعیت جاری شاگرد">
          {signals.map(signal => (
            <button
              key={signal.key}
              type="button"
              onClick={() => inspectSignal(signal)}
              aria-haspopup="dialog"
              className={`dossier-signal${signal.attention ? ' is-attention' : ''}`}
            >
              <Icon name={signal.attention ? 'warning' : 'info'} size={13} className="shrink-0" />
              <span>{signal.label}</span>
              {signals.length === 1 && (
                <Icon name="chevronLeft" size={13} className="ms-auto shrink-0 opacity-60" />
              )}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 sm:col-start-2 sm:row-start-1">
        <button
          type="button"
          onClick={primaryAction.run}
          className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--acc)] px-3 text-[12.5px] font-black text-[var(--on-acc)] transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amber)]"
        >
          <Icon name={primaryAction.icon} size={15} />
          <span>{primaryAction.label}</span>
        </button>

        <button
          type="button"
          onClick={openActions}
          aria-haspopup="dialog"
          aria-label="کارهای پرونده"
          className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors active:bg-[var(--surface-3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amber)]"
        >
          <Icon name="more" size={17} />
        </button>
      </div>
    </header>
  )
}
