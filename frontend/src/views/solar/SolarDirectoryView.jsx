import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { fmtTomanFa } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import SubPageHeader from '@shared/ui/SubPageHeader.jsx'
import { SOLAR_PACKAGES } from '@domains/addons/lib/addons/addons-solar.js'
import { fetchSolarCoaches } from '@domains/solar/lib/solar-directory.js'

const AMBER = '#F59E0B'
const n = value => toPersianDigits(value)

const startingPrice = Math.min(...SOLAR_PACKAGES.map(pkg => pkg.priceToman))

function CoachCard({ coach, isFa, onOpen }) {
  const photo = coach.cardPhotoUrl || coach.photoUrl || ''
  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full overflow-hidden rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3 text-start transition-transform active:scale-[0.99]"
    >
      <div className="flex items-start gap-3">
        <span className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[var(--surface-2)]">
          {photo ? (
            <img src={photo} alt={coach.name} className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <Icon name="personCircle" size={26} className="text-[var(--label-3)]" />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[13.5px] font-black text-[var(--label)]">{coach.name}</span>
            <Icon name="checkCircle" size={13} style={{ color: AMBER }} />
          </div>
          <div className="mt-0.5 truncate text-[10.5px] font-bold text-[var(--label-3)]">
            {[coach.specialty, coach.location].filter(Boolean).join(' · ') || (isFa ? 'مرکز سولار' : 'Solar centre')}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1">
            {SOLAR_PACKAGES.map(pkg => (
              <span
                key={pkg.id}
                className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[9.5px] font-black text-[var(--label-2)] ring-1 ring-[var(--sep)]"
              >
                {isFa ? `${n(pkg.sessions)} جلسه` : `${pkg.sessions} sessions`}
              </span>
            ))}
          </div>
        </div>

        <span className="mt-1 shrink-0 text-[var(--label-3)]">
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={15} />
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--sep)] pt-2.5">
        <span className="text-[10.5px] font-bold text-[var(--label-3)]">
          {isFa ? `شروع از ${fmtTomanFa(startingPrice)} تومان` : `from ${fmtTomanFa(startingPrice)} Toman`}
        </span>
        <span className="text-[11px] font-black" style={{ color: '#B45309' }}>
          {isFa ? 'مشاهده پروفایل سولار' : 'View solar profile'}
        </span>
      </div>
    </button>
  )
}

export default function SolarDirectoryView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const [coaches, setCoaches] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    fetchSolarCoaches().then(list => {
      if (!alive) return
      setCoaches(list)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [])

  const countLabel = useMemo(
    () => (isFa ? `${n(coaches.length)} مرکز تاییدشده` : `${coaches.length} approved centres`),
    [coaches.length, isFa]
  )

  const back = () => {
    if ((window.history.state?.idx || 0) > 0) nav(-1)
    else nav('/solar', { replace: true })
  }

  return (
    <div className="narrow px-3 pb-24 pt-3 sm:px-0">
      <SubPageHeader
        title={isFa ? 'سولارهای تحت پوشش' : 'BioPad solar centres'}
        backLabel={isFa ? 'سولار' : 'Solar'}
        onBack={back}
      />

      <section
        className="mb-4 overflow-hidden rounded-2xl border p-4"
        style={{
          borderColor: `color-mix(in srgb, ${AMBER} 35%, var(--sep))`,
          background: 'linear-gradient(150deg, rgba(245,158,11,0.18), var(--surface) 65%)',
        }}
      >
        <div className="flex items-start gap-2.5">
          <span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl"
            style={{ background: 'rgba(245,158,11,0.18)', color: '#B45309' }}
          >
            <Icon name="sun" size={20} />
          </span>
          <div className="min-w-0">
            <div className="text-[13px] font-black text-[var(--label)]">
              {isFa ? 'یک مرکز تاییدشده انتخاب کن' : 'Choose an approved centre'}
            </div>
            <p className="m-0 mt-1 text-[10.5px] font-medium leading-relaxed text-[var(--label-2)]">
              {isFa
                ? 'فقط پروفایل سولاری در این فهرست است که ادمین بیوپاد آن را تایید کرده؛ پکیج، دستگاه و سانس‌ها مشخص و قابل پیگیری است.'
                : 'Only solar profiles approved by a BioPad admin appear here — packages, devices and sessions are explicit.'}
            </p>
            <span className="mt-2 inline-flex rounded-full bg-[var(--surface)] px-2 py-0.5 text-[9.5px] font-black text-[var(--label-2)] ring-1 ring-[var(--sep)]">
              {countLabel}
            </span>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="flex flex-col gap-2.5">
          {[0, 1, 2].map(i => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]" />
          ))}
        </div>
      ) : coaches.length === 0 ? (
        <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-8 text-center">
          <Icon name="sun" size={26} className="mx-auto text-[var(--label-3)]" />
          <div className="mt-2 text-[12.5px] font-black text-[var(--label)]">
            {isFa ? 'هنوز مرکزی برای نمایش تایید نشده' : 'No solar centre is published yet'}
          </div>
          <p className="m-0 mt-1 text-[10.5px] font-medium leading-relaxed text-[var(--label-3)]">
            {isFa
              ? 'به‌محض اینکه ادمین پروفایل سولار یک مربی را تایید کند، همین‌جا نمایش داده می‌شود.'
              : 'As soon as an admin publishes a coach’s solar profile it appears here.'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {coaches.map(coach => (
            <CoachCard
              key={coach.id}
              coach={coach}
              isFa={isFa}
              onOpen={() => nav(`/solar/services/${encodeURIComponent(coach.id)}`)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
