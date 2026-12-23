import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import './equipment-artwork.css'

export const BODY_GROUPS = [
  { id: 'upper', fa: 'بالاتنه', en: 'Upper body', items: ['chest', 'back', 'shoulders', 'neck', 'upper arms', 'lower arms', 'forearms'] },
  { id: 'lower', fa: 'پایین‌تنه و میان‌تنه', en: 'Lower body & core', items: ['waist', 'upper legs', 'lower legs'] },
  { id: 'whole', fa: 'تمام بدن و هوازی', en: 'Full body & cardio', items: ['full body', 'cardio'] },
]

export const CATEGORY_GROUPS = [
  { id: 'strength', fa: 'قدرت و توان', en: 'Strength & power', items: ['strength', 'calisthenics', 'olympic', 'plyometrics', 'isometric'] },
  { id: 'movement', fa: 'تحرک و انعطاف', en: 'Mobility & flexibility', items: ['stretching', 'mobility', 'yoga', 'pilates', 'rehab'] },
  { id: 'conditioning', fa: 'هوازی و رزمی', en: 'Cardio & combat', items: ['cardio', 'combat'] },
]

const art = {
  back: [0, 0], chest: [0, 1], shoulders: [0, 2], neck: [0, 3],
  'upper arms': [0, 4], 'lower arms': [0, 5], forearms: [1, 5],
  waist: [1, 0], 'upper legs': [1, 1], 'lower legs': [1, 2], 'full body': [1, 3], cardio: [1, 4],
}
const categoryArt = {
  strength: [2, 0], calisthenics: [2, 1], olympic: [2, 2], plyometrics: [2, 3],
  isometric: [2, 4], cardio: [2, 5], stretching: [3, 0], mobility: [3, 1],
  yoga: [3, 2], pilates: [3, 3], combat: [3, 4], rehab: [3, 5],
}

export default function FilterChoiceGroups({ values, groups, selected, counts, onToggle, isFa, category = false }) {
  const known = new Set(groups.flatMap(group => group.items))
  const others = values.filter(value => !known.has(value))
  const sections = others.length ? [...groups, { id: 'other', fa: 'سایر', en: 'Other', items: others }] : groups
  const labels = values.map(value => t(value))
  return <div className="filter-items-list">
    {sections.map(group => {
      const items = group.items.filter(value => values.includes(value))
      if (!items.length) return null
      return <section className="filter-group" key={group.id}>
        <div className="filter-group-header">
          <h4 className="filter-group-title m-0">{isFa ? group.fa : group.en}</h4>
          <span className="filter-group-count">{fmtNum(items.length)}</span>
        </div>
        <div className="filter-group-items">
          {items.map(value => {
            const active = selected.has(value)
            const picture = (category ? categoryArt : art)[value]
            return <button type="button" key={value} className={`filter-item-row ${active ? 'selected' : ''}`}
              onClick={() => onToggle(value)} aria-pressed={active}>
              <span className="filter-item-thumb">
                {picture ? <span className="filter-equipment-art" aria-hidden="true" style={{
                  backgroundImage: `url("${import.meta.env.BASE_URL}img/exercise-equipment/filter-${picture[0]}.webp")`,
                  backgroundPosition: `${(picture[1] % 3) * 50}% ${Math.floor(picture[1] / 3) * 100}%`,
                }} /> : <Icon name="figureStrength" />}
              </span>
              <span className="filter-item-content">
                <span className="filter-item-name">{t(value)}</span>
                {isFa && labels.filter(label => label === t(value)).length > 1 &&
                  <span className="filter-item-sub block" dir="ltr">{value}</span>}
              </span>
              {counts[value] > 0 && <span className="filter-item-count">{fmtNum(counts[value])}</span>}
              <span className={`filter-checkbox ${active ? 'checked' : ''}`} aria-hidden="true">
                {active && <Icon name="check" />}
              </span>
            </button>
          })}
        </div>
      </section>
    })}
  </div>
}
