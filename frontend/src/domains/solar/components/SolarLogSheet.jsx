import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  SOLAR_AREA_OPTIONS,
  SOLAR_MINUTE_OPTIONS,
  SOLAR_SKIN_TONES,
  SOLAR_SPF_OPTIONS,
  SOLAR_SPF_THRESHOLD,
  SOLAR_UV_OPTIONS,
  solarRecommendedMinutes,
} from '../lib/solar-model.js'

const AMBER = '#F59E0B'
const n = value => toPersianDigits(value)

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="min-h-9 rounded-xl border px-3 text-[11.5px] font-bold transition-colors"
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

// One session, logged from wherever the card is: Today's quick card and the /solar page both feed
// the same record (model.logSolarVisit), so UV, SPF, exposed areas and the skin self-rating have
// exactly one shape.
export default function SolarLogSheet({ isFa = true, dateLabel = '', initial = null, onClose, onConfirm }) {
  const [minutes, setMinutes] = useState(initial?.minutes || 12)
  const [uv, setUv] = useState(Number.isFinite(initial?.uv) ? initial.uv : 5)
  const [spf, setSpf] = useState(Number.isFinite(initial?.spf) ? initial.spf : 30)
  const [areas, setAreas] = useState(initial?.areas?.length ? initial.areas : ['body'])
  const [skin, setSkin] = useState(initial?.skin || 0)

  const suggested = solarRecommendedMinutes(uv, spf)

  const toggleArea = id =>
    setAreas(prev => (prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]))

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isFa ? 'ثبت جلسه سولار' : 'Log a solar session'}
        onClick={event => event.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 480,
          maxHeight: '92vh',
          background: 'var(--surface, #ffffff)',
          border: '1px solid var(--sep)',
          borderTopLeftRadius: 26,
          borderTopRightRadius: 26,
          boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.45)',
          overflowY: 'auto',
          padding: '16px 20px 24px',
          direction: isFa ? 'rtl' : 'ltr',
        }}
      >
        <div style={{ width: 36, height: 4, background: 'var(--sep)', borderRadius: 99, margin: '0 auto 12px' }} />

        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className="grid h-9 w-9 place-items-center rounded-xl"
              style={{ background: 'rgba(245,158,11,0.16)', color: '#B45309' }}
            >
              <Icon name="sun" size={18} />
            </span>
            <div>
              <h3 className="m-0 text-[15px] font-black text-[var(--label)]">
                {isFa ? 'ثبت جلسه سولار' : 'Log a solar session'}
              </h3>
              <div className="mt-0.5 text-[10.5px] font-bold text-[var(--label-3)]">
                {dateLabel || (isFa ? 'امروز' : 'Today')}
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} className="iconbtn" style={{ width: 32, height: 32 }} aria-label={isFa ? 'بستن' : 'Close'}>
            <Icon name="xmark" />
          </button>
        </div>

        <div className="mt-3">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-bold text-[var(--label-3)]">
              {isFa ? 'مدت جلسه (دقیقه)' : 'Session length (minutes)'}
            </span>
            <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-black text-[var(--label-2)]">
              {isFa ? `پیشنهاد: ${n(suggested)} دقیقه` : `Suggested: ${suggested} min`}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SOLAR_MINUTE_OPTIONS.map(option => (
              <Chip key={option} active={minutes === option} onClick={() => setMinutes(option)}>
                {n(option)}
              </Chip>
            ))}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <div className="mb-1.5 text-[10.5px] font-bold text-[var(--label-3)]">
              {isFa ? 'شاخص UV' : 'UV index'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SOLAR_UV_OPTIONS.map(option => (
                <Chip key={option} active={uv === option} onClick={() => setUv(option)}>
                  {n(option)}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1.5 text-[10.5px] font-bold text-[var(--label-3)]">
              {isFa ? 'SPF لوسیون' : 'Lotion SPF'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SOLAR_SPF_OPTIONS.map(option => (
                <Chip key={option} active={spf === option} onClick={() => setSpf(option)}>
                  {option === 0 ? (isFa ? 'بدون' : 'None') : n(option)}
                </Chip>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-1.5 text-[10.5px] font-bold text-[var(--label-3)]">
            {isFa ? 'نواحی در معرض نور' : 'Exposed areas'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SOLAR_AREA_OPTIONS.map(area => (
              <Chip key={area.id} active={areas.includes(area.id)} onClick={() => toggleArea(area.id)}>
                {isFa ? area.labelFa : area.labelEn}
              </Chip>
            ))}
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-bold text-[var(--label-3)]">
              {isFa ? 'وضعیت رنگ پوست بعد از جلسه' : 'Skin condition after the session'}
            </span>
            <span className="text-[9.5px] font-bold text-[var(--label-3)]">{isFa ? 'اختیاری' : 'Optional'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Chip active={skin === 0} onClick={() => setSkin(0)}>
              {isFa ? 'ثبت نشود' : 'Skip'}
            </Chip>
            {SOLAR_SKIN_TONES.map(tone => (
              <Chip key={tone.value} active={skin === tone.value} onClick={() => setSkin(tone.value)}>
                {isFa ? tone.labelFa : tone.labelEn}
              </Chip>
            ))}
          </div>
        </div>

        {spf < SOLAR_SPF_THRESHOLD && (
          <p className="m-0 mt-2 text-[10.5px] font-medium leading-relaxed text-[var(--label-3)]">
            {isFa
              ? `بدون SPF حداقل ${n(SOLAR_SPF_THRESHOLD)}، این جلسه در آمار «رعایت محافظت» ثبت نمی‌شود.`
              : `Below SPF ${SOLAR_SPF_THRESHOLD} this session will not count towards protection adherence.`}
          </p>
        )}

        <button
          type="button"
          onClick={() => onConfirm({ minutes, uv, spf, areas, skin })}
          className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-[13px] font-black text-white transition-transform active:scale-[0.99]"
          style={{ background: `linear-gradient(135deg, ${AMBER}, #FBBF24)` }}
        >
          <Icon name="check" size={16} />
          <span>{isFa ? 'ثبت جلسه' : 'Log session'}</span>
        </button>
      </div>
    </div>
  )
}
