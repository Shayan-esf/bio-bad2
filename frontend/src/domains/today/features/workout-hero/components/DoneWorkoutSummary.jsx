import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'

function parseDurationParts(raw, isFa) {
  if (!raw) return [{ val: '–', unit: '' }]
  const str = String(raw).trim()
  if (!isFa) {
    const m = str.match(/^(\d+)\s*h(?:\s*(\d+)\s*m)?$/i)
    if (m) {
      return m[2] && Number(m[2]) > 0
        ? [{ val: m[1], unit: 'h' }, { val: m[2], unit: 'm' }]
        : [{ val: m[1], unit: 'h' }]
    }
    const minOnly = str.match(/^(\d+)\s*(m|min)$/i)
    if (minOnly) return [{ val: minOnly[1], unit: minOnly[2] }]
    return [{ val: str, unit: '' }]
  }

  const normalized = toPersianDigits(str)
  const hrMin = normalized.match(/^([۰-۹]+)\s*ساعت(?:\s*و\s*([۰-۹]+)\s*دقیقه)?$/)
  if (hrMin) {
    const mins = hrMin[2]
    if (mins && mins !== '۰') {
      return [
        { val: hrMin[1], unit: 'س' },
        { val: mins, unit: 'د' },
      ]
    }
    return [{ val: hrMin[1], unit: 'ساعت' }]
  }

  const minMatch = normalized.match(/^([۰-۹]+)\s*(دقیقه|د)$/)
  if (minMatch) return [{ val: minMatch[1], unit: minMatch[2] }]

  return [{ val: normalized, unit: '' }]
}

export default function DoneWorkoutSummary({ isFa, doneKcal = 0, doneSetsCount, doneDuration }) {
  const hasKcal = Number.isFinite(doneKcal) && doneKcal > 0
  const kcalValue = hasKcal
    ? (isFa ? toPersianDigits(fmtNum(Math.round(doneKcal))) : fmtNum(Math.round(doneKcal)))
    : '–'
  const setsValue = isFa ? toPersianDigits(doneSetsCount) : String(doneSetsCount)
  const durParts = parseDurationParts(doneDuration, isFa)

  return (
    <div className="workout-hero-done-summary relative z-10 mb-5 grid grid-cols-3 rounded-2xl">
      <div className="workout-hero-done-cell is-primary">
        <span className="workout-hero-done-value">
          <strong className="workout-hero-done-num">{kcalValue}</strong>
          {hasKcal && <span className="workout-hero-done-unit">{isFa ? 'کالری' : 'kcal'}</span>}
        </span>
        <span className="workout-hero-done-label">{isFa ? 'کالری تخمینی' : 'Est. calories'}</span>
      </div>

      <div className="workout-hero-done-cell workout-hero-done-cell-mid">
        <span className="workout-hero-done-value">
          <strong className="workout-hero-done-num">{setsValue}</strong>
          <span className="workout-hero-done-unit">{isFa ? 'ست' : 'sets'}</span>
        </span>
        <span className="workout-hero-done-label">{isFa ? 'ست‌ها' : t("Sets")}</span>
      </div>

      <div className="workout-hero-done-cell">
        <span className="workout-hero-done-value">
          {durParts.map((part, idx) => (
            <span key={idx} className="workout-hero-dur-seg">
              <strong className="workout-hero-done-num">{part.val}</strong>
              {part.unit && <span className="workout-hero-done-unit">{part.unit}</span>}
            </span>
          ))}
        </span>
        <span className="workout-hero-done-label">{t("Duration")}</span>
      </div>
    </div>
  )
}
