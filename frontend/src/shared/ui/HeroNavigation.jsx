import Icon from './Icon.jsx'

export function HeroGlassButton({ label, active = false, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active || undefined}
      className={`grid h-10 w-10 cursor-pointer place-items-center rounded-full border backdrop-blur-md transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
        active
          ? 'border-white/50 bg-white text-slate-950 shadow-sm'
          : 'border-white/20 bg-slate-950/45 text-white hover:bg-slate-950/65'
      }`}
    >
      {children}
    </button>
  )
}

export default function HeroNavigation({ onBack, backLabel = 'بازگشت', children }) {
  return (
    <div className="relative z-20 flex w-full flex-row-reverse items-center justify-between" dir="rtl">
      <HeroGlassButton label={backLabel} onClick={onBack}>
        <Icon name="chevronLeft" size={18} />
      </HeroGlassButton>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )
}
