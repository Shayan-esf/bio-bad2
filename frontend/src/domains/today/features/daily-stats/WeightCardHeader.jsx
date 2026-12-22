import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { CardHeader } from '@shared/ui'

export default function WeightCardHeader({ isFa, latest, unit }) {
  const title = t("Body weight")

  return (
    <CardHeader
      title={title}
      size="sm"
      icon="scale"
      tone="peach"
      showOpen={false}
      className="!mb-0"
      style={{ '--card-header-glyph-size': '30px' }}
      actions={latest && (
        <span dir="ltr" className="shrink-0 text-2xl font-black leading-none tabular-nums text-[var(--label)] sm:text-3xl">
          {isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)}{' '}
          <span className="text-xs font-semibold text-[var(--label-2)]">{unit}</span>
        </span>
      )}
    />
  )
}
