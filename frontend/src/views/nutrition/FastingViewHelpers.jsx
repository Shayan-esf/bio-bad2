import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'

export function FastingInfoDialog({ isOpen, onClose, isFa }) {
  return (
    <PageInfoDialog
      isOpen={isOpen}
      onClose={onClose}
      isFa={isFa}
      icon="timer"
      tone="blue"
      category={t("Meal timing & getting started")}
      title={t("Intermittent Fasting Guide")}
      bannerText={isFa
        ? 'فستینگ متناوب یک رژیم حذف غذا نیست؛ فقط بین ساعت‌های ناشتایی و تغذیه نظم می‌گذارد تا بدن آرام‌آرام به چربی‌سوزی عادت کند.'
        : 'Intermittent fasting is a schedule for when you eat—not a starvation diet—helping your body transition smoothly into fat burning.'}
      visual={
        <div className="rounded-2xl bg-[var(--surface-2)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)]">
            <span>{t("24-hour fasting stages")}</span>
            <span className="tabular-nums text-[var(--label-3)]">{t("14:10 · 16:8 · 18:6")}</span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10 gap-0.5">
            <div className="w-[50%] rounded-s-full bg-sky-400/80 dark:bg-sky-400/70" />
            <div className="w-[25%] bg-blue-600 dark:bg-blue-500" />
            <div className="w-[25%] rounded-e-full bg-indigo-500 dark:bg-indigo-400" />
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            <div>
              <div className="font-extrabold text-[var(--label)] tabular-nums">{t("0–12h")}</div>
              <div className="text-[var(--label-3)] font-medium">{t("Glucose use")}</div>
            </div>
            <div>
              <div className="font-extrabold text-blue-700 dark:text-blue-300 tabular-nums">{t("12–16h")}</div>
              <div className="text-[var(--label-3)] font-medium">{t("Fat burning")}</div>
            </div>
            <div>
              <div className="font-extrabold text-indigo-700 dark:text-indigo-300 tabular-nums">{t("16–24h")}</div>
              <div className="text-[var(--label-3)] font-medium">{t("Cell renewal")}</div>
            </div>
          </div>
        </div>
      }
      pillars={isFa ? [
        {
          tone: 'blue',
          icon: 'flame',
          tag: '۱۲ تا ۱۶ ساعت',
          title: 'شروع چربی‌سوزی',
          desc: 'پس از حدود ۱۲ ساعت ناشتایی، انسولین پایین می‌آید و بدن سراغ ذخایر چربی می‌رود. الگوی ۱۴:۱۰ یا ۱۶:۸ بهترین نقطه برای شروع است.',
        },
        {
          tone: 'purple',
          icon: 'sparkles',
          tag: '۱۶ تا ۲۴ ساعت',
          title: 'بازسازی و استراحت گوارش',
          desc: 'در بازه‌های طولانی‌تر، ترمیم سلولی (اتوفاژی) فعال‌تر می‌شود. نیازی نیست هر روز فست سنگین بگیرید؛ تداوم مهم‌تر از سخت‌گیری است.',
        },
        {
          tone: 'emerald',
          icon: 'drop',
          tag: 'نکته ایمنی',
          title: 'آب، الکترولیت و پروتئین کافی',
          desc: 'در زمان ناشتایی آب، چای و قهوه ساده بدون کالری آزاد است. در پنجره غذا پروتئین کافی بخورید و در صورت سرگیجه یا ضعف شدید فست را بشکنید.',
        },
      ] : [
        {
          tone: 'blue',
          icon: 'flame',
          tag: '12–16h',
          title: 'Fat Burning Begins',
          desc: 'Around 12 hours without calories, insulin drops and your body taps into stored fat. 14:10 or 16:8 is the easiest place to start.',
        },
        {
          tone: 'purple',
          icon: 'sparkles',
          tag: '16–24h',
          title: 'Cellular Renewal',
          desc: 'Longer windows support cellular cleanup (autophagy) and digestive rest. Consistency beats extreme daily fasts.',
        },
        {
          tone: 'emerald',
          icon: 'drop',
          tag: 'Safety',
          title: 'Hydration & Protein',
          desc: 'Water, plain tea, and black coffee are fine while fasting. Hit your protein target in your eating window, and break the fast if you feel dizzy.',
        },
      ]}
    />
  )
}

export function ClockGrid({ cells }) {
  return (
    <div className="mt-2.5 grid gap-2" style={{ gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))` }}>
      {cells.map(cell => (
        <div
          key={cell.label}
          className="rounded-xl border border-black/5 dark:border-white/5 bg-blue-500/10 px-2 py-2 text-center min-w-0"
        >
          <div className="flex items-center justify-center gap-1 text-[9.5px] font-bold text-[var(--label-3)]">
            <Icon name={cell.icon} style={{ fontSize: 10 }} className="shrink-0" />
            <span className="truncate">{cell.label}</span>
          </div>
          <div className="text-[12px] font-black text-[var(--label)] tabular-nums mt-0.5 whitespace-nowrap">
            {cell.value}
          </div>
        </div>
      ))}
    </div>
  )
}

export function SmallIconButton({ onClick, icon, label, danger = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`w-11 h-11 flex items-center justify-center rounded-xl border border-black/5 dark:border-white/5 bg-blue-500/10 transition-colors cursor-pointer shrink-0 ${
        danger ? 'text-[var(--label-3)] hover:text-rose-500 hover:bg-rose-500/10' : 'text-[var(--label-3)] hover:text-blue-600 hover:bg-blue-500/10'
      }`}
    >
      <Icon name={icon} style={{ fontSize: 13 }} />
    </button>
  )
}
