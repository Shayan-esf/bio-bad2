import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export function FocusPager({ entry, setIdx, selectSet }) {
  const isRtl = typeof document !== 'undefined' && document.documentElement?.dir === 'rtl'
  return <footer className="focus-pager">
    <button aria-label={t('Previous set')} disabled={setIdx === 0} onClick={() => selectSet(setIdx - 1)}><Icon name={isRtl ? 'chevronRight' : 'chevronLeft'} /></button>
    <div className="focus-dots">
      {entry.sets.map((row, index) => <button key={index} aria-label={t('Set {0}', index + 1)}
        className={(index === setIdx ? 'active ' : '') + (row.done ? 'done' : '')}
        onClick={() => selectSet(index)} />)}
    </div>
    <button aria-label={t('Next set')} disabled={setIdx === entry.sets.length - 1} onClick={() => selectSet(setIdx + 1)}><Icon name={isRtl ? 'chevronLeft' : 'chevronRight'} /></button>
  </footer>
}
