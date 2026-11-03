import Icon from '@shared/ui/Icon.jsx'

export default function SupplementPickerHeader({ close }) {
  return (
    <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
          <Icon name="sparkles" size={17} />
        </div>
        <div>
          <div className="text-sm sm:text-base font-black text-[var(--label)]">
            مکمل را انتخاب کنید...
          </div>
          <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
            جست و جو و افزودن مکمل‌های ورزشی، ویتامین‌ها و مکمل‌های سلامتی
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={close}
        className="w-8 h-8 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer transition-colors"
      >
        <Icon name="xmark" size={14} />
      </button>
    </div>
  )
}