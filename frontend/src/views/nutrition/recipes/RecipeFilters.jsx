import { useState } from 'react'
import { Icon } from '@shared/ui'
import { allergens, RecipeDialog } from './RecipeUI.jsx'

const diets = { high_protein: 'پرپروتئین', low_carb: 'کم‌کربوهیدرات', vegetarian: 'گیاهی', vegan: 'وگان' }
const commonFoods = ['مرغ', 'تخم مرغ', 'برنج', 'عدس', 'قارچ', 'اسفناج', 'ماست', 'موز', 'سیب زمینی', 'بادمجان']
const times = { 20: 'تا ۲۰ دقیقه', 40: 'تا ۴۰ دقیقه', 60: 'تا ۱ ساعت' }

export const defaultFilters = { maxMinutes: '', dietTag: '', hasSteps: false, excludeAllergens: [], includeIngredients: [] }

function toggle(list, value) {
  return list.includes(value) ? list.filter(item => item !== value) : [...list, value]
}

export function activeFilters(filters) {
  return [
    ...['dietTag', 'maxMinutes', 'hasSteps'].filter(key => filters[key]).map(key => ({
      label: key === 'hasSteps' ? 'دارای مراحل پخت' : diets[filters[key]] || times[filters[key]],
      change: { [key]: defaultFilters[key] },
    })),
    ...filters.includeIngredients.map(item => ({
      label: item, change: { includeIngredients: toggle(filters.includeIngredients, item) },
    })),
    ...filters.excludeAllergens.map(item => ({
      label: 'بدون ' + allergens[item], change: { excludeAllergens: toggle(filters.excludeAllergens, item) },
    })),
  ]
}

export default function RecipeFilters({ filters, onApply, onClose }) {
  const [draft, setDraft] = useState(filters)
  const [food, setFood] = useState('')
  const patch = change => setDraft(current => ({ ...current, ...change }))
  const items = draft.includeIngredients
  const typed = food.trim().replace(/[,،]/g, ' ')
  const withTyped = typed && !items.includes(typed) ? [...items, typed] : items
  const group = (name, options, multiple = false) => (
    <div className="rc-options">
      {Object.entries(options).map(([value, label]) => {
        const active = multiple ? draft[name].includes(value) : draft[name] === value
        return (
          <button key={value} type="button" aria-pressed={active}
            onClick={() => patch({ [name]: multiple ? toggle(draft[name], value) : active ? '' : value })}>
            {active && <Icon name="check" size={15} />}{label}
          </button>
        )
      })}
    </div>
  )
  return (
    <RecipeDialog title="فیلتر دستورها" onClose={onClose}>
      <div className="rc-filter-body">
        <h3>زمان آماده‌سازی و پخت</h3>
        {group('maxMinutes', times)}
        <h3>مواد موجود در خانه</h3>
        <form className="rc-search" onSubmit={e => {
          e.preventDefault()
          patch({ includeIngredients: withTyped })
          setFood('')
        }}>
          <input value={food} onChange={e => setFood(e.target.value)} aria-label="مادهٔ اولیه" placeholder="مثلاً گوجه یا بادمجان" maxLength={50} />
          <button type="submit" disabled={!typed} aria-label="افزودن مادهٔ اولیه"><Icon name="plus" size={20} /></button>
        </form>
        {group('includeIngredients', Object.fromEntries([...new Set([...commonFoods, ...items])].map(item => [item, item])), true)}
        <h3>نوع رژیم</h3>
        {group('dietTag', diets)}
        <h3>حذف مواد حساسیت‌زا</h3>
        {group('excludeAllergens', allergens, true)}
        <p>فیلتر بر اساس برچسب‌های ثبت‌شده است. مواد اولیه را هم بررسی کنید.</p>
        <label className="rc-check-label">
          <input type="checkbox" checked={draft.hasSteps} onChange={e => patch({ hasSteps: e.target.checked })} />
          فقط دستورهای دارای مراحل پخت
        </label>
      </div>
      <footer>
        <button className="rc-primary" onClick={() => onApply({ ...draft, includeIngredients: withTyped })}>نمایش نتیجه‌ها</button>
        <button className="rc-secondary" onClick={() => { setDraft(defaultFilters); setFood('') }}>پاک کردن</button>
      </footer>
    </RecipeDialog>
  )
}
