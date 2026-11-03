import { Button } from '@shared/ui/controls.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

export function WorkoutReportActions({ st, onEdit, onRepeat, onChangeDate, onChangeDuration, onSaveAsRoutine, onShare, onCopy, onExportFit, onDelete }) {
  return <>
    {st.active && <p className="small muted" style={{ margin: '6px 0 10px' }}>{t('Finish the current workout first.')}</p>}

    {/* 5. Primary Actions */}
    <div className="wd-primary-actions mt-4">
      <Button
        className="wd-action-btn-secondary"
        icon="pencil"
        disabled={!!st.active}
        onClick={onEdit}
      >
        {t('Edit workout')}
      </Button>

      <Button
        className="wd-action-btn-primary"
        icon="reset"
        disabled={!!st.active}
        onClick={onRepeat}
      >
        {t('Repeat today')}
      </Button>
    </div>

    {/* 6. Tools Grid */}
    <div className="wd-tools-grid">
      <Button
        icon="calendar"
        onClick={onChangeDate}
      >
        {t('Change date & time')}
      </Button>

      <Button
        icon="stopwatch"
        onClick={onChangeDuration}
      >
        {t('Change duration')}
      </Button>

      <Button
        icon="folder"
        onClick={onSaveAsRoutine}
      >
        {t('Save as routine')}
      </Button>

      <Button icon="share" onClick={onShare}>{t('Share as image')}</Button>
      <Button icon="copy" onClick={onCopy}>{t('Copy as text')}</Button>
      <Button icon="download" onClick={onExportFit}>{t('Export as .fit file')}</Button>
    </div>

    {/* 7. Delete Action */}
    <div className="wd-delete-wrap">
      <Button
        variant="danger"
        icon="trash"
        onClick={onDelete}
      >
        {t('Delete workout')}
      </Button>
    </div>
  </>
}
