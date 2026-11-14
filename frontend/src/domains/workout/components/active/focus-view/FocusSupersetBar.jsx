import { exOr } from '@domains/exercises/lib/exercises.js'
import { exerciseNameFor, t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'

export function FocusSupersetBar({ S, unit, entryIdx, setIdx, sequence, sequenceIdx, selectSequence, onUnpair }) {
  const isRtl = typeof document !== 'undefined' && document.documentElement?.dir === 'rtl'
  return <div className="focus-superset-inline">
    <Icon name="reset" />
    <strong>{t('Superset:')} {unit.map(index => exerciseNameFor(exOr(S.active.entries[index].id))).join(' + ')}</strong>
    <span>{t('Round {0}', setIdx + 1)} · {t('Exercise {0} of {1}', unit.indexOf(entryIdx) + 1, unit.length)}</span>
    <Button size="xs" variant="ghost" icon="link" aria-label={t('Unpair')} onClick={onUnpair}>{t('Unpair')}</Button>
    <div className="focus-superset-nav">
      <button aria-label={t('Previous superset set')} disabled={sequenceIdx <= 0} onClick={() => selectSequence(sequenceIdx - 1)}><Icon name={isRtl ? 'chevronRight' : 'chevronLeft'} /></button>
      <button aria-label={t('Next superset set')} disabled={sequenceIdx < 0 || sequenceIdx >= sequence.length - 1} onClick={() => selectSequence(sequenceIdx + 1)}><Icon name={isRtl ? 'chevronLeft' : 'chevronRight'} /></button>
    </div>
  </div>
}
