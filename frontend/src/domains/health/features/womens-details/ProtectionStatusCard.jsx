import { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import { ovulationReadingFor, fertilityBandFor } from '../../lib/womens/womens-model.js'

const PROTECTION_METHODS = [
  {
    id: 'none',
    labelFa: 'بدون روش',
    labelEn: 'None',
    icon: 'xCircle',
    typicalUseFa: '۸۵ از ۱۰۰ در سال',
    typicalUseEn: '85 in 100 per year'
  },
  {
    id: 'condom',
    labelFa: 'کاندوم',
    labelEn: 'Condom',
    icon: 'shield',
    typicalUseFa: '۱۳ از ۱۰۰ در سال',
    typicalUseEn: '13 in 100 per year'
  },
  {
    id: 'pill',
    labelFa: 'قرص',
    labelEn: 'Pill',
    icon: 'pill',
    typicalUseFa: '۷ از ۱۰۰ در سال',
    typicalUseEn: '7 in 100 per year'
  },
  {
    id: 'iud',
    labelFa: 'آی‌یو‌دی',
    labelEn: 'IUD',
    icon: 'flower',
    typicalUseFa: 'کمتر از ۱ از ۱۰۰ در سال',
    typicalUseEn: 'Less than 1 in 100 per year'
  },
  {
    id: 'temperature',
    labelFa: 'روش دمایی',
    labelEn: 'Temperature',
    icon: 'thermometer',
    typicalUseFa: '۲ تا ۲۳ از ۱۰۰ در سال',
    typicalUseEn: '2 to 23 in 100 per year'
  }
]

/**
 * ProtectionStatusCard («وضعیت پیشگیری»)
 * 1:1 port of Delband `ProtectionStatusCard` & `_MethodChip` from `cycle_mode_cards.dart`.
 */
export default function ProtectionStatusCard({
  day = 14,
  method,
  selectedMethod,
  missedMornings = 1,
  onSelectMethod = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const resolvedMethod = method ?? selectedMethod ?? 'condom'
  const reading = useMemo(() => ovulationReadingFor(day), [day])
  const band = useMemo(() => fertilityBandFor(day, reading), [day, reading])
  const risky = band.id === 'peak' || band.id === 'opening'
  const reliable = missedMornings <= 2
  const verdictColor = risky ? '#FF4D6D' : '#10B981'

  const activeMethod = PROTECTION_METHODS.find((m) => m.id === resolvedMethod) || PROTECTION_METHODS[1]

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-black/[0.04] dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'وضعیت پیشگیری' : 'Protection Status'}
        icon="shieldCheck"
        tone={reliable ? 'mint' : 'amber'}
        showOpen={false}
        className="mb-3!"
        actions={
          <span
            className="px-[9px] py-[5px] rounded-full text-[9.5px] font-extrabold"
            style={{
              backgroundColor: reliable ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 183, 3, 0.14)',
              color: reliable ? '#10B981' : '#FFB703'
            }}
          >
            {reliable
              ? (isFa ? 'داده‌ی کافی' : 'Sufficient data')
              : (isFa ? 'داده‌ی ناقص' : 'Incomplete data')}
          </span>
        }
      />

      {/* 2. Unmissable Verdict Banner */}
      <div
        className="p-3.5 rounded-[18px] flex items-center gap-3 mb-3"
        style={{
          background: `linear-gradient(225deg, ${verdictColor}29 0%, ${verdictColor}0D 100%)`
        }}
      >
        <div
          className="w-[42px] h-[42px] rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${verdictColor}2E`, color: verdictColor }}
        >
          <Icon name={risky ? 'alertCircle' : 'check'} size={21} />
        </div>

        <div className="flex-1 min-w-0">
          <div
            className="text-[14px] font-black leading-tight mb-1"
            style={{ color: verdictColor }}
          >
            {risky
              ? (isFa ? 'امروز پرخطر است' : 'Today is high-risk')
              : (isFa ? 'امروز کم‌خطر است' : 'Today is lower-risk')}
          </div>
          <p className="text-[10px] leading-[1.85] text-[#0A090A] dark:text-slate-200 m-0">
            {risky
              ? (isFa
                  ? 'در روزهای پنجره‌ی باروری، فقط به دما تکیه نکن.'
                  : 'During fertile window days, do not rely on temperature alone.')
              : (isFa
                  ? 'پنجره‌ی باروری این چرخه باز نیست — اما هیچ روزی صفر نیست.'
                  : 'The fertile window is not open — though no day is zero risk.')}
          </p>
        </div>
      </div>

      {/* 3. Method Selector */}
      <span className="text-[11px] font-bold text-[#0A090A] dark:text-white block mb-2.5">
        {isFa ? 'روشی که استفاده می‌کنی' : 'Method you use'}
      </span>

      <div className="flex flex-wrap gap-[7px] mb-2.5">
        {PROTECTION_METHODS.map((opt) => {
          const selected = opt.id === activeMethod.id
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectMethod(opt.id)}
              className={`flex items-center gap-[5px] px-[11px] py-2 rounded-[12px] border text-[10px] transition-all cursor-pointer active:scale-95 ${
                selected ? '' : 'bg-[#F7F7F7] dark:bg-slate-800/80 border-transparent text-[#777677] dark:text-slate-400'
              }`}
              style={
                selected
                  ? {
                      backgroundColor: 'rgba(16, 185, 129, 0.12)',
                      borderColor: '#10B981',
                      color: '#10B981',
                      fontWeight: 800
                    }
                  : { fontWeight: 500 }
              }
            >
              <Icon name={opt.icon} size={13} style={{ color: selected ? '#10B981' : undefined }} />
              <span>{isFa ? opt.labelFa : opt.labelEn}</span>
            </button>
          )
        })}
      </div>

      {/* 4. Typical-use reality box */}
      <div className="p-[11px] rounded-[14px] bg-[#F7F7F7] dark:bg-slate-800/70 flex items-start gap-2">
        <div className="text-[#777677] dark:text-slate-400 shrink-0 mt-0.5">
          <Icon name={activeMethod.icon} size={14} />
        </div>
        <p className="text-[9.5px] leading-[1.85] text-[#777677] dark:text-slate-300 m-0">
          {isFa
            ? `با استفاده‌ی معمول: ${activeMethod.typicalUseFa}.${
                activeMethod.id === 'temperature'
                  ? ' روش دمایی به‌تنهایی، کم‌مطمئن‌ترین گزینه‌ی این فهرست است.'
                  : ''
              }`
            : `Typical use: ${activeMethod.typicalUseEn}.${
                activeMethod.id === 'temperature'
                  ? ' Temperature alone is the least reliable option on this list.'
                  : ''
              }`}
        </p>
      </div>

      {/* 5. Incomplete temperature warning */}
      {!reliable && (
        <div className="mt-2.5 p-3 rounded-[16px] bg-[#FFB703]/12 flex items-start gap-2.5">
          <div className="text-[#FFB703] shrink-0 mt-0.5">
            <Icon name="warning" size={15} />
          </div>
          <p className="text-[10px] leading-[1.85] font-bold text-[#0A090A] dark:text-slate-100 m-0">
            {isFa
              ? `${toPersianDigits(missedMornings)} صبح بدون اندازه‌گیری دما در دو هفته‌ی گذشته. با این تعداد، پنجره‌ای که می‌بینی یک برآورد است نه یک اندازه‌گیری.`
              : `${missedMornings} missed temperature mornings in the last two weeks. With that gap, this window is an estimate rather than a measurement.`}
          </p>
        </div>
      )}
    </div>
  )
}
