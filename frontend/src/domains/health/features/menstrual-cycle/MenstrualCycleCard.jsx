import { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { HealthCardHeader, HealthCardShell } from '../../components/HealthCardPrimitives.jsx'
import CycleGarden from './CycleGarden.jsx'
import './cycle-garden.css'
import {
  calculateCyclePhase,
  cycleCardFor,
  loadWomensLocalState,
  womensAsset,
  WOMENS_CYCLE_SYNC_EVENT,
} from '../../lib/womens/womens-model.js'

export default function MenstrualCycleCard({
  currentDay,
  cycleLength,
  periodLength,
  phase,
  fallback,
  hasData,
  syncWithStore = false,
  onClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [storeState, setStoreState] = useState(() => (syncWithStore ? loadWomensLocalState() : null))

  useEffect(() => {
    if (!syncWithStore) return
    const refresh = () => setStoreState(loadWomensLocalState())
    refresh()
    window.addEventListener(WOMENS_CYCLE_SYNC_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(WOMENS_CYCLE_SYNC_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [syncWithStore])

  const local = syncWithStore ? storeState : null
  const day = Number(
    currentDay === undefined ? local?.today ?? local?.day ?? fallback?.currentDay : currentDay
  )
  const length = Math.round(Number(cycleLength ?? local?.cycleLength ?? fallback?.cycleLength)) || 28
  const period = Math.round(Number(periodLength ?? local?.periodLength ?? fallback?.periodLength)) || 5
  const available = hasData !== false && Number.isInteger(day) && day > 0 && length > 0
  const estimated = calculateCyclePhase(day, length)
  const inferredPhase = day <= period ? 'period' : estimated === 'period' ? 'follicular' : estimated
  const state = available
    ? cycleCardFor(day, {
        cycleLength: length,
        periodLength: period,
        phase: phase || inferredPhase,
        logs: local?.logs,
      })
    : null
  const logged = state?.tags.filter((tag) => tag.logged) ?? []
  const fmt = (n) => (isFa ? toPersianDigits(String(n)) : String(n))
  const over = day > length
  const scene = !over && state ? state.phase : 'neutral'
  const phaseLabel = over ? null : isFa ? state?.ringTitle : state?.phaseObj.titleEn
  const periodNow = state?.phase === 'period'
  const note = over
    ? isFa
      ? 'زمان پیش‌بینی‌شده گذشته'
      : 'Past the estimated date'
    : isFa
    ? periodNow
      ? day >= period
        ? 'روز آخر پریود'
        : state.ringNote + ' تا پایان پریود'
      : state?.ringNote
    : periodNow
    ? Math.max(1, period - day + 1) + ' days left in period'
    : length - day + 1 + ' days until next cycle'

  return (
    <HealthCardShell
      variant="cycle"
      toneClass="pink"
      dataTone="pink"
      onClick={onClick}
      className={`cycle-landscape cycle-scene-${scene}`}
    >
      <HealthCardHeader
        title={isFa ? 'سلامت بانوان' : "Women's Health"}
        tone="pink"
        iconNode={<img src={womensAsset('women-lotus.svg')} alt="" width="25" height="25" />}
        openLabel={isFa ? 'مشاهده جزئیات چرخه' : 'View cycle details'}
        onOpen={onClick}
      />
      {available ? (
        <div className="cycle-today">
          <div>
            {isFa ? 'روز ' : 'Day '}
            <strong>{fmt(day)}</strong>
            {isFa ? ' چرخه' : ''}
          </div>
          {phaseLabel && (
            <div className="cycle-phase">
              <small>{isFa ? 'مرحلهٔ احتمالی' : 'Estimated phase'}</small>
              <b>{phaseLabel}</b>
            </div>
          )}
        </div>
      ) : (
        <div className="cycle-invite">
          {isFa ? 'اولین روز آخرین دوره‌ات را ثبت کن' : 'Log the first day of your last period'}
        </div>
      )}
      <CycleGarden
        phase={scene}
        day={available && !over ? day : null}
        length={length}
        label={isFa ? 'روز ' + fmt(day) + ' از ' + fmt(length) : 'Day ' + day + ' of ' + length}
      />
      <div className="cycle-garden-footer">
        {available ? (
          <>
            <div className="cycle-summary">
              <strong>{note}</strong>
              <span>{isFa ? 'چرخهٔ ' + fmt(length) + ' روزه' : length + '-day cycle'}</span>
            </div>
            {logged.length > 0 && (
              <div className="cycle-journal">
                <b>{isFa ? 'ثبت امروز' : 'Logged today'}</b>
                {logged.map((tag) => (
                  <span key={tag.text}>
                    {tag.asset ? (
                      <img src={tag.asset} alt="" width="16" height="16" />
                    ) : (
                      <Icon name={tag.icon || 'activity'} size={14} />
                    )}
                    {tag.text}
                  </span>
                ))}
              </div>
            )}
          </>
        ) : (
          <strong>{isFa ? 'برای ثبت شروع دوره ضربه بزنید' : 'Tap to log cycle start'}</strong>
        )}
      </div>
    </HealthCardShell>
  )
}
