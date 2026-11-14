import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  BMI_CATEGORIES,
  BFP_CATEGORIES_MALE,
  BFP_CATEGORIES_FEMALE,
} from '../../../stats/lib/body-analysis.js'

/**
 * Polar to Cartesian coordinate converter for SVG Arcs
 */
function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180.0
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  }
}

/**
 * Generate SVG Path for a circular arc segment
 */
function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, startAngle)
  const end = polarToCartesian(cx, cy, r, endAngle)
  const largeArcFlag = Math.abs(endAngle - startAngle) <= 180 ? '0' : '1'
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`
}

/**
 * Precision Instrumental Speedometer Gauge Component
 * Features mathematically grounded needle pivot centered via SVG translate(cx, cy)
 */
function SpeedometerGauge({
  title,
  valueText,
  unit = '',
  categoryText,
  categoryColor = '#10B981',
  fraction = 0.5, // 0 to 1
  segments = [],
  minLabel = '',
  maxLabel = '',
  infoText,
  tableContent = null,
  isFa = true,
  flat = false,
}) {
  const [showTable, setShowTable] = useState(false)
  const cx = 110
  const cy = 100
  const radius = 70
  const strokeWidth = 13

  // Sweep from 180deg (9 o'clock) to 360deg (3 o'clock)
  const startSweep = 180
  const totalSweep = 180

  // Needle angle in degrees (-90deg at min to +90deg at max)
  const clampedFraction = Math.max(0.01, Math.min(0.99, fraction))
  const needleRotation = (clampedFraction - 0.5) * 180

  const filterId = `needleGlow_${title.replace(/[^a-zA-Z0-9]/g, '')}`

  return (
    <div
      className={`w-full p-4 sm:p-5 rounded-3xl border border-[var(--sep)] flex flex-col justify-between relative overflow-hidden ${
        flat
          ? 'bg-[var(--surface-2)]'
          : 'bg-[var(--surface-card)] shadow-xs transition-all hover:shadow-sm'
      }`}
    >
      {/* Soft Ambient Radial Light */}
      <div
        className="absolute -top-12 -right-12 w-44 h-44 rounded-full blur-3xl pointer-events-none opacity-20 transition-all duration-700"
        style={{ backgroundColor: categoryColor }}
        aria-hidden="true"
      />

      {/* Header Bar: Title & Toggle Info / Table Button */}
      <div className="flex items-center justify-between mb-2 relative z-10">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full transition-colors duration-500"
            style={{ backgroundColor: categoryColor }}
          />
          <h4 className="text-[13.5px] font-black text-[var(--label)] m-0">{title}</h4>
        </div>

        {/* Info Toggle Button */}
        <button
          type="button"
          onClick={() => setShowTable(v => !v)}
          className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer border shadow-2xs ${
            showTable
              ? 'bg-[var(--accent)] text-white border-transparent'
              : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border-[var(--sep)]/70'
          }`}
          title={showTable ? (isFa ? 'بستن جدول' : 'Hide Table') : (isFa ? 'مشاهده جدول رفرنس' : 'View Table')}
        >
          <span className="w-4 h-4 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center text-[10px] font-black font-mono">
            i
          </span>
          <span className="text-[10.5px]">
            {showTable ? (isFa ? 'بستن جدول' : 'بستن') : (isFa ? 'جدول رفرنس' : 'جدول')}
          </span>
        </button>
      </div>

      {/* SVG Semicircle Speedometer */}
      <div className="relative flex flex-col items-center justify-center my-1 select-none">
        <svg width="220" height="120" viewBox="0 0 220 120" className="overflow-visible">
          <defs>
            <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor={categoryColor} floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Background Track */}
          <path
            d={describeArc(cx, cy, radius, startSweep, startSweep + totalSweep)}
            fill="none"
            stroke="var(--sep)"
            strokeOpacity="0.25"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Colored Arc Segments */}
          {segments.map((seg, i) => {
            const segStart = startSweep + seg.startPct * totalSweep
            const segEnd = startSweep + seg.endPct * totalSweep
            const isActive = clampedFraction >= seg.startPct && clampedFraction <= seg.endPct

            return (
              <path
                key={i}
                d={describeArc(cx, cy, radius, segStart, segEnd)}
                fill="none"
                stroke={seg.color}
                strokeWidth={isActive ? strokeWidth + 2 : strokeWidth}
                strokeLinecap="butt"
                opacity={isActive ? 1 : 0.65}
                className="transition-all duration-300"
              />
            )
          })}

          {/* Segment Boundary Tick Marks */}
          {segments.map((seg, i) => {
            if (i === 0) return null
            const tickAngle = startSweep + seg.startPct * totalSweep
            const pInner = polarToCartesian(cx, cy, radius - strokeWidth / 2 - 1, tickAngle)
            const pOuter = polarToCartesian(cx, cy, radius + strokeWidth / 2 + 1, tickAngle)
            return (
              <line
                key={`tick_${i}`}
                x1={pInner.x}
                y1={pInner.y}
                x2={pOuter.x}
                y2={pOuter.y}
                stroke="var(--surface-card, #fff)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )
          })}

          {/*
            Precision Instrument Needle:
            Wrapped in a translated group <g transform="translate(cx, cy)"> so the rotation
            pivot is locked at (0, 0), eliminating SVG transform-origin offset bugs across all browsers!
          */}
          <g transform={`translate(${cx}, ${cy})`}>
            <motion.g
              initial={{ rotate: -90 }}
              animate={{ rotate: needleRotation }}
              transition={{
                type: 'spring',
                stiffness: 75,
                damping: 14,
                delay: 0.15,
              }}
              filter={`url(#${filterId})`}
              style={{ transformOrigin: '0px 0px' }}
            >
              {/* Needle Body pointing straight up (-Y direction) */}
              <polygon
                points={`
                  -3,0
                  -1,${-radius + 8}
                  0,${-radius + 2}
                  1,${-radius + 8}
                  3,0
                  0,8
                `}
                fill="var(--label)"
              />
              {/* Needle Tip Accent Colored Highlight */}
              <polygon
                points={`
                  -1.5,${-radius + 16}
                  0,${-radius + 2}
                  1.5,${-radius + 16}
                `}
                fill={categoryColor}
              />
              {/* Center Pivot Ring */}
              <circle cx="0" cy="0" r="7.5" fill="var(--surface-card, #fff)" stroke="var(--sep)" strokeWidth="1.5" />
              <circle cx="0" cy="0" r="4.5" fill="var(--label)" />
              <circle cx="0" cy="0" r="2" fill={categoryColor} />
            </motion.g>
          </g>

          {/* Gauge Range Limit Labels */}
          {minLabel && (
            <text
              x={cx - radius - 2}
              y={cy + 15}
              textAnchor="middle"
              fontSize="9"
              fontFamily="inherit"
              fontWeight="700"
              fill="var(--label-3)"
            >
              {minLabel}
            </text>
          )}
          {maxLabel && (
            <text
              x={cx + radius + 2}
              y={cy + 15}
              textAnchor="middle"
              fontSize="9"
              fontFamily="inherit"
              fontWeight="700"
              fill="var(--label-3)"
            >
              {maxLabel}
            </text>
          )}
        </svg>
      </div>

      {/* Numerical Value & Refined Status Badge */}
      <div className="text-center mt-0.5 relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="flex items-baseline justify-center gap-1 leading-none mb-1.5"
        >
          <span className="text-[28px] font-black text-[var(--label)] font-mono tracking-tight">
            {valueText}
          </span>
          {unit && (
            <span className="text-[12px] font-bold text-[var(--label-3)]">
              {unit}
            </span>
          )}
        </motion.div>

        {/* Dynamic Category Pill with Pulse Beacon */}
        <span
          className="inline-flex items-center gap-1.5 text-[11.5px] font-black px-3 py-1 rounded-full shadow-2xs border transition-transform hover:scale-105"
          style={{
            backgroundColor: `${categoryColor}15`,
            color: categoryColor,
            borderColor: `${categoryColor}35`,
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: categoryColor }}
          />
          <span>{categoryText}</span>
        </span>
      </div>

      {/* Expandable Reference Table shown ONLY when info button is toggled */}
      <AnimatePresence>
        {showTable && tableContent && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="mt-3 pt-3 border-t border-[var(--sep)] overflow-hidden relative z-10"
          >
            {infoText && (
              <p className="text-[11px] text-[var(--label-3)] mb-2.5 leading-relaxed font-medium">
                {infoText}
              </p>
            )}
            {tableContent}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/**
 * Body Metrics Gauges & Classification Tables Widget
 * Clean uncluttered cards by default; reference tables appear on info button toggle
 */
export default function BodyGaugesAndTablesWidget({
  bmi = 24.2,
  bfp = 18.2,
  gender = 'male',
  isFa = true,
  flat = false,
}) {
  const isMale = gender !== 'female'
  const numBmi = Number(bmi) || 24.2
  const numBfp = Number(bfp) || 18.2

  // 1. BMI Scale Normalization (12 to 50 max)
  const MIN_BMI = 12
  const MAX_BMI = Math.max(50, Math.ceil(numBmi / 5) * 5)
  const bmiFraction = (numBmi - MIN_BMI) / (MAX_BMI - MIN_BMI)

  const bmiCategory =
    BMI_CATEGORIES.find(c => numBmi >= c.min && numBmi < c.max) ||
    (numBmi >= 40 ? BMI_CATEGORIES[BMI_CATEGORIES.length - 1] : BMI_CATEGORIES[2])

  // BMI arc segments mapped to the MIN_BMI -> MAX_BMI scale
  const bmiSegments = [
    { startPct: 0.0, endPct: (18.5 - MIN_BMI) / (MAX_BMI - MIN_BMI), color: '#38BDF8', label: 'کم‌وزن' },
    { startPct: (18.5 - MIN_BMI) / (MAX_BMI - MIN_BMI), endPct: (25 - MIN_BMI) / (MAX_BMI - MIN_BMI), color: '#10B981', label: 'وزن سالم' },
    { startPct: (25 - MIN_BMI) / (MAX_BMI - MIN_BMI), endPct: (30 - MIN_BMI) / (MAX_BMI - MIN_BMI), color: '#F59E0B', label: 'اضافه‌وزن' },
    { startPct: (30 - MIN_BMI) / (MAX_BMI - MIN_BMI), endPct: (35 - MIN_BMI) / (MAX_BMI - MIN_BMI), color: '#F97316', label: 'چاقی ۱' },
    { startPct: (35 - MIN_BMI) / (MAX_BMI - MIN_BMI), endPct: (40 - MIN_BMI) / (MAX_BMI - MIN_BMI), color: '#EF4444', label: 'چاقی ۲' },
    { startPct: (40 - MIN_BMI) / (MAX_BMI - MIN_BMI), endPct: 1.0, color: '#B91C1C', label: 'چاقی شدید' },
  ]

  // 2. BFP Scale Normalization (2% to 50% max)
  const MIN_BFP = 2
  const MAX_BFP = Math.max(50, Math.ceil(numBfp / 5) * 5)
  const bfpFraction = (numBfp - MIN_BFP) / (MAX_BFP - MIN_BFP)

  const bfpTable = isMale ? BFP_CATEGORIES_MALE : BFP_CATEGORIES_FEMALE
  const bfpCategory =
    bfpTable.find(c => numBfp >= c.min && numBfp < c.max) || bfpTable[bfpTable.length - 1]

  // BFP arc segments mapped according to gender thresholds
  const bfpCutoffs = isMale
    ? [6, 14, 18, 25] // essential, athlete, fit, average -> high
    : [14, 21, 25, 32] // female thresholds

  const bfpSegments = [
    { startPct: 0.0, endPct: (bfpCutoffs[0] - MIN_BFP) / (MAX_BFP - MIN_BFP), color: '#38BDF8', label: 'ضروری' },
    { startPct: (bfpCutoffs[0] - MIN_BFP) / (MAX_BFP - MIN_BFP), endPct: (bfpCutoffs[1] - MIN_BFP) / (MAX_BFP - MIN_BFP), color: '#0284C7', label: 'ورزشکار' },
    { startPct: (bfpCutoffs[1] - MIN_BFP) / (MAX_BFP - MIN_BFP), endPct: (bfpCutoffs[2] - MIN_BFP) / (MAX_BFP - MIN_BFP), color: '#10B981', label: 'فیت' },
    { startPct: (bfpCutoffs[2] - MIN_BFP) / (MAX_BFP - MIN_BFP), endPct: (bfpCutoffs[3] - MIN_BFP) / (MAX_BFP - MIN_BFP), color: '#F59E0B', label: 'متوسط' },
    { startPct: (bfpCutoffs[3] - MIN_BFP) / (MAX_BFP - MIN_BFP), endPct: 1.0, color: '#EF4444', label: 'بالا' },
  ]

  // 3. BMI Table Rows
  const bmiRows = [
    { id: 'underweight', label: isFa ? 'کمبود وزن' : 'Underweight', range: isFa ? 'کمتر از ۱۸.۵' : '< 18.5', color: '#0EA5E9', active: numBmi < 18.5 },
    { id: 'normal', label: isFa ? 'وزن سالم و نرمال' : 'Normal Weight', range: isFa ? '۱۸.۵ - ۲۴.۹' : '18.5 - 24.9', color: '#10B981', active: numBmi >= 18.5 && numBmi < 25 },
    { id: 'overweight', label: isFa ? 'اضافه‌وزن' : 'Overweight', range: isFa ? '۲۵.۰ - ۲۹.۹' : '25.0 - 29.9', color: '#F59E0B', active: numBmi >= 25 && numBmi < 30 },
    { id: 'obese_1', label: isFa ? 'چاقی درجه ۱' : 'Obese Class 1', range: isFa ? '۳۰.۰ - ۳۴.۹' : '30.0 - 34.9', color: '#F97316', active: numBmi >= 30 && numBmi < 35 },
    { id: 'obese_2', label: isFa ? 'چاقی درجه ۲' : 'Obese Class 2', range: isFa ? '۳۵.۰ - ۳۹.۹' : '35.0 - 39.9', color: '#EF4444', active: numBmi >= 35 && numBmi < 40 },
    { id: 'obese_severe', label: isFa ? 'چاقی مفرط و شدید' : 'Severe Obese', range: isFa ? '۴۰.۰ و بالاتر' : '40.0+', color: '#B91C1C', active: numBmi >= 40 },
  ]

  // 4. BFP Table Rows
  const bfpRows = [
    { id: 'essential', label: isFa ? 'حداقل ضروری بقا' : 'Essential Fat', male: isFa ? '۲٪ - ۵٪' : '2% - 5%', female: isFa ? '۱۰٪ - ۱۳٪' : '10% - 13%', color: '#38BDF8', active: bfpCategory.id === 'essential' },
    { id: 'athlete', label: isFa ? 'ورزشکار و کات' : 'Athletes', male: isFa ? '۶٪ - ۱۳٪' : '6% - 13%', female: isFa ? '۱۴٪ - ۲۰٪' : '14% - 20%', color: '#0284C7', active: bfpCategory.id === 'athlete' },
    { id: 'fit', label: isFa ? 'فیت و متوازن' : 'Fitness', male: isFa ? '۱۴٪ - ۱۷٪' : '14% - 17%', female: isFa ? '۲۱٪ - ۲۴٪' : '21% - 24%', color: '#10B981', active: bfpCategory.id === 'fit' },
    { id: 'average', label: isFa ? 'متوسط و معمولی' : 'Average', male: isFa ? '۱۸٪ - ۲۴٪' : '18% - 24%', female: isFa ? '۲۵٪ - ۳۱٪' : '25% - 31%', color: '#F59E0B', active: bfpCategory.id === 'average' },
    { id: 'high', label: isFa ? 'بالا (اضافه وزن/چاق)' : 'High / Obese', male: isFa ? '۲۵٪ و بالاتر' : '25%+', female: isFa ? '۳۲٪ و بالاتر' : '32%+', color: '#EF4444', active: bfpCategory.id === 'high' },
  ]

  // BMI Table JSX Content
  const bmiTableJsx = (
    <div className="w-full text-[11px] overflow-hidden">
      <div className="grid grid-cols-2 py-1.5 px-2 text-[var(--label-3)] font-black border-b border-[var(--sep)]/60 text-center">
        <span className="text-start">{isFa ? 'دسته‌بندی توده وزنی' : 'Category'}</span>
        <span>{isFa ? 'محدوده BMI' : 'BMI Range'}</span>
      </div>
      <div className="divide-y divide-[var(--sep)]/40 mt-1">
        {bmiRows.map(r => (
          <div
            key={r.id}
            className={`grid grid-cols-2 py-1.5 px-2 items-center text-center transition-all rounded-xl font-medium ${
              r.active ? 'font-black border shadow-2xs' : 'text-[var(--label-2)] hover:bg-[var(--surface-2)]/50'
            }`}
            style={
              r.active
                ? {
                    backgroundColor: `${r.color}15`,
                    color: r.color,
                    borderColor: `${r.color}35`,
                  }
                : undefined
            }
          >
            <span className="text-start flex items-center gap-1.5 truncate">
              {r.active && (
                <span
                  className="w-1.5 h-1.5 rounded-full animate-pulse shrink-0"
                  style={{ backgroundColor: r.color }}
                />
              )}
              <span className="truncate">{r.label}</span>
            </span>
            <span className="font-mono">{r.range}</span>
          </div>
        ))}
      </div>
    </div>
  )

  // BFP Table JSX Content
  const bfpTableJsx = (
    <div className="w-full text-[11px] overflow-hidden">
      <div className="grid grid-cols-3 py-1.5 px-2 text-[var(--label-3)] font-black border-b border-[var(--sep)]/60 text-center">
        <span className="text-start">{isFa ? 'دسته‌بندی فیزیولوژیک' : 'Category'}</span>
        <span>{isFa ? 'مردان' : 'Men'}</span>
        <span>{isFa ? 'زنان' : 'Women'}</span>
      </div>
      <div className="divide-y divide-[var(--sep)]/40 mt-1">
        {bfpRows.map(r => (
          <div
            key={r.id}
            className={`grid grid-cols-3 py-1.5 px-2 items-center text-center transition-all rounded-xl font-medium ${
              r.active ? 'font-black border shadow-2xs' : 'text-[var(--label-2)] hover:bg-[var(--surface-2)]/50'
            }`}
            style={
              r.active
                ? {
                    backgroundColor: `${r.color}15`,
                    color: r.color,
                    borderColor: `${r.color}35`,
                  }
                : undefined
            }
          >
            <span className="text-start flex items-center gap-1.5 truncate">
              {r.active && (
                <span
                  className="w-1.5 h-1.5 rounded-full animate-pulse shrink-0"
                  style={{ backgroundColor: r.color }}
                />
              )}
              <span className="truncate">{r.label}</span>
            </span>
            <span className={`font-mono ${isMale && r.active ? 'font-black underline underline-offset-4' : ''}`}>
              {r.male}
            </span>
            <span className={`font-mono ${!isMale && r.active ? 'font-black underline underline-offset-4' : ''}`}>
              {r.female}
            </span>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className={`w-full grid grid-cols-1 md:grid-cols-2 gap-4 ${flat ? 'mb-0' : 'mb-6'}`}>
      {/* 1. Body Fat Percentage (BFP) Card */}
      <SpeedometerGauge
        title={isFa ? 'درصد چربی بدن (BFP)' : 'Body Fat Percentage (BFP)'}
        valueText={isFa ? `${toPersianDigits(numBfp)}٪` : `${numBfp}%`}
        categoryText={bfpCategory.labelFa}
        categoryColor={bfpCategory.color}
        fraction={bfpFraction}
        segments={bfpSegments}
        minLabel={isFa ? `${toPersianDigits(MIN_BFP)}٪` : `${MIN_BFP}%`}
        maxLabel={isFa ? `${toPersianDigits(MAX_BFP)}٪+` : `${MAX_BFP}%+`}
        infoText={
          isFa
            ? 'نسبت توده بافت چربی ذخیره‌شده به کل وزن بدن. استاندارد سلامت بدنی و تفکیک واقعی عضلات.'
            : 'Total stored fat mass relative to total body weight.'
        }
        tableContent={bfpTableJsx}
        isFa={isFa}
        flat={flat}
      />

      {/* 2. Body Mass Index (BMI) Card */}
      <SpeedometerGauge
        title={isFa ? 'شاخص توده بدنی (BMI)' : 'Body Mass Index (BMI)'}
        valueText={isFa ? toPersianDigits(numBmi) : numBmi}
        categoryText={bmiCategory.labelFa}
        categoryColor={bmiCategory.color}
        fraction={bmiFraction}
        segments={bmiSegments}
        minLabel={isFa ? toPersianDigits(MIN_BMI) : MIN_BMI}
        maxLabel={isFa ? `${toPersianDigits(MAX_BMI)}+` : `${MAX_BMI}+`}
        infoText={
          isFa
            ? 'معیار بالینی نسبت وزن به مجذور قد برای ارزیابی سلامت اسکلتی و مفاصل.'
            : 'Clinical weight-to-height ratio for assessing body mass categories.'
        }
        tableContent={bmiTableJsx}
        isFa={isFa}
        flat={flat}
      />
    </div>
  )
}
