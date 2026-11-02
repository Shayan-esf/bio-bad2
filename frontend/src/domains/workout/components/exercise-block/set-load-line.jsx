import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'
import { fmtNum, fmtPlate } from '@shared/lib/i18n/format.js'
import { sameLoad, plateDelta } from '../../lib/plates.js'
import { usesBar } from '../../lib/bar.js'

/**
 * The plate line under a set row (or a drop sub-row). The sequence it reads is built by
 * loadSequence (lib/plates.js); this decides when a row's stack is worth repeating and what to
 * say about it. `ctx` carries the render bindings the closure used to read from ExerciseBlock.
 */
export function loadLine(key, ctx) {
  const { loadSeq, dense, S } = ctx
  const at = loadSeq.findIndex(x => x.key === key)
  const L = at >= 0 ? loadSeq[at].load : null
  if (!L) return null
  let p = at - 1
  while (p >= 0 && !loadSeq[p].load) p--
  const prev = p >= 0 ? loadSeq[p].load : null
  if (prev && sameLoad(prev, L)) return null
  // "+" between plates: "45 + 5 per side" reads as a sum, a dot did not (Boris, 2026-09-13).
  const stack = L.plates.map(w => fmtPlate(w)).join(' + ')
  const text = L.barOnly ? t('Bar only')
    : L.kind === 'pairs' ? t('{0} per side', stack || '–') : t('Load {0}', stack || '–')
  const d = prev && !dense ? plateDelta(prev.plates, L.plates) : null
  const moves = d ? [...d.strip.map(w => '−' + fmtPlate(w)), ...d.add.map(w => '+' + fmtPlate(w))] : []
  return <div className="plateline">
    <Icon name="plate" />
    <span>{text}{L.missing > 0 && <> · <span className="short">{t('{0} short', fmtPlate(L.missing) + ' ' + S.unit)}</span></>}</span>
    {moves.length > 0 && <span className="moves">{moves.join(' ')}</span>}
  </div>
}

// The word for this exercise's bar in the ⋯ menu's Plate-loading row.
export function loadSummaryText({ ex, loadKind, base, S }) {
  // Only a bar is named as one: a plate-loaded machine set to per side with its own weight is
  // not a "Bar 50 lb".
  return loadKind === 'none' ? t('Off')
    : loadKind === 'single' ? t('Single stack')
      : !usesBar(ex) ? t('Per side')
        : base > 0 ? t('Bar {0}', fmtNum(base) + ' ' + S.unit) : t('No bar')
}
