import { useEffect, useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { api } from '@shared/api/api.js'
import { appBase } from '@shared/api/app-base.js'
import { Icon } from '@shared/ui'
import { resolveRecipeVisual } from './recipe-visuals.js'
import './recipes.css'

export const categories = {
  all: 'همه',
  stew: 'خورش',
  rice: 'پلو و چلو',
  grill: 'کباب و گریل',
  fitness: 'فیتنس',
  breakfast: 'صبحانه',
  salad: 'سالاد',
  soup_stew: 'آش و خوراک',
  kuku_kotlet: 'کوکو و کتلت',
  snack_shake: 'میان‌وعده',
}

export function CategoryIcon({ id }) {
  const s = { width: 32, height: 32, viewBox: '0 0 32 32', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  switch (id) {
    case 'all': // Chef hat
      return (
        <svg {...s}>
          <path className="rc-cat-fill" d="M9.5 18.5C6.8 18.2 5 16 5 13.5 5 10.8 7.2 8.7 9.9 8.7c.7 0 1.4.2 2 .4A5 5 0 0 1 16 6.5a5 5 0 0 1 4.1 2.6c.6-.2 1.3-.4 2-.4 2.7 0 4.9 2.1 4.9 4.8 0 2.5-1.8 4.7-4.5 5v5.5a1.5 1.5 0 0 1-1.5 1.5H11a1.5 1.5 0 0 1-1.5-1.5v-5.5Z" />
          <path d="M9.5 21.5h13" />
        </svg>
      )
    case 'salad': // Salad bowl with leaves
      return (
        <svg {...s}>
          <path className="rc-cat-fill" d="M5.5 16h21c0 5.5-4.3 9.5-10.5 9.5S5.5 21.5 5.5 16Z" />
          <path className="rc-cat-fill" d="M7.5 16c-.5-2.8 1.5-5 4-4.5 1-2.5 4.2-3 5.8-1 1.8-1.5 4.5-.5 4.8 1.8 1.8-.3 3.2 1.4 2.4 3.7" />
          <path d="M11 13.5c1 .8 2 .8 3 0M17.5 13c1 .7 2 .7 2.8 0" />
        </svg>
      )
    case 'stew': // Simmering bowl with steam
      return (
        <svg {...s}>
          <path className="rc-cat-fill" d="M5.5 17.5h21c-.5 4.5-4.5 7.5-10.5 7.5S6 22 5.5 17.5Z" />
          <path className="rc-cat-fill" d="M7.5 17.5c.8-3 4.3-4.5 8.5-4.5s7.7 1.5 8.5 4.5" />
          <path d="M12.5 9.5c0-1.5 1-2 1-3M16 9.5c0-1.5 1-2 1-3M19.5 9.5c0-1.5 1-2 1-3" />
        </svg>
      )
    case 'rice': // Rice plate with mound and steam
      return (
        <svg {...s}>
          <path className="rc-cat-fill" d="M5 19.5h22c-.8 3.5-4.8 5.5-11 5.5s-10.2-2-11-5.5Z" />
          <path className="rc-cat-fill" d="M7.5 19.5c1-4 4.3-6.5 8.5-6.5s7.5 2.5 8.5 6.5" />
          <path d="M13 16.5h.01M16 15.5h.01M19 16.8h.01M12.5 9.5c0-1.4.9-1.9.9-2.9M16 9.5c0-1.4.9-1.9.9-2.9M19.5 9.5c0-1.4.9-1.9.9-2.9" />
        </svg>
      )
    case 'grill': // Skewer kebab
      return (
        <svg {...s}>
          <path d="M6 26L26 6" />
          <rect className="rc-cat-fill" x="9.2" y="13.2" width="13.6" height="5.6" rx="2.8" transform="rotate(-45 16 16)" />
          <path d="M12.5 17.5l2 2M15 15l2 2M17.5 12.5l2 2" />
        </svg>
      )
    case 'soup_stew': // Cloche / covered dish
      return (
        <svg {...s}>
          <path className="rc-cat-fill" d="M7 19a9 9 0 0 1 18 0H7Z" />
          <rect className="rc-cat-fill" x="5.5" y="19" width="21" height="4" rx="2" />
          <circle cx="16" cy="8.5" r="1.5" />
        </svg>
      )
    case 'kuku_kotlet': // Cutlet / patty on plate with steam
      return (
        <svg {...s}>
          <rect className="rc-cat-fill" x="6" y="15.5" width="20" height="7" rx="3.5" />
          <path d="M6.5 19h19M12.5 11.5c0-1.4.9-1.9.9-2.9M16.5 11.5c0-1.4.9-1.9.9-2.9M20 11.5c0-1.4.9-1.9.9-2.9" />
        </svg>
      )
    case 'fitness': // Dumbbell
      return (
        <svg {...s}>
          <rect className="rc-cat-fill" x="5" y="11" width="3.5" height="10" rx="1.5" />
          <rect className="rc-cat-fill" x="8.5" y="9" width="3" height="14" rx="1.5" />
          <rect className="rc-cat-fill" x="20.5" y="9" width="3" height="14" rx="1.5" />
          <rect className="rc-cat-fill" x="23.5" y="11" width="3.5" height="10" rx="1.5" />
          <path d="M11.5 16h9" />
        </svg>
      )
    case 'breakfast': // Fried egg
      return (
        <svg {...s}>
          <path className="rc-cat-fill" d="M15.5 6.5c4.5 0 8.5 3 9 7.2.4 3.4-1.5 5.6-3.2 7.2-1.8 1.7-3.5 4.6-6.8 4.6-3.5 0-5.2-2.6-6.6-5C6.4 18 6 15.2 7 12.6 8.3 9 11.5 6.5 15.5 6.5Z" />
          <circle cx="15.5" cy="15.5" r="3.6" />
        </svg>
      )
    case 'snack_shake': // Smoothie cup with straw
      return (
        <svg {...s}>
          <path className="rc-cat-fill" d="M10.5 12h11l-1.5 13.5a1.5 1.5 0 0 1-1.5 1.3h-5a1.5 1.5 0 0 1-1.5-1.3L10.5 12Z" />
          <path d="M9 12h14M16 12l2.5-6.5h3" />
        </svg>
      )
    default:
      return null
  }
}

export const allergens = {
  dairy: 'لبنیات', gluten: 'گلوتن', eggs: 'تخم‌مرغ', nuts: 'مغزها', fish: 'ماهی',
  peanuts: 'بادام‌زمینی', soy: 'سویا', sesame: 'کنجد', shellfish: 'صدف و میگو',
}

const favoritesKey = 'biopad_favorite_recipes_v1'

export function useRecipeFavorites() {
  const userId = useStore(s => s.user?.id)
  const key = userId ? favoritesKey + '_' + userId : favoritesKey
  const [saved, setSaved] = useState(() => {
    try {
      const ids = JSON.parse(localStorage.getItem(key) || localStorage.getItem(favoritesKey) || '[]')
      return new Set(Array.isArray(ids) ? ids : [])
    } catch { return new Set() }
  })
  const [changed, setChanged] = useState(new Set())

  function isSaved(recipe) {
    return saved.has(recipe.id) || (recipe.isFavorite && !changed.has(recipe.id))
  }

  async function toggle(recipe) {
    const favorite = !isSaved(recipe)
    const next = new Set(saved)
    if (favorite) next.add(recipe.id)
    else next.delete(recipe.id)
    setSaved(next)
    try { localStorage.setItem(key, JSON.stringify([...next])) } catch { /* memory only */ }
    setChanged(prev => new Set(prev).add(recipe.id))
    if (!userId) return
    try {
      await api('/api/recipes/' + encodeURIComponent(recipe.id) + '/favorite', {
        method: 'POST', body: JSON.stringify({ favorite }),
      })
    } catch { /* keep the local choice offline */ }
  }
  return { isSaved, toggle, localIds: [...saved].join(',') }
}

export function SaveButton({ recipe, favorites, iconSize = 17 }) {
  const saved = Boolean(favorites.isSaved(recipe))
  const label = saved ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'
  return (
    <button type="button" className="rc-round rc-save" aria-pressed={saved}
      aria-label={label + '، ' + recipe.titleFa} title={label} onClick={() => favorites.toggle(recipe)}>
      <Icon name={saved ? 'heartFill' : 'heart'} size={iconSize} />
    </button>
  )
}

export function RecipeImage({ recipe, eager = false }) {
  const [failed, setFailed] = useState(false)
  const local = recipe.owner !== 'user' && recipe.id.startsWith('rec_')
  const rawImage = recipe.image
    ? (/^(https?:\/\/|\/|data:)/.test(recipe.image) ? recipe.image : appBase() + recipe.image)
    : null
  const source = local ? appBase() + 'images/recipes/' + encodeURIComponent(recipe.id) + '.webp' : rawImage
  if (source && !failed) {
    return <img className="rc-photo" alt="" src={source} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} />
  }
  const visual = resolveRecipeVisual(recipe)
  return (
    <span
      className="rc-placeholder"
      data-food-group={visual.key}
      style={{ '--rc-v-bg': visual.bg, '--rc-v-dark': visual.dark }}
    >
      <img src={appBase() + 'img/' + visual.file} alt="" loading={eager ? 'eager' : 'lazy'} />
    </span>
  )
}

export function RecipeDialog({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog className="rc-dialog" ref={ref} aria-label={title} onCancel={onClose}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <div>
        <header className="rc-between">
          <h2>{title}</h2>
          <button type="button" className="rc-round" onClick={onClose} aria-label="بستن"><Icon name="x" size={22} /></button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

export function RecipeStatus({ error, onRetry }) {
  return error ? (
    <div className="rc-status" role="alert">
      <strong>{error}</strong>
      <button type="button" className="rc-secondary" onClick={onRetry}>تلاش دوباره</button>
    </div>
  ) : (
    <div role="status" className="rc-skeleton">
      <span className="sr-only">در حال دریافت دستور پخت…</span>
      <div /><div /><div />
    </div>
  )
}
