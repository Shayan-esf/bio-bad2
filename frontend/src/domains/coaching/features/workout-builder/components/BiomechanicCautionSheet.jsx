import Icon from '@shared/ui/Icon.jsx'

export default function BiomechanicCautionSheet({ caution, traineeNotes, onAddCue, close }) {
  const isCritical = caution?.severity === 'critical'

  return (
    <div className="text-start">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--sep)] pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <Icon
            name="alertTriangle"
            size={18}
            className={isCritical ? 'shrink-0 text-rose-500' : 'shrink-0 text-[var(--amber)]'}
          />
          <h2 className="m-0 truncate text-sm font-extrabold text-[var(--label)]">
            ملاحظه بیومکانیک: {caution?.exName}
          </h2>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="بستن"
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--surface-2)] text-[var(--label-2)]"
        >
          <Icon name="xmark" size={13} />
        </button>
      </div>

      <div
        className={`mt-3 space-y-2 rounded-xl border p-3 text-xs leading-relaxed ${
          isCritical
            ? 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300'
            : 'border-[color-mix(in_oklab,var(--amber)_28%,transparent)] bg-[color-mix(in_oklab,var(--amber)_10%,transparent)] text-[var(--label)]'
        }`}
      >
        <div className="flex items-center gap-1.5 font-bold">
          <span>دسته‌بندی محدودیت:</span>
          <span>{caution?.label}</span>
        </div>
        <p className="m-0">{caution?.cue}</p>
      </div>

      <div className="mt-3 space-y-1 text-xs text-[var(--label-3)]">
        <div>
          <strong className="text-[var(--label-2)]">سوابق ثبت‌شده در پرونده:</strong>{' '}
          {traineeNotes?.injuries || 'ندارد'}
        </div>
        <div>
          <strong className="text-[var(--label-2)]">پرهیزهای اعلامی مربی:</strong>{' '}
          {traineeNotes?.prohibitedExercises || 'ندارد'}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          onAddCue()
          close()
        }}
        className="dossier-cta mt-4 w-full"
      >
        <Icon name="check" size={14} />
        <span>تأیید مربی و افزودن نکته احتیاطی به حرکت</span>
      </button>
    </div>
  )
}
