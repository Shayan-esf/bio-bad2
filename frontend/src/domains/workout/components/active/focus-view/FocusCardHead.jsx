import { exerciseNameFor, t } from '@shared/lib/i18n/i18n.js'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { isFailureSet, isSideSet, isWarmupRow } from '@domains/workout/lib/workout-model.js'
import { exerciseDetailSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'

export function FocusCardHeader({ ex, set, openExerciseMenu, openVision }) {
  return <header className="focus-card-header">
    <h2>{exerciseNameFor(ex)}</h2>
    <button
      className="iconbtn vision-cam-btn"
      aria-label={t('مربی هوشمند با دوربین')}
      title={t('شمارش و بررسی هوشمند تکنیک با دوربین')}
      onClick={openVision}
    >
      <Icon name="camera" />
    </button>
    <button className="iconbtn" aria-label={t('Details')} onClick={() => exerciseDetailSheet(ex)}><Icon name="info" /></button>
    {isWarmupRow(set) && <span className="focus-warmup" aria-label={t('Warm-up')}>🔥</span>}
    {isFailureSet(set) && <span className="focus-failure" role="img" aria-label={t('Taken to failure')}>{t('F')}</span>}
    <button className="iconbtn" aria-label={t('More')} onClick={openExerciseMenu}><Icon name="more" /></button>
  </header>
}

export function FocusContext({ mode, ex, set, entry, last, pinnedNote, guidance, onProgressionSettings }) {
  return <div className="focus-context">
    <div className="focus-tags">
      {mode === 'cardio' && <span className="tag acc">{t('Cardio')}</span>}
      {isSideSet(set) && <span className="tag acc">{t('Per side')}</span>}
      {(ex.tg || ex.bp) && <span className="tag">{t(ex.tg || ex.bp)}</span>}
      {ex.eq && <span className="tag">{t(ex.eq)}</span>}
    </div>
    {entry.target?.note && <div className="focus-note">{entry.target.note}</div>}
    {pinnedNote && <div className="focus-note pinned"><Icon name="flag" />{t('From {0}:', fmtDate(pinnedNote.d, true))} {pinnedNote.note}</div>}
    {entry.note && <div className="focus-note">{entry.note}</div>}
    {last && <div className="focus-last">{t('Last time')} · {fmtDate(last.d)}</div>}
    {guidance && <button className="focus-guidance" onClick={onProgressionSettings}><Icon name="lightbulb" />{t(guidance.policyLabel)}</button>}
  </div>
}
