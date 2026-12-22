import Icon from '@shared/ui/Icon.jsx'

export function Glp1DisclaimerSheet({ onClose, onConfirm }) {
  return (
    <div
      className="absolute inset-0 z-20 flex items-end bg-black/55 backdrop-blur-[1px]"
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label="توجه پزشکی"
        className="w-full rounded-t-3xl bg-(--surface-1) text-(--label) shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-(--sep) px-5 py-4">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <Icon name="alertTriangle" size={19} />
            <h3 className="m-0 text-sm font-black text-(--label)">توجه</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex size-9 items-center justify-center rounded-xl text-blue-700 hover:bg-blue-500/10 dark:text-blue-300"
          >
            <Icon name="chevronDown" size={18} />
          </button>
        </header>
        <div className="px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))]">
          <p className="m-0 text-sm leading-7 text-(--label)">
            قبل از شروع به این نکته توجه کن:
            <br />
            بیوپاد فقط قراره بهت کمک کنه مصرف داروت رو ثبت کنی و روند درمانت رو ببینی، اما جایگزین نظر پزشک نیست. برای مصرف دارو یا تغییر دوز، حتماً با پزشکت مشورت کن.
          </p>
          <button
            type="button"
            onClick={onConfirm}
            className="mt-5 min-h-12 w-full rounded-2xl bg-blue-700 px-4 text-sm font-black text-white hover:bg-blue-800"
          >
            متوجه شدم
          </button>
        </div>
      </div>
    </div>
  )
}

export function Glp1DoseHelpSheet({ onClose }) {
  return (
    <div
      className="absolute inset-0 z-20 flex items-end bg-black/55 backdrop-blur-[1px]"
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="راهنمای دوز دارو"
        className="w-full rounded-t-3xl bg-(--surface-1) text-(--label) shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-(--sep) px-5 py-4">
          <h3 className="m-0 text-sm font-black text-(--label)">نمی‌دونم دوز داروم چقدره</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex size-9 items-center justify-center rounded-xl text-blue-700 hover:bg-blue-500/10 dark:text-blue-300"
          >
            <Icon name="chevronDown" size={18} />
          </button>
        </header>
        <div className="px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))]">
          <p className="m-0 text-sm leading-7 text-(--label)">
            دوز داروت روی قلم یا جعبه‌ش نوشته شده. اگه مطمئن نیستی، از پزشک یا داروسازت بپرس.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 min-h-12 w-full rounded-2xl bg-blue-700 px-4 text-sm font-black text-white hover:bg-blue-800"
          >
            متوجه شدم
          </button>
        </div>
      </div>
    </div>
  )
}

export function Glp1DoneStep({ titleId, userName }) {
  return (
    <div className="flex flex-col items-center py-6 text-center">
      <div className="mb-6 w-full max-w-[270px] rounded-3xl border border-(--sep) bg-(--surface-2) p-4 shadow-xs">
        <div className="border-b border-(--sep) pb-2 text-right text-xs font-bold text-(--label-2)">
          نمودار وزن
        </div>
        <svg viewBox="0 0 220 72" className="my-3 h-16 w-full" aria-hidden="true">
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="text-blue-500/50"
            points="26,18 68,26 112,42 154,46 196,60"
          />
          {[
            [26, 18], [68, 26], [112, 42], [154, 46], [196, 60],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4.5" className="fill-blue-600/70 dark:fill-blue-400" />
          ))}
        </svg>
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-blue-500/10 p-2 text-[11px] font-black text-blue-700 dark:text-blue-300">
          <span>تزریق بعدی</span>
          <span className="border-r border-blue-500/20">هفته درمان</span>
        </div>
      </div>

      <h2 id={titleId} className="m-0 text-lg font-black text-(--label)">
        {userName ? `${userName} عزیز، ` : ''}همراه درمانت آماده‌ست!
      </h2>
      <p className="m-0 mt-2.5 max-w-xs text-xs leading-6 text-(--label-2)">
        از این به بعد می‌تونی مصرف داروت رو تو بیوپاد ثبت کنی و تغییرات وزنت رو کنار دوزهای ثبت‌شده ببینی
      </p>
    </div>
  )
}
