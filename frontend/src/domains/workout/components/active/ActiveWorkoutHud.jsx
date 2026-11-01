import Elapsed from '@shared/ui/Elapsed.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'

// The pinned session header: name, clock, set counter, the options menu and Finish. In list mode
// it sticks, so the session reads under it anywhere in a long stack, and the chips ride along.
export default function ActiveWorkoutHud({ A, editing, done, total, listMode, chipRow, hdrRef, onExit, onFinish, onOpenMenu }) {
  return <div className={'whdr' + (listMode ? ' stick' : '')} ref={hdrRef}>
    {/* ⌄ leaves the screen and keeps the session running (the tab bar's Resume brings it back);
        in the editor of a saved workout it is the ✕ that closes the editor. Discard is in the ⋯
        menu now, and Finish is a labelled pill rather than a check that looked like a set tick: it
        opens the Finish sheet (Finish and save, Discard), the editor's Save saves at once. */}
    <div className="hdr whdr-bar">
      {editing
        ? <button className="iconbtn" aria-label={t('Close editor')} title={t('Close editor')} onClick={onExit}><Icon name="xmark" /></button>
        : <button className="iconbtn" aria-label={t('Minimize')} title={t('Minimize')} onClick={onExit}><Icon name="chevronDown" /></button>}
      <div className="whdr-mid">
        <div className="whdr-name" title={A.name}>{A.name}</div>
        <div className="sub">
          <div className="whdr-meta-capsule">
            {(A.backfill || editing) ? (
              <span>{fmtDate(A.d, true)}</span>
            ) : (
              <span className="whdr-timer-tag">
                <span className="whdr-pulse-dot" aria-hidden="true" />
                <Elapsed start={A.start} />
              </span>
            )}
            <span className="whdr-sep" aria-hidden="true">·</span>
            <span className="whdr-sets-tag">
              {t('{0} sets', done + '/' + total)}
            </span>
          </div>
        </div>
      </div>
      <div className="whdr-actions">
        <button className="iconbtn" aria-label={t('Workout options')} title={t('Workout options')} onClick={onOpenMenu}><Icon name="more" /></button>
        <button className="btn primary pill whdr-finish" aria-label={editing ? t('Save changes') : undefined}
          onClick={onFinish}>{editing ? t('Save') : t('Finish')}</button>
      </div>
    </div>
    <div className="wprog"><i style={{ width: (total ? done / total * 100 : 0) + '%' }} /></div>
    {/* In the list the chips ride in the pinned header, so any exercise is one tap away from
        anywhere in a long stack. */}
    {listMode && chipRow}
  </div>
}
