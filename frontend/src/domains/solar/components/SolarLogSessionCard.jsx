import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  SOLAR_AREA_OPTIONS,
  SOLAR_MINUTE_OPTIONS,
  SOLAR_SKIN_TONES,
  SOLAR_SPF_OPTIONS,
  SOLAR_SPF_THRESHOLD,
  SOLAR_UV_OPTIONS,
} from '../lib/solar-model.js'

const AMBER = '#F59E0B'
const n = value => toPersianDigits(value)

function Seg({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="flex min-h-9 cursor-pointer items-center justify-center rounded-xl border text-[11.5px] font-black transition-colors"
      style={
        active
          ? { background: AMBER, borderColor: AMBER, color: '#fff' }
          : { background: 'var(--surface-2)', borderColor: 'var(--sep)', color: 'var(--label-2)' }
      }
    >
      {children}
    </button>
  )
}

export default function SolarLogSessionCard({
  isFa,
  suggested,
  minutes,
  setMinutes,
  uv,
  setUv,
  spf,
  setSpf,
  areas,
  toggleArea,
  skinValue,
  setSkinValue,
  hasCoachPackage,
  onLog,
}) {
  return (
    <section className="mb-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4">
      <div className="flex items-center gap-2">
        <span
          className="grid h-8 w-8 shrink-0 place-items-center rounded-xl"
          style={{ background: 'rgba(245,158,11,0.15)', color: '#B45309' }}
        >
          <Icon name="plus" size={16} />
        </span>
        <div className="min-w-0">
          <div className="text-[13px] font-black text-[var(--label)]">
            {t("Log a solarium session")}
          </div>
          <div className="mt-0.5 truncate text-[10px] font-bold text-[var(--label-3)]">
            {isFa ? `امروز · پیشنهاد ${n(suggested)} دقیقه` : `Today · suggested ${suggested} min`}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3">
        <div>
          <div className="mb-1.5 text-[10.5px] font-bold text-[var(--label-3)]">
            {t("Session length (minutes)")}
          </div>
          <div className="grid grid-cols-6 gap-1">
            {SOLAR_MINUTE_OPTIONS.map(option => (
              <Seg key={option} active={minutes === option} onClick={() => setMinutes(option)}>
                {n(option)}
              </Seg>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 text-[10.5px] font-bold text-[var(--label-3)]">
            {t("UV index")}
          </div>
          <div className="grid grid-cols-5 gap-1">
            {SOLAR_UV_OPTIONS.map(option => (
              <Seg key={option} active={uv === option} onClick={() => setUv(option)}>
                {n(option)}
              </Seg>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-bold text-[var(--label-3)]">
              {t("Lotion SPF")}
            </span>
            {spf < SOLAR_SPF_THRESHOLD && (
              <span className="text-[9.5px] font-bold" style={{ color: '#B45309' }}>
                {isFa ? `زیر حد محافظت (${n(SOLAR_SPF_THRESHOLD)})` : `Below SPF ${SOLAR_SPF_THRESHOLD}`}
              </span>
            )}
          </div>
          <div className="grid grid-cols-4 gap-1">
            {SOLAR_SPF_OPTIONS.map(option => (
              <Seg key={option} active={spf === option} onClick={() => setSpf(option)}>
                {option === 0 ? (t("None")) : n(option)}
              </Seg>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 text-[10.5px] font-bold text-[var(--label-3)]">
            {t("Exposed areas")}
          </div>
          <div className="grid grid-cols-3 gap-1">
            {SOLAR_AREA_OPTIONS.map(area => (
              <Seg key={area.id} active={areas.includes(area.id)} onClick={() => toggleArea(area.id)}>
                {isFa ? area.labelFa : area.labelEn}
              </Seg>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-bold text-[var(--label-3)]">
              {t("Skin condition (optional)")}
            </span>
            <button
              type="button"
              onClick={() => setSkinValue(0)}
              aria-pressed={skinValue === 0}
              className="cursor-pointer text-[9.5px] font-bold"
              style={{ color: skinValue === 0 ? '#B45309' : 'var(--label-3)' }}
            >
              {t("Skip")}
            </button>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {SOLAR_SKIN_TONES.map(tone => {
              const selected = skinValue === tone.value
              return (
                <button
                  key={tone.value}
                  type="button"
                  onClick={() => setSkinValue(tone.value)}
                  aria-pressed={selected}
                  className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border text-[9.5px] font-bold transition-colors"
                  style={
                    selected
                      ? {
                          borderColor: tone.color,
                          background: `color-mix(in srgb, ${tone.color} 16%, var(--surface))`,
                          color: 'var(--label)',
                        }
                      : { borderColor: 'var(--sep)', background: 'var(--surface-2)', color: 'var(--label-3)' }
                  }
                >
                  <span
                    className="h-1.5 w-5 rounded-full"
                    style={{ background: tone.color, opacity: selected ? 1 : 0.45 }}
                  />
                  {isFa ? tone.labelFa : tone.labelEn}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onLog}
        className="mt-4 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-[13px] font-black text-white transition-transform active:scale-[0.99]"
        style={{ background: `linear-gradient(135deg, ${AMBER}, #FBBF24)` }}
      >
        <Icon name="check" size={16} />
        <span>
          {isFa
            ? hasCoachPackage
              ? 'ثبت جلسه امروز'
              : 'ثبت جلسه امروز (خوداظهاری)'
            : hasCoachPackage
              ? 'Log today’s session'
              : 'Log today’s session (self-declared)'}
        </span>
      </button>
    </section>
  )
}
