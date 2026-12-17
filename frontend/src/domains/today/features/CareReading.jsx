import { useId } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const icons = {
  glass: ['#51defa', '#1777e6', <><path d="M5 4h22l-3 23q0 2-3 2H11q-3 0-3-2Z" opacity=".38"/><path d="M8 13q4-3 8 0t8 0l-2 13H10Z"/><path d="m11 8 1 12" stroke="white" strokeWidth="2" opacity=".8"/></>],
  pace: ['#45e0ae', '#00967f', <path d="M18 1 4 18h10l-2 13 16-19H17Z"/>],
  log: ['#aaa1ff', '#6851dc', <><rect x="5" y="4" width="22" height="26" rx="5"/><rect x="11" y="1" width="10" height="6" rx="3"/><path d="m10 17 4 4 8-9" fill="none" stroke="white" strokeWidth="3"/></>],
  bean: ['#e6ad70', '#924626', <g transform="rotate(34 16 16)"><ellipse cx="16" cy="16" rx="11" ry="15"/><path d="M17 2c-10 14 8 14-2 28" fill="none" stroke="white" strokeWidth="2.5" opacity=".8"/></g>],
  clock: ['#ffc659', '#ed7924', <><circle cx="16" cy="16" r="14"/><path d="M16 7v10l6 3" stroke="white" strokeWidth="3" fill="none"/></>],
  moon: ['#ad9afa', '#6253da', <path d="M15 2a14 14 0 1 0 15 19A14 14 0 0 1 15 2Zm9 0 1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5Z"/>],
  hourglass: ['#ffc355', '#ed7221', <><path d="M5 2h22v3H5Zm0 25h22v3H5ZM8 6h16c0 6-5 7-5 10s5 4 5 10H8c0-6 5-7 5-10S8 12 8 6"/><path d="m12 10 4 4 4-4Zm0 14 4-4 4 4Z" fill="white"/></>],
  cycle: ['#57ccff', '#4063e2', <path d="M3 14A13 13 0 0 1 25 7l4-4v11H18l4-4a9 9 0 0 0-15 4Zm26 4A13 13 0 0 1 7 25l-4 4V18h11l-4 4a9 9 0 0 0 15-4Z"/>],
  flag: ['#53dfab', '#059773', <><path d="M6 3q6-4 12 0t11 0v15q-5 4-11 0T6 18Z"/><path stroke="currentColor" strokeWidth="3" d="M6 4v25"/></>],
}

export function CareSymbol({ name }) {
  const id = useId()
  const [light, deep, shape] = icons[name]
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true" strokeLinecap="round"
      style={{ color: deep }} fill={`url(#${id})`}>
      <defs>
        <linearGradient id={id} x2=".65" y2="1">
          <stop stopColor={light} /><stop offset="1" stopColor={deep} />
        </linearGradient>
      </defs>
      {shape}
    </svg>
  )
}

export default function CareReading({ kind, isFa, progress, label, value, unit, caption, children }) {
  const id = useId()
  const pct = Math.min(100, Math.max(0, Math.round(progress || 0)))
  return (
    <div className={`care-reading care-${kind}`}>
      <div className="care-reading-copy">
        <strong className="care-reading-value">
          <bdi dir="ltr">{value}</bdi>
          {unit && <small>{unit}</small>}
        </strong>
        {label && <span className="care-reading-label">{label}</span>}
        {caption && <span className="care-reading-caption">{caption}</span>}
      </div>
      <div className="care-gauge" role="progressbar" aria-valuenow={pct} aria-label={label || caption}>
        <svg viewBox="0 0 112 112" aria-hidden="true" fill="none">
          <defs>
            <linearGradient id={id} x2=".85" y2="1">
              <stop stopColor="var(--light)" /><stop offset="1" stopColor="var(--deep)" />
            </linearGradient>
          </defs>
          <g transform="rotate(120 56 56)" strokeLinecap="round" strokeWidth="8">
            <path d="M103 56A47 47 0 1 1 79.5 15.297" stroke="var(--deep)" opacity=".16" />
            {pct > 0 && <path d="M103 56A47 47 0 1 1 79.5 15.297" pathLength="100"
              strokeDasharray="100" strokeDashoffset={100 - pct} stroke={`url(#${id})`} />}
          </g>
        </svg>
        <div className="care-gauge-art" aria-hidden="true">{children}</div>
        <b dir="ltr">{isFa ? `${toPersianDigits(pct)}٪` : `${pct}%`}</b>
      </div>
    </div>
  )
}
