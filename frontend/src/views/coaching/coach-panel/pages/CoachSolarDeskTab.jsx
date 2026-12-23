import Icon from '@shared/ui/Icon.jsx'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import { SOLAR_PACKAGES } from '@domains/solar/index.js'

const n = value => toPersianDigits(value)
const AMBER = '#F59E0B'
const packageLabel = id => SOLAR_PACKAGES.find(p => p.id === id)?.label || ''

const DESK_FILTERS = [
  { id: 'all', label: 'همه شاگردان' },
  { id: 'low', label: 'سهمیه رو به پایان' },
  { id: 'program', label: 'دارای برنامه مربی' },
]

export default function CoachSolarDeskTab({
  rows,
  filteredRows,
  aggregates,
  searchQuery,
  setSearchQuery,
  deskFilter,
  setDeskFilter,
  loading,
  onRefresh,
  onBookTrainee,
  onOpenProgram,
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <input
            type="search"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="جستجوی نام شاگرد در پرونده سولار..."
            className="min-h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--label)] placeholder:text-[var(--label-3)] focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
          {DESK_FILTERS.map(f => {
            const active = deskFilter === f.id
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setDeskFilter(f.id)}
                className={`min-h-9 shrink-0 cursor-pointer rounded-xl px-3 text-[11px] font-black transition-colors ${
                  active
                    ? 'bg-amber-500 text-stone-950'
                    : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                }`}
              >
                {f.label}
                {f.id === 'low' && aggregates.lowQuota > 0 ? ` (${n(aggregates.lowQuota)})` : ''}
              </button>
            )
          })}

          <button
            type="button"
            onClick={onRefresh}
            className="flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-[11px] font-bold text-[var(--label-2)] hover:bg-[var(--surface-3)]"
            aria-label="بروزرسانی"
          >
            <Icon name="repeat" size={13} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card p-6 text-center text-xs font-bold text-[var(--label-3)]">
          در حال بارگذاری پرونده شاگردان...
        </div>
      ) : filteredRows.length === 0 ? (
        <div className="card p-6 text-center">
          <Icon name="users" size={22} className="mx-auto text-[var(--label-3)]" />
          <p className="m-0 mt-2 text-xs font-medium leading-relaxed text-[var(--label-3)]">
            {rows.length === 0
              ? 'هنوز شاگردی ندارید. پس از پذیرش شاگردان، پرونده سولار آن‌ها اینجا نمایش داده می‌شود.'
              : 'شاگردی با این فیلتر یافت نشد.'}
          </p>
        </div>
      ) : (
        filteredRows.map(row => {
          const stats = row._stats
          const skin = row._skin
          const pkg = row._pkg
          const assigned = row.program?.packageId ? packageLabel(row.program.packageId) : ''
          const photo = row.photoUrl || row.avatarUrl || row.photo || (typeof row.avatar === 'string' && (row.avatar.startsWith('data:') || row.avatar.includes('/') || row.avatar.startsWith('http')) ? row.avatar : null)
          const avatarId = row.avatarId || (!photo && typeof row.avatar === 'string' && !row.avatar.includes('/') ? row.avatar : null)

          return (
            <div key={row.id} className="card p-3.5">
              <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl text-[12px] font-black"
                    style={{ background: 'rgba(245,158,11,0.16)', color: '#B45309' }}
                  >
                    {photo ? (
                      <img src={photo} alt={row.name} className="h-full w-full object-cover" />
                    ) : avatarId ? (
                      <CharacterAvatar id={avatarId} size={40} ring={false} />
                    ) : (
                      row.initials || (row.name || 'ش').slice(0, 2)
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-black text-[var(--label)]">{row.name}</div>
                    <div className="truncate text-[10.5px] font-bold text-[var(--label-3)]">
                      {pkg.label}
                      {assigned ? ` · برنامه مربی: ${assigned}` : ''}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => onBookTrainee(row.id)}
                    className="flex min-h-9 cursor-pointer items-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/15 px-2.5 text-[11px] font-black text-amber-800 transition-colors hover:bg-amber-500/25 dark:text-amber-300"
                    title="ثبت وقت برای شاگرد"
                  >
                    <Icon name="calendar" size={13} />
                    <span>دادن وقت</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenProgram({ id: row.id, name: row.name })}
                    className="flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-3 text-[11px] font-black text-stone-950 shadow-xs transition-colors hover:bg-amber-400"
                  >
                    <Icon name="pencil" size={13} />
                    برنامه و قیمت‌ها
                  </button>
                </div>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${stats.usedPercent}%`, background: `linear-gradient(90deg, ${AMBER}, #FBBF24)` }}
                />
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="whitespace-nowrap rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-black text-amber-800 dark:text-amber-300">
                  {n(stats.usedInPackage)} از {n(pkg.sessions)} جلسه
                </span>
                <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black ${
                  stats.remaining <= 2
                    ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                }`}>
                  {n(stats.remaining)} جلسه باقی
                </span>
                <span className="whitespace-nowrap rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-black text-[var(--label-2)]">
                  این هفته {n(stats.weekVisits)}/{n(stats.perWeek)}
                </span>
                {skin.hasData && skin.sessions > 1 && (
                  <span className="whitespace-nowrap rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-black text-emerald-700 dark:text-emerald-300">
                    پوست {skin.delta > 0 ? `+${n(skin.delta)}` : n(skin.delta)} درجه
                  </span>
                )}
                <span className="whitespace-nowrap text-[10px] font-bold text-[var(--label-3)]">
                  {stats.lastVisit ? `آخرین جلسه ${fmtDate(stats.lastVisit.d, true)}` : 'بدون جلسه ثبت‌شده'}
                </span>
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}
