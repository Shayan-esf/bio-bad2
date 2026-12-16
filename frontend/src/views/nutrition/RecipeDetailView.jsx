import { useEffect, useId, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toDecimal } from '@shared/lib/validation/fields.js'
import { Icon } from '@shared/ui'
import { toFaNum as fa } from '@domains/nutrition/features/calories/calorie-data.js'
import { scaleRecipe } from '@server/modules/recipes/engine.js'
import { RecipeDialog, RecipeImage, RecipeStatus, SaveButton, useRecipeFavorites } from './recipes/RecipeUI.jsx'
import RecipeSections from './recipes/RecipeSections.jsx'
import './recipes/recipe-detail.css'

const difficulty = { easy: 'آسان', medium: 'متوسط', hard: 'سخت' }
const meals = { breakfast: 'صبحانه', lunch: 'ناهار', dinner: 'شام', snack: 'میان‌وعده' }
const modes = {
  servings: { label: 'تعداد پرس', step: 0.5 },
  targetKcal: { label: 'کالری هدف', step: 50, key: 'kcal' },
  targetProtein: { label: 'پروتئین (گرم)', step: 5, key: 'protein' },
  targetGrams: { label: 'وزن (گرم)', step: 50, key: 'grams' },
}

function Choice({ label, value, options, onChange, placement = 'bottom' }) {
  const [open, setOpen] = useState(false)
  const entries = Object.entries(options)
  const selectedIndex = Math.max(0, entries.findIndex(([id]) => id === value))
  const [activeIndex, setActiveIndex] = useState(selectedIndex)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const listId = useId()

  useEffect(() => {
    if (!open) return
    setActiveIndex(selectedIndex)
    function onPointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open, selectedIndex])

  function selectByIndex(index) {
    const entry = entries[index]
    if (!entry) return
    onChange(entry[0])
    setOpen(false)
    triggerRef.current?.focus()
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      if (open) {
        event.preventDefault()
        setOpen(false)
        triggerRef.current?.focus()
      }
      return
    }
    if (event.key === 'Tab') {
      if (open) setOpen(false)
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        setOpen(true)
        return
      }
      const delta = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex(i => Math.max(0, Math.min(entries.length - 1, i + delta)))
      return
    }
    if (open && (event.key === 'Home' || event.key === 'End')) {
      event.preventDefault()
      setActiveIndex(event.key === 'Home' ? 0 : entries.length - 1)
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!open) setOpen(true)
      else selectByIndex(activeIndex)
    }
  }

  const currentText = options[value] ?? entries[0]?.[1] ?? ''

  return (
    <div
      ref={rootRef}
      className="rd-choice"
      data-placement={placement}
      data-open={open ? 'true' : 'false'}
    >
      <button
        ref={triggerRef}
        type="button"
        className="rd-choice-trigger"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(v => !v)}
        onKeyDown={onKeyDown}
      >
        <span className="rd-choice-text">{currentText}</span>
        <Icon
          name={placement === 'top' ? 'chevronUp' : 'chevronDown'}
          size={16}
          className="rd-choice-chevron"
        />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          className="rd-choice-menu"
          data-placement={placement}
          onKeyDown={onKeyDown}
        >
          {entries.map(([id, text], index) => {
            const selected = id === value
            const active = index === activeIndex
            return (
              <li
                key={id}
                id={`${listId}-${id}`}
                role="option"
                aria-selected={selected}
                data-active={active ? 'true' : 'false'}
                className="rd-choice-option"
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => selectByIndex(index)}
              >
                <span>{text}</span>
                {selected && <Icon name="check" size={16} className="rd-choice-check" />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function defaultMealSlot(category) {
  if (category === 'breakfast') return 'breakfast'
  if (category === 'snack_shake') return 'snack'
  const hour = new Date().getHours()
  if (hour < 11) return 'breakfast'
  if (hour < 16) return 'lunch'
  if (hour < 19) return 'snack'
  return 'dinner'
}

function MealBar({ recipe, scaled, invalid }) {
  const [slot, setSlot] = useState(() => defaultMealSlot(recipe.category))
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  function logMeal() {
    if (invalid) return
    const date = todayISO()
    const entry = { ...scaled.logEntry, id: 'log_' + Date.now(), consumed: true }
    update(draft => {
      draft.calories ??= {}
      draft.calories.days ??= {}
      const day = draft.calories.days[date] ??= { breakfast: [], lunch: [], dinner: [], snack: [] }
      day[slot] ??= []
      day[slot].push(entry)
    })
    toast(fa(entry.kcal) + ' کالری برای ' + meals[slot] + ' امروز ثبت شد', {
      action: 'لغو ثبت',
      onAction: () => update(draft => {
        const list = draft.calories?.days?.[date]?.[slot]
        const index = list?.findIndex(item => item.id === entry.id)
        if (index >= 0) list.splice(index, 1)
      }),
    })
  }
  return (
    <footer className="rd-footer">
      <Choice label="وعدهٔ امروز" options={meals} value={slot} onChange={setSlot} placement="top" />
      <button className="rd-submit" type="button" disabled={invalid} onClick={logMeal}>
        <Icon name="plus" size={20} />
        <span>ثبت در کالری‌شمار</span>
        {!invalid && <small>{fa(scaled.nutrition.kcal)} کالری</small>}
      </button>
    </footer>
  )
}

function RecipeBody({ recipe }) {
  const [mode, setMode] = useState('servings')
  const [amount, setAmount] = useState('1')
  const { label, step, key } = modes[mode]
  const batch = recipe.nutrition.totalBatch
  const base = key ? batch[key] : recipe.servings
  // These are the bounds used by the shared scaling engine. Never log a silently clamped input.
  const min = Math.ceil(base * 5) / 100
  const max = base * 50
  const value = Number(amount)
  const invalid = !Number.isFinite(value) || value < min || value > max
  const scaled = scaleRecipe(recipe, invalid ? { servings: 1 } : { [mode]: value })
  const { nutrition } = scaled
  const choices = Object.fromEntries(Object.entries(modes)
    .filter(([, m]) => !m.key || batch[m.key] > 0)
    .map(([id, m]) => [id, m.label]))
  function changeMode(id) {
    setMode(id)
    setAmount(String(id === 'servings' ? scaled.targetServings : nutrition[modes[id].key]))
  }
  function adjust(delta) {
    setAmount(String(Math.max(min, Math.min(max, Number((value + delta).toFixed(2))))))
  }
  const isScaled = mode !== 'servings' || value !== 1
  function resetPortion() {
    setMode('servings')
    setAmount('1')
  }
  return (
    <>
      <header className="rd-summary">
        <h1>{recipe.titleFa}</h1>
        {(recipe.descriptionFa || recipe.cookingMethodFa) && (
          <p>{recipe.descriptionFa || 'روش پخت · ' + recipe.cookingMethodFa}</p>
        )}
        <dl className="rd-macros" aria-label="ارزش غذایی سهم انتخابی">
          {[['kcal', 'کالری'], ['protein', 'پروتئین'], ['carbs', 'کربوهیدرات'], ['fat', 'چربی']].map(([id, name]) => (
            <div key={id}>
              <dt>{name}</dt>
              <dd>{invalid ? '—' : fa(nutrition[id])}
                {id !== 'kcal' && !invalid && <small>گرم</small>}
              </dd>
            </div>
          ))}
        </dl>
        <div className="rd-portion">
          <div className="rd-portion-mode">
            <Choice label="تنظیم سهم بر اساس" value={mode} options={choices} onChange={changeMode} />
            <div className="rd-portion-sub">
              <small aria-live="polite">
                {!invalid && (mode === 'targetGrams' ? fa(scaled.targetServings) + ' پرس' : fa(scaled.yieldGrams) + ' گرم')}
              </small>
              {isScaled && (
                <button type="button" className="rd-reset" onClick={resetPortion}>بازنشانی</button>
              )}
            </div>
          </div>
          <div className="rd-stepper" dir="ltr">
            <button type="button" aria-label="کاهش" disabled={value <= min} onClick={() => adjust(-step)}>
              <Icon name="minus" size={19} />
            </button>
            <input inputMode="decimal" type="text" value={fa(amount)} aria-label={label}
              aria-invalid={invalid} aria-describedby={invalid ? 'rd-error' : undefined}
              onFocus={event => event.target.select()}
              onChange={event => {
                const raw = toDecimal(event.target.value).replace(',', '.')
                if (/^\d*\.?\d{0,2}$/.test(raw)) setAmount(raw)
              }}
              onKeyDown={event => { if (event.key === 'Enter') event.target.blur() }} />
            <button type="button" aria-label="افزایش" disabled={value >= max} onClick={() => adjust(step)}>
              <Icon name="plus" size={19} />
            </button>
          </div>
        </div>
        {invalid && <p id="rd-error" role="alert">عددی بین {fa(min)} و {fa(max)} وارد کنید.</p>}
      </header>
      <RecipeSections recipe={recipe} scaled={scaled} />
      <MealBar recipe={recipe} scaled={scaled} invalid={invalid} />
    </>
  )
}

export default function RecipeDetailView() {
  const { id } = useParams()
  const nav = useNavigate()
  const { state } = useLocation()
  const favorites = useRecipeFavorites()
  const toast = useUI(s => s.toast)
  const [recipe, setRecipe] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const url = '/api/recipes/' + encodeURIComponent(id)
  useEffect(() => {
    let active = true
    api(url).then(data => {
      if (!data?.recipe?.nutrition?.totalBatch) throw new Error('اطلاعات دستور پخت کامل نیست.')
      if (active) setRecipe(data.recipe)
    }).catch(err => {
      if (active) setError(err.message || 'دریافت دستور پخت ممکن نشد.')
    })
    return () => { active = false }
  }, [url, attempt])

  function back() {
    if (state?.fromRecipes) nav(-1)
    else nav('/recipes', { replace: true })
  }
  async function remove() {
    setDeleting(true)
    try {
      await api(url, { method: 'DELETE' })
      toast('دستور پخت شخصی حذف شد')
      nav('/recipes', { replace: true })
    } catch (err) {
      setDeleting(false)
      setConfirmDelete(false)
      toast(err.message || 'حذف دستور پخت ممکن نشد.')
    }
  }
  return (
    <main dir="rtl" className="rd-page">
      <div className="rd-hero">
        {recipe && <RecipeImage recipe={recipe} eager />}
        <div className="rd-actions">
          {recipe && <SaveButton recipe={recipe} favorites={favorites} iconSize={22} />}
          {recipe?.owner === 'user' && (
            <button type="button" className="rc-round" aria-label="حذف دستور پخت" onClick={() => setConfirmDelete(true)}>
              <Icon name="trash" size={22} />
            </button>
          )}
          <button type="button" className="rc-round rd-back" aria-label="بازگشت" onClick={back}><Icon name="chevronLeft" size={24} /></button>
        </div>
        {recipe && (
          <div className="rd-meta">
            {recipe.totalMinutes > 0 && <span><Icon name="clock" size={18} />{fa(recipe.totalMinutes)} دقیقه</span>}
            {difficulty[recipe.difficulty] && <span>{difficulty[recipe.difficulty]}</span>}
            <span>{fa(recipe.ingredients.length)} مادهٔ اولیه</span>
          </div>
        )}
      </div>
      {recipe ? <RecipeBody recipe={recipe} /> : (
        <RecipeStatus error={error} onRetry={() => { setError(''); setAttempt(n => n + 1) }} />
      )}
      {confirmDelete && (
        <RecipeDialog title="حذف دستور پخت" onClose={() => setConfirmDelete(false)}>
          <p>«{recipe.titleFa}» از دستورهای شخصی حذف شود؟</p>
          <div className="rd-confirm">
            <button type="button" onClick={() => setConfirmDelete(false)}>انصراف</button>
            <button type="button" disabled={deleting} onClick={remove}>{deleting ? 'در حال حذف…' : 'حذف'}</button>
          </div>
        </RecipeDialog>
      )}
    </main>
  )
}
