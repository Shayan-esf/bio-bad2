import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import { isAtRisk, hasPendingCheckin } from '@domains/coaching/lib/trainer/coach-overview.js'

function statusOf(trainee) {
  if (isAtRisk(trainee)) {
    const days = trainee.daysSinceLastSession || 0
    return {
      text: `${toPersianDigits(days)} روز بدون تمرین`,
      tone: 'text-rose-600 dark:text-rose-400',
    }
  }
  if (hasPendingCheckin(trainee)) {
    return { text: 'ارزیابی معلق', tone: 'text-amber-600 dark:text-amber-400' }
  }
  const days = trainee.daysSinceLastSession || 0
  return {
    text: days > 0 ? `آخرین تمرین ${toPersianDigits(days)} روز پیش` : 'تمرین امروز ثبت شده',
    tone: 'text-[var(--label-3)]',
  }
}

export default function CoachTraineeHighlightsCard({
  trainees = [],
  total = 0,
  onOpenTrainee,
  onOpenStudents,
  onAddTrainee,
}) {
  const visible = trainees.slice(0, 4)

  return (
    <section className="coach-card">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="coach-section-title">شاگردان شاخص</h2>
          <p className="coach-section-sub">
            {total > 0 ? `${toPersianDigits(total)} شاگرد فعال` : 'هنوز شاگردی ثبت نشده'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenStudents}
          className="shrink-0 cursor-pointer text-[11px] font-bold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
        >
          همه شاگردان
        </button>
      </div>

      {visible.length === 0 ? (
        <button
          type="button"
          onClick={onAddTrainee}
          className="mt-3 flex w-full cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)] px-3 py-3 text-[11px] font-bold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
        >
          <Icon name="plus" size={14} />
          <span>ثبت اولین شاگرد</span>
        </button>
      ) : (
        <ul className="mt-3 m-0 list-none space-y-1 p-0">
          {visible.map(trainee => {
            const status = statusOf(trainee)
            return (
              <li key={trainee.id}>
                {(() => {
                  const photo = trainee.photoUrl || trainee.avatarUrl || trainee.photo || (typeof trainee.avatar === 'string' && (trainee.avatar.startsWith('data:') || trainee.avatar.includes('/') || trainee.avatar.startsWith('http')) ? trainee.avatar : null)
                  const avatarId = trainee.avatarId || (!photo && typeof trainee.avatar === 'string' && !trainee.avatar.includes('/') ? trainee.avatar : null)
                  return (
                    <button
                      type="button"
                      onClick={() => onOpenTrainee(trainee.id)}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-1.5 py-2 text-start transition-colors hover:bg-[var(--surface-2)]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-2)] text-[10px] font-black text-[var(--label-2)] ring-1 ring-[var(--sep)] overflow-hidden">
                        {photo ? (
                          <img src={photo} alt={trainee.name} className="w-full h-full object-cover" />
                        ) : avatarId ? (
                          <CharacterAvatar id={avatarId} size={32} ring={false} />
                        ) : (
                          trainee.initials || trainee.name?.slice(0, 2)
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11.5px] font-extrabold text-[var(--label)]">
                          {trainee.name}
                        </span>
                        <span className={`block truncate text-[10px] font-bold ${status.tone}`}>
                          {status.text}
                        </span>
                      </span>
                      <Icon name="chevronLeft" size={13} className="shrink-0 text-[var(--label-3)]" />
                    </button>
                  )
                })()}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
