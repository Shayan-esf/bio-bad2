import { fmtTomanFa } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { SOLAR_PACKAGES } from '@domains/addons/lib/addons/addons-solar.js'

const AMBER = '#F59E0B'
const n = value => toPersianDigits(value)

// The catalogue block. It is part of the coach relationship now: the coach's prices and pick
// only mean something inside an approved package, so /solar renders this only when one exists.
export default function SolarPackageSection({
  isFa = true,
  pkg,
  stats,
  coachName = '',
  coachPrices = {},
  coachPick = '',
  priceFor,
  onSelect,
}) {
  return (
    <section className="mb-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4">
      <div className="flex items-start gap-2">
        <span
          className="grid h-8 w-8 place-items-center rounded-xl"
          style={{ background: 'rgba(245,158,11,0.15)', color: '#B45309' }}
        >
          <Icon name="gift" size={16} />
        </span>
        <div className="min-w-0">
          <div className="text-[13px] font-black text-[var(--label)]">
            {isFa ? 'انتخاب پکیج جلسات' : 'Session package'}
          </div>
          {coachName && Object.keys(coachPrices).length > 0 && (
            <div className="mt-0.5 text-[10.5px] font-bold text-[var(--label-3)]">
              {isFa ? `قیمت‌های مربی ${coachName}` : `Prices set by coach ${coachName}`}
            </div>
          )}
        </div>
      </div>

      <div
        className="mt-3 flex items-center justify-between gap-2 rounded-xl border px-3 py-2"
        style={{ borderColor: AMBER, background: 'color-mix(in srgb, ' + AMBER + ' 9%, var(--surface))' }}
      >
        <span className="text-[11px] font-bold text-[var(--label-2)]">
          {isFa ? 'پکیج سولار شما' : 'Your solar package'}
        </span>
        <span className="whitespace-nowrap text-[12px] font-black" style={{ color: '#B45309' }}>
          {pkg.label} · {n(stats.remaining)} {isFa ? 'جلسه باقی' : 'left'}
        </span>
      </div>

      <div className="mt-3 flex flex-col gap-2">
        {SOLAR_PACKAGES.map(option => {
          const selected = option.id === pkg.id
          const coachPrice = Number(coachPrices[option.id]) || 0
          const sponsored = coachPrice > 0
          const coachDiscount =
            sponsored && coachPrice < option.priceToman
              ? Math.round((1 - coachPrice / option.priceToman) * 100)
              : 0
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelect(option.id)}
              aria-pressed={selected}
              className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-start transition-colors"
              style={
                selected
                  ? {
                      borderColor: AMBER,
                      background: 'color-mix(in srgb, ' + AMBER + ' 9%, var(--surface))',
                    }
                  : { borderColor: 'var(--sep)', background: 'var(--surface-2)' }
              }
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[12.5px] font-black text-[var(--label)]">{option.label}</span>
                  {coachPick === option.id && (
                    <span
                      className="rounded-full px-1.5 py-0.5 text-[9px] font-black"
                      style={{ background: 'rgba(245,158,11,0.18)', color: '#B45309' }}
                    >
                      {isFa ? 'پیشنهاد مربی' : 'Coach pick'}
                    </span>
                  )}
                  {option.savingPercent && !sponsored ? (
                    <span
                      className="rounded-full px-1.5 py-0.5 text-[9px] font-black"
                      style={{ background: 'rgba(245,158,11,0.18)', color: '#B45309' }}
                    >
                      {n(option.savingPercent)}٪ تخفیف
                    </span>
                  ) : null}
                  {coachDiscount > 0 && (
                    <span
                      className="rounded-full px-1.5 py-0.5 text-[9px] font-black"
                      style={{ background: 'rgba(245,158,11,0.18)', color: '#B45309' }}
                    >
                      {isFa ? `تخفیف مربی ${n(coachDiscount)}٪` : `Coach discount ${coachDiscount}%`}
                    </span>
                  )}
                  {selected && <Icon name="checkCircle" size={14} style={{ color: AMBER }} />}
                </div>
                <div className="mt-0.5 text-[10.5px] font-medium text-[var(--label-3)]">{option.note}</div>
              </div>
              <div className="shrink-0 text-end">
                <div className="text-[12px] font-black text-[var(--label)]">
                  {fmtTomanFa(priceFor(option))}
                </div>
                <div className="text-[9.5px] font-bold text-[var(--label-3)]">
                  {isFa ? 'تومان · ' : ''}
                  {option.period === 'ماهانه' ? (isFa ? 'ماهانه' : 'monthly') : option.period}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
