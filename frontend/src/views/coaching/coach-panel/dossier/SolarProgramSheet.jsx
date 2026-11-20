import { useEffect, useState } from 'react'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { TextArea } from '@shared/ui/controls.jsx'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'
import { SOLAR_PACKAGES } from '@domains/solar/index.js'
import { SOLAR_PROGRESSION_STEPS } from '@domains/solar/lib/solar-devices.js'
import { fetchCheckins, saveSolarProgram } from '@domains/today/lib/checkin-api.js'

const SESSION_OPTIONS = [1, 2, 3, 4]
const MINUTE_OPTIONS = [6, 10, 12, 15, 20]
const UV_OPTIONS = [3, 5, 7, 9]
const SPF_OPTIONS = [0, 15, 30, 50]

const n = value => toPersianDigits(value)

const EMPTY_PRICES = Object.fromEntries(SOLAR_PACKAGES.map(pkg => [pkg.id, '']))

function OptionRow({ label, options, value, onChange, format }) {
  return (
    <div>
      <div className="mb-1.5 text-[11px] font-extrabold text-[var(--label-2)]">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {options.map(option => {
          const active = option === value
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              aria-pressed={active}
              className={`min-h-10 min-w-10 rounded-xl border px-3 text-[12px] font-black transition-colors ${
                active
                  ? 'border-[var(--amber)] bg-[var(--amber)] text-white'
                  : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
              }`}
            >
              {format ? format(option) : n(option)}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function SolarProgramSheet({ trainee, close }) {
  const toast = useUI(s => s.toast)
  const targetUid = trainee?.userId || trainee?.id

  const [sessionsPerWeek, setSessionsPerWeek] = useState(2)
  const [minutesPerSession, setMinutesPerSession] = useState(12)
  const [uvMax, setUvMax] = useState(7)
  const [lotionSpf, setLotionSpf] = useState(30)
  const [packageId, setPackageId] = useState('')
  const [prices, setPrices] = useState(EMPTY_PRICES)
  const [discounts, setDiscounts] = useState(EMPTY_PRICES)
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(Boolean(targetUid))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!targetUid) return
    let alive = true
    fetchCheckins(targetUid).then(res => {
      if (!alive) return
      const program = res?.ok ? res.solarProgram : null
      if (program) {
        setSessionsPerWeek(Number(program.sessionsPerWeek) || 2)
        setMinutesPerSession(Number(program.minutesPerSession) || 12)
        setUvMax(Number(program.uvMax) || 7)
        setLotionSpf(Number(program.lotionSpf) || 30)
        setPackageId(program.packageId || '')
        setPrices(
          Object.fromEntries(
            SOLAR_PACKAGES.map(pkg => [
              pkg.id,
              Number(program.prices?.[pkg.id]) > 0 ? String(program.prices[pkg.id]) : '',
            ])
          )
        )
        setNote(program.note || '')
      }
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [targetUid])

  const selectPackage = pkg => {
    setPackageId(pkg.id)
    setSessionsPerWeek(pkg.perWeek)
  }

  const setPrice = (id, raw) => setPrices(prev => ({ ...prev, [id]: raw.replace(/[^\d]/g, '') }))

  const setDiscount = (id, raw) => {
    const pct = Math.max(0, Math.min(90, Number(raw.replace(/[^\d]/g, '')) || 0))
    setDiscounts(prev => ({ ...prev, [id]: raw.replace(/[^\d]/g, '') }))
    const pkg = SOLAR_PACKAGES.find(item => item.id === id)
    if (!pkg) return
    setPrices(prev => ({ ...prev, [id]: pct > 0 ? String(Math.round(pkg.priceToman * (1 - pct / 100))) : '' }))
  }

  const handleSave = async () => {
    if (!targetUid) {
      toast('شناسه شاگرد پیدا نشد؛ برنامه ذخیره نشد.')
      return
    }
    const pricePayload = {}
    for (const pkg of SOLAR_PACKAGES) {
      const value = Math.round(Number(prices[pkg.id]))
      if (Number.isFinite(value) && value > 0) pricePayload[pkg.id] = value
    }
    setSaving(true)
    try {
      const res = await saveSolarProgram(targetUid, {
        sessionsPerWeek,
        minutesPerSession,
        uvMax,
        lotionSpf,
        packageId: packageId || undefined,
        prices: pricePayload,
        note: note.trim(),
      })
      setSaving(false)
      if (res?.ok) {
        const pkg = SOLAR_PACKAGES.find(item => item.id === packageId)
        toast(
          pkg
            ? `برنامه سولار «${trainee.name || 'شاگرد'}» با ${pkg.label} و قیمت‌های مربی ثبت شد.`
            : `برنامه سولار «${trainee.name || 'شاگرد'}» ثبت شد.`
        )
        close()
      } else {
        toast(`خطا در ثبت برنامه: ${res?.error || 'عدم دسترسی'}`)
      }
    } catch (err) {
      setSaving(false)
      toast(`خطا: ${err.message}`)
    }
  }

  return (
    <SheetShell
      title="برنامه سولار و لوسیون"
      subtitle={`ابلاغ به ${trainee?.name || 'شاگرد'}`}
      icon="sun"
      onClose={close}
    >
      <div className="flex flex-col gap-3.5">
        <p className="m-0 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-[11px] font-medium leading-relaxed text-[var(--label-2)]">
          تا وقتی شاگرد افزودنی «سولار و لوسیون بدن» را فعال نکرده، این برنامه به‌صورت اعلان در صفحه
          اعلان‌های او نمایش داده می‌شود.
        </p>

        <div>
          <div className="mb-1.5 text-[11px] font-extrabold text-[var(--label-2)]">
            پکیج پیشنهادی برای شاگرد
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {SOLAR_PACKAGES.map(pkg => {
              const active = pkg.id === packageId
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => selectPackage(pkg)}
                  aria-pressed={active}
                  className={`flex min-h-12 flex-col items-center justify-center rounded-xl border px-1 transition-colors ${
                    active
                      ? 'border-[var(--amber)] bg-[var(--amber)] text-white'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  <span className="text-[12px] font-black">{n(pkg.sessions)} جلسه</span>
                  <span className="mt-0.5 text-[10px] font-bold opacity-80">
                    {n(pkg.perWeek)} در هفته
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <div className="mb-1.5 text-[11px] font-extrabold text-[var(--label-2)]">
            قیمت پکیج‌ها (تومان)
          </div>
          <div className="flex flex-col gap-1.5">
            {SOLAR_PACKAGES.map(pkg => (
              <div
                key={pkg.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2"
              >
                <span className="min-w-0 text-[11.5px] font-black text-[var(--label)]">
                  {pkg.label}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={discounts[pkg.id]}
                    onChange={event => setDiscount(pkg.id, event.target.value)}
                    placeholder="٪ تخفیف"
                    aria-label={`تخفیف ${pkg.label}`}
                    className="w-16 rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2 py-1.5 text-end text-[11px] font-black text-[var(--label)]"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={prices[pkg.id]}
                    onChange={event => setPrice(pkg.id, event.target.value)}
                    placeholder={n(pkg.priceToman)}
                    aria-label={`قیمت ${pkg.label}`}
                    className="w-28 rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2 py-1.5 text-end text-[11.5px] font-black text-[var(--label)]"
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="m-0 mt-1.5 text-[10px] font-medium leading-relaxed text-[var(--label-3)]">
            درصد تخفیف را وارد کنید تا قیمت نهایی خودکار محاسبه شود؛ یا قیمت را مستقیم بنویسید. قیمت
            خالی یعنی قیمت پیش‌فرض همان پکیج در صفحه شاگرد نمایش داده می‌شود.
          </p>
        </div>

        {/* Progressive Sequence Protocol */}
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-black text-amber-800 dark:text-amber-400">
              پروتکل توالی پلکانی برنزه‌سازی ایمن
            </span>
            <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[9.5px] font-black text-amber-700 dark:text-amber-300">
              فاصله ۴۸ ساعته
            </span>
          </div>
          <p className="m-0 mt-1 text-[10.5px] font-medium leading-relaxed text-[var(--label-2)]">
            برای جلوگیری از سوختگی و افزایش ماندگاری رنگ، جلسات باید با توالی فزاینده و با حداقل ۴۸ ساعت استراحت پوستی برنامه‌ریزی شوند:
          </p>
          <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10px]">
            {SOLAR_PROGRESSION_STEPS.map(step => (
              <div key={step.stage} className="rounded-lg bg-[var(--surface)] p-2 border border-[var(--sep)]">
                <div className="font-black text-[var(--label)]">{step.sessions}: {n(step.minutes)} د</div>
                <div className="text-[9px] opacity-75">{step.label}</div>
              </div>
            ))}
          </div>
        </div>

        <OptionRow
          label="جلسه در هفته"
          options={SESSION_OPTIONS}
          value={sessionsPerWeek}
          onChange={setSessionsPerWeek}
        />
        <OptionRow
          label="دقیقه هر جلسه"
          options={MINUTE_OPTIONS}
          value={minutesPerSession}
          onChange={setMinutesPerSession}
        />
        <OptionRow
          label="سقف شاخص UV"
          options={UV_OPTIONS}
          value={uvMax}
          onChange={setUvMax}
        />
        <OptionRow
          label="SPF لوسیون"
          options={SPF_OPTIONS}
          value={lotionSpf}
          onChange={setLotionSpf}
          format={option => (option === 0 ? 'بدون' : n(option))}
        />

        <div>
          <div className="mb-1.5 text-[11px] font-extrabold text-[var(--label-2)]">
            یادداشت برای شاگرد
          </div>
          <TextArea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="مثلاً: پوست روشن؛ SPF ۳۰ و پوشش صورت الزامی است."
            rows={3}
            aria-label="یادداشت برنامه سولار"
          />
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving || loading}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--acc)] px-4 text-[12.5px] font-black text-[var(--on-acc)] transition-transform active:scale-[0.98] disabled:opacity-60"
        >
          <Icon
            name={saving || loading ? 'repeat' : 'check'}
            size={16}
            className={saving || loading ? 'animate-spin' : ''}
          />
          {loading ? 'در حال دریافت برنامه...' : saving ? 'در حال ذخیره...' : 'ثبت و ابلاغ برنامه سولار'}
        </button>
      </div>
    </SheetShell>
  )
}
