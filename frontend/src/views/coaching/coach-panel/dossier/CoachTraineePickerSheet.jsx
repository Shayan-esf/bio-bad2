import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'
import { CharacterAvatar } from '@domains/companion/index.js'

export default function CoachTraineePickerSheet({ trainees = [], selectedId, onSelect, close }) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const needle = query.trim()
    if (!needle) return trainees
    return trainees.filter(t => t.name?.includes(needle) || t.phone?.includes(needle))
  }, [query, trainees])

  return (
    <SheetShell
      title="تغییر شاگرد"
      subtitle="جستجوی نام یا شماره شاگرد"
      icon="personCircle"
      onClose={close}
    >
      <label className="dossier-picker-search">
        <Icon name="magnifier" size={14} className="shrink-0 text-[var(--label-3)]" />
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="جستجوی نام یا شماره شاگرد"
          className="w-full min-w-0 border-0 bg-transparent text-[16px] font-bold text-[var(--label)] outline-none placeholder:text-[var(--label-3)] sm:text-[13px]"
        />
      </label>

      <div className="mt-2 flex flex-col gap-1">
        {filtered.map(trainee => {
          const isActive = trainee.id === selectedId
          const photo = trainee.photoUrl || trainee.avatarUrl || trainee.photo || (typeof trainee.avatar === 'string' && (trainee.avatar.startsWith('data:') || trainee.avatar.includes('/') || trainee.avatar.startsWith('http')) ? trainee.avatar : null)
          const avatarId = trainee.avatarId || (!photo && typeof trainee.avatar === 'string' && !trainee.avatar.includes('/') ? trainee.avatar : null)
          return (
            <button
              key={trainee.id}
              type="button"
              onClick={() => {
                onSelect(trainee.id)
                close()
              }}
              className={`dossier-sheet-row${isActive ? ' is-active' : ''}`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[11px] font-black text-[var(--label-2)] overflow-hidden">
                {photo ? (
                  <img src={photo} alt={trainee.name} className="w-full h-full object-cover" />
                ) : avatarId ? (
                  <CharacterAvatar id={avatarId} size={32} ring={false} />
                ) : (
                  trainee.initials || 'ش'
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{trainee.name}</span>
                <span className="mt-0.5 block text-[10.5px] font-semibold text-[var(--label-3)]">
                  {trainee.membershipTier === 'private' ? 'خصوصی' : 'نیمه‌خصوصی'}
                </span>
              </span>
              {isActive && <Icon name="check" size={14} className="dossier-sheet-check" />}
            </button>
          )
        })}

        {filtered.length === 0 && (
          <p className="m-0 py-3 text-center text-[11px] font-bold text-[var(--label-3)]">
            شاگردی با این نام پیدا نشد.
          </p>
        )}
      </div>
    </SheetShell>
  )
}
