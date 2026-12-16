import { useRef, useState } from 'react'
import { Icon } from '@shared/ui'
import { toFaNum as fa } from '@domains/nutrition/features/calories/calorie-data.js'
import { DAILY_MICRONUTRIENT_TARGETS } from '@domains/nutrition/features/calories/calorie-model.js'
import PortionSheetMicronutrients from '@domains/nutrition/flows/portion-sheet/PortionSheetMicronutrients.jsx'
import { allergens } from './RecipeUI.jsx'

const minerals = new Set(['iron', 'zinc', 'calcium', 'magnesium', 'potassium'])
const nutrients = [
  ['kcal', 'انرژی', 'کالری'], ['protein', 'پروتئین'], ['carbs', 'کربوهیدرات'],
  ['fat', 'چربی'], ['fiber', 'فیبر'], ['sugar', 'قند'],
  ['sodium', 'سدیم', 'میلی‌گرم'], ['cholesterol', 'کلسترول', 'میلی‌گرم'],
]

const nutrientBounds = {
  // [lowMax, medMax, higherIsBetter]
  serving: {
    kcal: [350, 600, false],
    protein: [10, 20, true],
    carbs: [30, 65, false],
    fat: [12, 22, false],
    fiber: [3, 6, true],
    sugar: [8, 18, false],
    sodium: [400, 800, false],
    cholesterol: [75, 150, false],
  },
  per100: {
    kcal: [120, 250, false],
    protein: [6, 12, true],
    carbs: [15, 35, false],
    fat: [5, 17.5, false],
    fiber: [3, 6, true],
    sugar: [5, 15, false],
    sodium: [120, 600, false],
    cholesterol: [40, 100, false],
  },
}

function nutrientState(key, value, per100) {
  if (value == null || !Number.isFinite(value)) return 'neutral'
  const rule = nutrientBounds[per100 ? 'per100' : 'serving'][key]
  if (!rule) return 'neutral'
  const [low, med, higherIsBetter] = rule
  if (higherIsBetter) return value >= med ? 'good' : value >= low ? 'medium' : 'neutral'
  return value <= low ? 'good' : value <= med ? 'medium' : 'high'
}

function Nutrition({ recipe, scaled }) {
  const [per100, setPer100] = useState(false)
  const values = per100 ? recipe.nutrition.per100g : scaled.nutrition
  const coverage = recipe.micronutrientCoverage
  const chips = DAILY_MICRONUTRIENT_TARGETS.map(({ key, labelFa, unitFa, target }) => ({
    key, labelFa, target, unit: unitFa, value: values.micronutrients?.[key],
    group: minerals.has(key) ? 'mineral' : 'vitamin',
  })).filter(chip => chip.value != null)
  return (
    <div className="rd-nutrition">
      <div className="rd-basis" role="group" aria-label="مبنای ارزش غذایی">
        <button type="button" aria-pressed={!per100} onClick={() => setPer100(false)}>
          سهم من ({fa(scaled.yieldGrams)} گرم)
        </button>
        <button type="button" aria-pressed={per100} onClick={() => setPer100(true)}>هر ۱۰۰ گرم</button>
      </div>
      <dl className="rd-table">
        {nutrients.map(([key, label, unit = 'گرم']) => {
          const val = values[key]
          const state = nutrientState(key, val, per100)
          return (
            <div key={key}>
              <dt>{label}</dt>
              <dd data-state={state}>{val == null ? 'ثبت نشده' : fa(val) + ' ' + unit}</dd>
            </div>
          )
        })}
      </dl>
      <PortionSheetMicronutrients microChips={chips} />
      {coverage?.coveredIngredients < coverage?.totalIngredients && (
        <p className="rd-note">
          اطلاعات ریزمغذی‌ها برای {fa(coverage.coveredIngredients)} از {fa(coverage.totalIngredients)} مادهٔ اولیه موجود است.
        </p>
      )}
    </div>
  )
}

function Checklist({ items, steps = false, onCompleteAction }) {
  const [checked, setChecked] = useState(new Set())
  function toggle(index) {
    const next = new Set(checked)
    if (next.has(index)) next.delete(index)
    else next.add(index)
    setChecked(next)
  }
  const allDone = items.length > 0 && checked.size === items.length
  const current = steps ? items.findIndex((_, index) => !checked.has(index)) : -1
  return (
    <>
      <div className="rd-progress" data-complete={allDone ? 'true' : undefined}>
        <span role="status" className="rd-progress-text">
          {allDone && <Icon name="checkCircle" size={16} />}
          {allDone
            ? (steps ? 'همهٔ مراحل انجام شد' : 'همهٔ مواد آماده شد')
            : `${fa(checked.size)} از ${fa(items.length)} ${steps ? 'مرحله انجام شد' : 'ماده آماده شد'}`}
        </span>
        <progress aria-label={steps ? 'پیشرفت پخت' : 'آماده‌سازی مواد'} value={checked.size} max={items.length} />
        {allDone && onCompleteAction ? (
          <button type="button" className="rd-next-step" onClick={onCompleteAction}>شروع پخت</button>
        ) : checked.size > 0 && (
          <button type="button" onClick={() => setChecked(new Set())}>از نو</button>
        )}
      </div>
      <ol className={steps ? 'rd-checks rd-steps' : 'rd-checks'}>
        {items.map((item, index) => {
          const done = checked.has(index)
          return (
            <li key={index}>
              <button type="button" aria-pressed={done} aria-current={current === index ? 'step' : undefined}
                onClick={() => toggle(index)}>
                <span className="rd-mark">{done ? <Icon name="check" size={17} /> : steps && fa(index + 1)}</span>
                {steps ? <span>{item}</span> : (
                  <>
                    <span>{item.nameFa}{item.noteFa && <small>{item.noteFa}</small>}</span>
                    <strong>{fa(item.grams)} گرم</strong>
                  </>
                )}
              </button>
            </li>
          )
        })}
      </ol>
    </>
  )
}

export default function RecipeSections({ recipe, scaled }) {
  const [active, setActive] = useState('ingredients')
  const bar = useRef(null)
  const tabs = [
    ['ingredients', 'مواد لازم', scaled.ingredients.length],
    ['steps', 'دستور پخت', recipe.stepsFa?.length || 0],
    ['nutrition', 'ارزش غذایی', 0],
  ].filter(([id]) => id !== 'steps' || recipe.stepsFa?.length)
  function select(id) {
    if (active === id) return
    const element = bar.current
    // When the tabs are pinned, start the next section at its first row.
    if (element.getBoundingClientRect().top <= parseFloat(getComputedStyle(element).top) + 1) {
      element.scrollIntoView({ block: 'start' })
    }
    setActive(id)
  }
  function handleKey(event, index) {
    const next = { ArrowLeft: index + 1, ArrowRight: index - 1, Home: 0, End: tabs.length - 1 }[event.key]
    if (next == null) return
    event.preventDefault()
    const target = (next + tabs.length) % tabs.length
    bar.current.children[target].focus({ preventScroll: true })
    select(tabs[target][0])
  }
  const warnings = recipe.allergens?.map(key => allergens[key] || key)
  return (
    <section className="rd-sections">
      <div className="rd-tabs" role="tablist" aria-label="بخش‌های دستور پخت" ref={bar}>
        {tabs.map(([id, label, count], i) => (
          <button key={id} type="button" role="tab" id={'rd-tab-' + id} aria-controls={'rd-' + id}
            tabIndex={active === id ? 0 : -1} aria-selected={active === id}
            onKeyDown={event => handleKey(event, i)} onClick={() => select(id)}>
            <span>{label}</span>
            {count > 0 && <span className="rd-tab-count">{fa(count)}</span>}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="rd-ingredients" aria-labelledby="rd-tab-ingredients" hidden={active !== 'ingredients'}>
        {!!warnings?.length && (
          <div className="rd-allergen" role="note">
            <Icon name="warning" size={16} />
            <span><b>مواد حساسیت‌زا:</b> {warnings.join('، ')}</span>
          </div>
        )}
        <Checklist
          items={scaled.ingredients}
          onCompleteAction={recipe.stepsFa?.length ? () => select('steps') : undefined}
        />
        {!!recipe.seasoningsFa?.length && (
          <div className="rd-seasonings">
            <Icon name="sparkles" size={15} />
            <span><b>ادویه و چاشنی:</b> {recipe.seasoningsFa.join('، ')}</span>
          </div>
        )}
      </div>
      {!!recipe.stepsFa?.length && (
        <div role="tabpanel" id="rd-steps" aria-labelledby="rd-tab-steps" hidden={active !== 'steps'}>
          {(recipe.prepMinutes > 0 || recipe.cookMinutes > 0) && (
            <div className="rd-times">
              {recipe.prepMinutes > 0 && <span><Icon name="clock" size={15} />آماده‌سازی {fa(recipe.prepMinutes)} دقیقه</span>}
              {recipe.cookMinutes > 0 && <span><Icon name="flame" size={15} />پخت {fa(recipe.cookMinutes)} دقیقه</span>}
            </div>
          )}
          <Checklist items={recipe.stepsFa} steps />
        </div>
      )}
      <div role="tabpanel" id="rd-nutrition" aria-labelledby="rd-tab-nutrition" hidden={active !== 'nutrition'}>
        {active === 'nutrition' && <Nutrition recipe={recipe} scaled={scaled} />}
      </div>
    </section>
  )
}
