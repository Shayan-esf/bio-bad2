import Icon from '@shared/ui/Icon.jsx'

// Per-page audience gate for the promo slider. The diet page is the only placement that uses it:
// the athlete is always in exactly one of these three states, so every ticked state may see the
// block and every unticked one hides it.
export const AUDIENCE_OPTIONS = [
  {
    id: 'noPlan',
    label: 'کاربران بدون رژیم',
    desc: 'هنوز هیچ برنامه رژیمی نساخته‌اند',
    icon: 'plus',
  },
  {
    id: 'hasPlan',
    label: 'کاربران دارای رژیم شخصی',
    desc: 'رژیم ساخته‌شده توسط خودشان فعال است',
    icon: 'clipboard',
  },
  {
    id: 'coachPrescribed',
    label: 'کاربران دارای رژیم از مربی',
    desc: 'رژیم تجویزشده مربی رسمی فعال است',
    icon: 'shield',
  },
]

export default function BannerAudienceCard({ audience, onChange }) {
  const valueOf = id => !audience || audience[id] !== false
  const noneSelected = AUDIENCE_OPTIONS.every(option => !valueOf(option.id))

  return (
    <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col gap-3">
      <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--sep)] pb-2">
        <span className="text-xs font-black text-[var(--label)] flex items-center gap-1.5">
          <Icon name="users" size={14} className="text-emerald-500" />
          شرایط نمایش بنر (مخاطب هدف)
        </span>
        <span className="text-[10px] text-[var(--label-3)] font-medium">
          وضعیت رژیم کاربر تعیین می‌کند بنر دیده شود یا نه
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {AUDIENCE_OPTIONS.map(option => {
          const checked = valueOf(option.id)
          return (
            <label
              key={option.id}
              className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                checked
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-[var(--sep)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)]'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={event => onChange(option.id, event.target.checked)}
                className="mt-0.5 w-4 h-4 shrink-0 rounded accent-emerald-600 cursor-pointer"
              />
              <span className="flex flex-col gap-0.5 text-start">
                <span className="text-[11.5px] font-black text-[var(--label)] flex items-center gap-1">
                  <Icon name={option.icon} size={12} />
                  {option.label}
                </span>
                <span className="text-[10px] text-[var(--label-3)] font-medium leading-relaxed">
                  {option.desc}
                </span>
              </span>
            </label>
          )
        })}
      </div>

      {noneSelected ? (
        <div className="text-[10.5px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3 py-2">
          هیچ حالتی تیک نخورده است؛ بنر در صفحه رژیم برای هیچ کاربری نمایش داده نمی‌شود.
        </div>
      ) : (
        <div className="text-[10px] text-[var(--label-3)] font-medium">
          کاربر همیشه در یکی از این سه وضعیت است؛ برای دیده شدن بنر فقط کافی است حالت مربوطه تیک داشته باشد.
        </div>
      )}
    </div>
  )
}
