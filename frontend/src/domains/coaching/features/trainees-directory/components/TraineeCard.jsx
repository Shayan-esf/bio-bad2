import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import { CharacterAvatar } from '@domains/companion/index.js'

const fa = toPersianDigits

export function planStatusOf(trainee) {
  const status = trainee.planStatus || 'active'
  if (status === 'expired') return { label: 'منقضی شده', tone: 'amber' }
  if (status === 'needs_renewal') return { label: `تمدید • ${fa(trainee.planExpiryDays)} روز`, tone: 'amber' }
  return { label: `فعال • ${fa(trainee.planExpiryDays)} روز`, tone: 'neutral' }
}

export function quotaOf(trainee) {
  const quota = trainee.sessionQuota
  if (!quota) return null
  const total = quota.totalPackageSessions || 0
  const done = quota.completedSessions || 0
  const remaining = quota.remainingSessions ?? Math.max(total - done, 0)
  return {
    total,
    done,
    remaining,
    expiring: remaining <= 2,
    pct: total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0,
  }
}

export default function TraineeCard({
  trainee,
  onOpenTraineeDossier,
  onPunchTraineeSession,
  onOpenFollowUp,
  selectable = false,
  selected = false,
  onToggleSelect,
}) {
  const quota = quotaOf(trainee)
  const plan = planStatusOf(trainee)
  const absenceDays = trainee.daysSinceLastSession ?? 0
  const isCritical = trainee.churnRiskLevel === 'critical'
  const isAtRisk = isCritical || absenceDays > 7
  const tierLabel = trainee.membershipTier === 'private' ? 'خصوصی' : 'نیمه‌خصوصی'
  const followUpContext = isAtRisk
    ? 'at_risk'
    : trainee.hasPendingCheckin
      ? 'pending_checkin'
      : quota?.expiring
        ? 'expiring'
        : 'plan_ready'

  const meta = [
    trainee.age ? `${fa(trainee.age)} سال` : null,
    trainee.biometrics?.weightKg
      ? `${fa(trainee.biometrics.weightKg)} کیلوگرم`
      : 'وزن ثبت نشده',
    tierLabel,
  ].filter(Boolean)

  const [photoBroken, setPhotoBroken] = useState(false)
  const photo = !photoBroken && (trainee.photoUrl || trainee.avatarUrl || trainee.photo || trainee.image || (typeof trainee.avatar === 'string' && (trainee.avatar.startsWith('data:') || trainee.avatar.includes('/') || trainee.avatar.startsWith('http')) ? trainee.avatar : null))
  const avatarId = trainee.avatarId || (!photo && typeof trainee.avatar === 'string' && !trainee.avatar.includes('/') ? trainee.avatar : null)

  const handleCardActivate = () => {
    if (selectable) {
      onToggleSelect?.(trainee.id)
      return
    }
    onOpenTraineeDossier?.(trainee.id)
  }

  return (
    <article
      className={`trainee-card group cursor-pointer transition-colors${
        selectable && selected ? ' ring-2 ring-[var(--amber)]' : ''
      }`}
      onClick={handleCardActivate}
      role="button"
      tabIndex={0}
      aria-pressed={selectable ? selected : undefined}
      aria-label={selectable ? `انتخاب شاگرد ${trainee.name}` : `پرونده شاگرد ${trainee.name}`}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target === e.currentTarget || !e.target.closest('button, a, input')) {
            e.preventDefault()
            handleCardActivate()
          }
        }
      }}
    >
      <div className="trainee-card__top">
        {selectable && (
          <span
            aria-hidden="true"
            className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg border transition-colors ${
              selected
                ? 'border-[var(--amber)] bg-[var(--amber)] text-[#20160a]'
                : 'border-[var(--sep-strong)] bg-[var(--surface-2)]'
            }`}
          >
            {selected && <Icon name="check" size={14} />}
          </span>
        )}
        <div className="trainee-card__avatar overflow-hidden" aria-hidden="true">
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
            trainee.initials
          )}
        </div>

        <div className="trainee-card__identity">
          <div className="flex items-start justify-between gap-2">
            <h3 className="trainee-card__name flex items-center gap-1.5 transition-colors group-hover:text-[var(--accent)]">
              <span>{trainee.name}</span>
              <Icon name="chevronLeft" size={13} className="text-[var(--label-3)] shrink-0 opacity-70" />
            </h3>
            <StatusPill tone={plan.tone}>{plan.label}</StatusPill>
          </div>

          <div className="trainee-card__meta">
            {meta.map((item, idx) => (
              <span key={item} className="flex items-center gap-2">
                {idx > 0 && <span className="trainee-card__dot">•</span>}
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <p className="trainee-card__goal">
        <span className="text-[var(--label-3)]">هدف: </span>
        <span className="font-semibold text-[var(--label)]">{trainee.goal}</span>
        <span className="text-[var(--label-3)]"> • {trainee.split}</span>
      </p>

      {quota && (
        <div className="trainee-card__quota">
          <div className="trainee-card__quota-line">
            <span>سهمیه جلسات</span>
            <span>
              <b>
                {fa(quota.done)} از {fa(quota.total)}
              </b>
              {quota.expiring && (
                <span className="text-[var(--amber)]"> • {fa(quota.remaining)} مانده</span>
              )}
            </span>
          </div>
          <div className="coach-meter" aria-hidden="true">
            <span style={{ width: `${quota.pct}%` }} />
          </div>
        </div>
      )}

      {isAtRisk && (
        <div className={`trainee-card__risk${isCritical ? ' is-danger' : ''}`}>
          <Icon name="warning" size={13} />
          <span>
            {isCritical
              ? 'ریسک ریزش بحرانی'
              : `${fa(absenceDays)} روز از آخرین تمرین`}
          </span>
        </div>
      )}

      {trainee.hasPendingCheckin && (
        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            onOpenTraineeDossier?.(trainee.id, 'weekly_checkins')
          }}
          className="trainee-card__pending"
        >
          <span className="inline-flex items-center gap-1.5">
            <Icon name="clipboard" size={14} />
            <span>بررسی ارزیابی هفتگی ({fa(trainee.pendingCheckinCount || 1)})</span>
          </span>
          <Icon name="chevronLeft" size={14} />
        </button>
      )}

      <div className="trainee-card__actions">
        <Button
          variant="tinted"
          icon="pencil"
          onClick={e => {
            e.stopPropagation()
            onOpenTraineeDossier?.(trainee.id, 'workout_builder')
          }}
        >
          طراحی برنامه
        </Button>

        <Button
          variant="tinted"
          icon="check"
          onClick={e => {
            e.stopPropagation()
            onPunchTraineeSession?.(trainee.id, e)
          }}
          title="کسر ۱ جلسه از پکیج تمرینی شاگرد"
        >
          {quota ? `پانچ جلسه (${fa(quota.remaining)})` : 'پانچ جلسه'}
        </Button>

        <Button
          variant="tinted"
          icon={isAtRisk ? 'phoneScreen' : 'chat'}
          onClick={e => {
            e.stopPropagation()
            onOpenFollowUp?.(trainee, followUpContext)
          }}
          title={isAtRisk ? 'پیگیری شاگرد در واتساپ' : 'ارسال پیام در واتساپ'}
        >
          {isAtRisk ? 'پیگیری' : 'پیام'}
        </Button>
      </div>
    </article>
  )
}
