import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { bwSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import WeightCardHeader from './WeightCardHeader.jsx'

export default function WeightEmptyState({ isFa, targetW, unit, nav }) {
  return (
    <section className="card card-energy relative overflow-hidden rounded-3xl border border-amber-500/20 bg-[var(--surface)] !p-3.5 shadow-xs sm:!p-4 dark:border-amber-400/15">
      <WeightCardHeader nav={nav} isFa={isFa} />
      <p className="m-0 mt-2 text-xs text-[var(--label-2)]">
        {targetW
          ? (isFa ? `وزن هدف ${toPersianDigits(fmtNum(targetW))} ${unit}` : `${t('Goal')} ${fmtNum(targetW)} ${unit}`)
          : (isFa ? 'اولین وزن را ثبت کنید تا روندتان را ببینید.' : 'Log your first weight to see your trend.')}
      </p>
      <button
        type="button"
        onClick={() => bwSheet()}
        className="mt-3 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--surface-2)] px-3 text-xs font-extrabold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)] focus-visible:outline-2 focus-visible:outline-[var(--label-2)]"
      >
        <Icon name="plus" style={{ fontSize: 13 }} />
        {isFa ? 'افزودن وزن' : t('Log body weight')}
      </button>
    </section>
  )
}
