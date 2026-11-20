import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { LOTION_TYPES, setSolarLotion, solarLotionOf } from '../lib/solar-model.js'

const AMBER = '#F59E0B'
const n = value => toPersianDigits(value)

const LOTION_GUIDES = {
  accelerator: {
    badgeFa: 'پایه‌ساز',
    descFa: 'تولید ملانین طبیعی بدون رنگ مصنوعی؛ مناسب جلسات ابتدایی و پوست‌های روشن.',
    color: '#3B82F6',
  },
  bronzer: {
    badgeFa: 'برنزه‌کننده فوری',
    descFa: 'حاوی عصاره‌های کارامل و رنگدانه‌های طبیعی؛ تناژ طلایی و شکلاتی تیره.',
    color: '#D97706',
  },
  tingle: {
    badgeFa: 'حرفه‌ای گرمایی',
    descFa: 'تحریک گردش خون سطحی با سوزش موقت؛ فقط برای پوست‌های مقاوم و برنزه‌کاران باسابقه.',
    color: '#DC2626',
  },
  aftersun: {
    badgeFa: 'آبرسان و تثبیت',
    descFa: 'خنک‌کننده و مرطوب‌کننده فاقد عطر؛ استفاده بلافاصله و تا ۴۸ ساعت پس از جلسه.',
    color: '#059669',
  },
}

export default function SolarLotionTrackerCard({
  S,
  update,
  toast,
  isFa = true,
}) {
  const [editing, setEditing] = useState(false)
  const lotion = solarLotionOf(S)

  const [type, setType] = useState(lotion.type)
  const [format, setFormat] = useState(lotion.format)
  const [total, setTotal] = useState(lotion.total)
  const [remaining, setRemaining] = useState(lotion.remaining)
  const [name, setName] = useState(lotion.name)

  const handleSave = () => {
    const validTotal = Math.max(1, Number(total) || 5)
    const validRem = Math.min(validTotal, Math.max(0, Number(remaining) || 0))
    setSolarLotion(
      update,
      {
        type,
        format,
        total: validTotal,
        remaining: validRem,
        name,
      },
      { toast, isFa }
    )
    setEditing(false)
  }

  const handleAdjust = delta => {
    const nextVal = Math.max(0, Math.min(lotion.total || 10, lotion.remaining + delta))
    setSolarLotion(update, { remaining: nextVal }, { toast, isFa })
    if (delta < 0) {
      toast?.(
        isFa
          ? `۱ ${lotion.format === 'sachets' ? 'ساشه' : 'واحد'} لوسیون مصرف شد (${n(nextVal)} باقی‌مانده)`
          : `1 unit logged (${nextVal} remaining)`
      )
    }
  }

  const handleQuickRefill = amount => {
    const newTotal = Math.max(lotion.total, lotion.remaining + amount)
    setSolarLotion(
      update,
      { total: newTotal, remaining: lotion.remaining + amount },
      { toast, isFa }
    )
    toast?.(
      isFa
        ? `${n(amount)} ${lotion.format === 'sachets' ? 'ساشه' : 'واحد'} به موجودی اضافه شد`
        : `Added ${amount} units`
    )
  }

  const handleReset = () => {
    setSolarLotion(
      update,
      { type: 'bronzer', format: 'sachets', total: 5, remaining: 0, name: '' },
      { toast, isFa }
    )
    setEditing(false)
  }

  const typeMeta = LOTION_TYPES.find(t => t.id === lotion.type) || LOTION_TYPES[1]
  const guide = LOTION_GUIDES[lotion.type] || LOTION_GUIDES.bronzer
  const isDepleted = lotion.remaining <= 0
  const isLow = !isDepleted && lotion.remaining <= (lotion.format === 'sachets' ? 2 : 20)
  const pct = lotion.total > 0 ? Math.min(100, Math.round((lotion.remaining / lotion.total) * 100)) : 0

  return (
    <section className="mb-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-xs transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="grid h-8 w-8 shrink-0 place-items-center rounded-xl"
            style={{ background: 'rgba(245,158,11,0.15)', color: '#B45309' }}
          >
            <Icon name="tag" size={15} />
          </span>
          <div className="min-w-0">
            <div className="text-[13px] font-black text-[var(--label)] flex items-center gap-1.5">
              <span>{isFa ? 'مدیریت و موجودی لوسیون' : 'Lotion Tracker'}</span>
            
            </div>
            <div className="truncate text-[10px] font-medium text-[var(--label-3)]">
              {lotion.name ? lotion.name : typeMeta.labelFa}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!editing) {
              setType(lotion.type)
              setFormat(lotion.format)
              setTotal(lotion.total)
              setRemaining(lotion.remaining)
              setName(lotion.name)
            }
            setEditing(prev => !prev)
          }}
          className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--label-2)] hover:text-[var(--label)] active:scale-95 transition-colors"
        >
          {editing ? (isFa ? 'بستن' : 'Close') : (isFa ? 'ویرایش مشخصات' : 'Edit details')}
        </button>
      </div>

      {!editing ? (
        <div className="mt-3.5 flex flex-col gap-2.5">
          {/* Main Inventory Card */}
          <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3.5 transition-colors">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-[var(--label-3)]">
                    {lotion.format === 'sachets' ? (isFa ? 'تعداد ساشه باقیمانده' : 'Sachets left') : (isFa ? 'حجم باقیمانده قوطی' : 'Bottle remaining')}
                  </span>
                  {isDepleted ? (
                    <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[9px] font-black text-red-600 dark:text-red-400">
                      {isFa ? 'اتمام موجودی' : 'Depleted'}
                    </span>
                  ) : isLow ? (
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[9px] font-black text-amber-700 dark:text-amber-400">
                      {isFa ? 'موجودی کم' : 'Low stock'}
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-black text-emerald-700 dark:text-emerald-400">
                      {isFa ? 'موجود' : 'In stock'}
                    </span>
                  )}
                </div>

                <div className="mt-1 flex items-baseline gap-1.5 font-mono">
                  <span className={`text-[30px] font-black leading-none ${isDepleted ? 'text-red-500' : isLow ? 'text-amber-600' : 'text-[var(--label)]'}`}>
                    {n(lotion.remaining)}
                  </span>
                  <span className="text-[12px] font-bold text-[var(--label-2)] font-sans">
                    {lotion.format === 'sachets'
                      ? isFa ? `از ${n(lotion.total)} ساشه` : `of ${lotion.total} sachets`
                      : isFa ? `از ${n(lotion.total)}٪ قوطی` : `of ${lotion.total}% bottle`}
                  </span>
                </div>
              </div>

              {/* Quick Stepper + / - */}
              <div className="flex items-center gap-1.5 bg-[var(--surface)] p-1 rounded-xl border border-[var(--sep)]">
                <button
                  type="button"
                  onClick={() => handleAdjust(-1)}
                  disabled={lotion.remaining <= 0}
                  className="grid h-8 w-8 place-items-center rounded-lg text-[15px] font-black text-[var(--label)] hover:bg-[var(--surface-2)] disabled:opacity-30 active:scale-90 transition-transform"
                  aria-label={isFa ? 'مصرف یک ساشه' : 'Use 1 sachet'}
                >
                  -
                </button>
                <span className="min-w-6 text-center font-mono text-[13px] font-black text-[var(--label)]">
                  {n(lotion.remaining)}
                </span>
                <button
                  type="button"
                  onClick={() => handleAdjust(1)}
                  disabled={lotion.remaining >= (lotion.total || 10)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-[15px] font-black text-[var(--label)] hover:bg-[var(--surface-2)] disabled:opacity-30 active:scale-90 transition-transform"
                  aria-label={isFa ? 'افزایش موجودی' : 'Add 1 sachet'}
                >
                  +
                </button>
              </div>
            </div>

            {/* Visual Sachet Dots or Progress Bar */}
            {lotion.format === 'sachets' && lotion.total <= 15 ? (
              <div className="mt-3 flex items-center gap-1 flex-wrap">
                {Array.from({ length: lotion.total }).map((_, i) => {
                  const filled = i < lotion.remaining
                  return (
                    <span
                      key={i}
                      className={`h-4 w-4 rounded-md flex items-center justify-center transition-all ${
                        filled
                          ? 'bg-amber-500 shadow-xs'
                          : 'border border-[var(--sep)] bg-[var(--surface)] opacity-35'
                      }`}
                    >
                      {filled && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                  )
                })}
              </div>
            ) : (
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--sep)]">
                <div
                  className={`h-full transition-all duration-300 ${
                    isDepleted ? 'bg-red-500' : isLow ? 'bg-amber-500' : 'bg-linear-to-r from-amber-500 to-amber-400'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            )}

            {/* Dynamic Status / Warnings */}
            {isDepleted ? (
              <div className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-[10.5px] font-bold text-red-600 dark:text-red-400 flex items-center justify-between gap-2">
                <span>{isFa ? '⚠️ لوسیون شما به اتمام رسید؛ برای جلسه بعدی تهیه کنید.' : '⚠️ Lotion depleted; restock before next session.'}</span>
                <button
                  type="button"
                  onClick={() => handleQuickRefill(5)}
                  className="shrink-0 rounded-md bg-red-600 px-2 py-1 text-[9.5px] font-black text-white active:scale-95"
                >
                  {isFa ? 'شارژ ۵ ساشه' : '+5 sachets'}
                </button>
              </div>
            ) : isLow ? (
              <div className="mt-2.5 text-[10px] font-bold text-amber-700 dark:text-amber-400 flex items-center justify-between gap-2">
                <span>{isFa ? `تنها ${n(lotion.remaining)} ساشه باقیمانده است.` : `Only ${lotion.remaining} sachets remaining.`}</span>
                <button
                  type="button"
                  onClick={() => handleQuickRefill(5)}
                  className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[9.5px] font-black text-[#B45309]"
                >
                  {isFa ? '+۵ ساشه سریع' : '+5 Refill'}
                </button>
              </div>
            ) : null}
          </div>

          {/* Quick Session Consumption Button & Formula Tip */}
          <div className="flex items-center gap-2">
            {!isDepleted && (
              <button
                type="button"
                onClick={() => handleAdjust(-1)}
                className="flex-1 flex min-h-9 items-center justify-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-[11px] font-black text-[#B45309] hover:bg-amber-500/15 active:scale-98 transition-transform"
                aria-label={isFa ? 'مصرف ۱ ساشه در جلسه امروز' : 'Log 1 sachet for today'}
              >
                <Icon name="check" size={13} />
                <span>{isFa ? `ثبت مصرف ۱ ${lotion.format === 'sachets' ? 'ساشه' : 'واحد'} در جلسه` : 'Log 1 use today'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleQuickRefill(5)}
              className="flex min-h-9 items-center justify-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label-2)] hover:text-[var(--label)] active:scale-98 transition-colors"
            >
              <Icon name="plus" size={12} />
              <span>{isFa ? 'شارژ مجدد' : 'Refill'}</span>
            </button>
          </div>

          {/* Formula description strip */}
          <div className="rounded-xl border border-[var(--sep)]/80 bg-[var(--surface-2)] p-2.5 text-[10px] text-[var(--label-3)] leading-relaxed">
            <span className="font-bold text-[var(--label-2)] me-1">{typeMeta.labelFa}:</span>
            <span>{guide.descFa}</span>
          </div>
        </div>
      ) : (
        /* Edit Lotion Details Drawer */
        <div className="mt-3.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3.5 flex flex-col gap-3 text-[11px] animate-in fade-in duration-150">
          <div>
            <label className="text-[10px] font-bold text-[var(--label-3)] mb-1 block">
              {isFa ? 'نام یا برند لوسیون:' : 'Lotion brand/product name:'}
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder={isFa ? 'مثال: Australian Gold Deviously Black' : 'e.g. Australian Gold'}
              className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-2 text-[11.5px] font-bold text-[var(--label)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-[var(--label-3)] mb-1 block">
              {isFa ? 'فرمولاسیون تخصصی لوسیون:' : 'Formula classification:'}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {LOTION_TYPES.map(t => {
                const selected = type === t.id
                const meta = LOTION_GUIDES[t.id]
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setType(t.id)}
                    className={`rounded-xl border p-2 text-start transition-all ${
                      selected
                        ? 'border-amber-500 bg-amber-500/10 text-[var(--label)] shadow-xs'
                        : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                    }`}
                  >
                    <div className="font-bold text-[10.5px]">{isFa ? t.labelFa : t.labelEn}</div>
                    <div className="text-[9px] text-[var(--label-3)] mt-0.5 line-clamp-1">{meta?.descFa}</div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-bold text-[var(--label-3)] mb-1 block">
                {isFa ? 'نوع بسته‌بندی:' : 'Package format:'}
              </label>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => setFormat('sachets')}
                  className={`rounded-xl border py-1.5 text-center text-[10.5px] font-bold transition-colors ${
                    format === 'sachets'
                      ? 'border-amber-500 bg-amber-500/15 text-[var(--label)]'
                      : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                  }`}
                >
                  {isFa ? 'ساشه (تکی)' : 'Sachets'}
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('bottle')}
                  className={`rounded-xl border py-1.5 text-center text-[10.5px] font-bold transition-colors ${
                    format === 'bottle'
                      ? 'border-amber-500 bg-amber-500/15 text-[var(--label)]'
                      : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                  }`}
                >
                  {isFa ? 'قوطی (پمپی)' : 'Bottle'}
                </button>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-[var(--label-3)] mb-1 block">
                {format === 'sachets' ? (isFa ? 'کل ساشه‌ها:' : 'Total count:') : (isFa ? 'حجم اولیه (درصد):' : 'Initial volume (%):')}
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={total}
                onChange={e => setTotal(e.target.value)}
                className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-1.5 text-[12px] font-mono font-bold text-[var(--label)]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 mt-1">
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-amber-500 text-white font-black text-[12px] active:scale-98 shadow-sm transition-transform"
            >
              <Icon name="check" size={14} />
              <span>{isFa ? 'ذخیره تنظیمات' : 'Save settings'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl border border-red-500/20 bg-red-500/5 px-3 min-h-10 text-[10.5px] font-bold text-red-600 dark:text-red-400 active:scale-95"
            >
              {isFa ? 'پاک کردن' : 'Reset'}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
