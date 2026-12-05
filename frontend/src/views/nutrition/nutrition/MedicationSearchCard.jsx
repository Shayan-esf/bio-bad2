import { useEffect, useState } from 'react'
import { SUPPLEMENT_CATALOG } from '@domains/nutrition/lib/supplements/supplement-catalog.js'
import { api } from '@shared/api/api.js'
import { toAsciiDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

const supplementNames = {
  creatine_monohydrate: ['Creatine Monohydrate', 'کراتین مونوهیدرات'],
  gainer_mass: ['Mass Gainer', 'گینیر', 'مس گینر', 'مس گینیر'],
  whey_protein: ['Whey Protein', 'وی پروتئین'],
  whey_isolate: ['Whey Isolate', 'وی ایزوله'],
  casein_protein: ['Casein Protein'],
  glutamine_powder: ['Glutamine'],
  preworkout_blend: ['Pre-Workout', 'پری ورک اوت', 'پری ورکات'],
  bcaa_supplement: ['BCAA', 'بی سی ای ای'],
  eaa_supplement: ['EAA', 'ای ای ای'],
}

const searchKey = name => toAsciiDigits(name).toLowerCase()
  .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[^\p{L}\p{N}]/gu, '')

const supplementIndex = SUPPLEMENT_CATALOG.map(({ id, name }) => {
  const [en, ...aliases] = supplementNames[id] ?? []
  return { id, fa: name, en, keys: [name, id, en, ...aliases].map(searchKey).filter(Boolean) }
})

function findSupplements(term) {
  const query = searchKey(term)
  if (query.length < 2) return []
  return supplementIndex
    .filter(item => item.keys.some(key => key.includes(query)))
    .slice(0, 8)
}

function searchError(error) {
  if ([401, 403].includes(error.status)) return 'session'
  if (error.status === 404 || error.code === 'bad-response') return 'route'
  if (error.data?.error === 'medication_catalog_unavailable') return 'catalog'
  return 'connection'
}

export default function MedicationSearchCard({ isFa, onSelect, value, onChange, search = true, inputRef, disabled, kind }) {
  const [response, setResponse] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const term = value.trim()
  const canSearch = search && term.length >= 2 && term.length <= 80
  const isSupplement = kind === 'supplement'
  const current = response?.term === term && response.attempt === attempt ? response : null
  const t = (fa, en) => isFa ? fa : en
  const supplements = isSupplement && canSearch ? findSupplements(term) : []
  const supplementKeys = new Set(supplements.flatMap(item => item.keys))
  const results = [...supplements, ...(current?.items ?? []).filter(item =>
    item.brand || (!supplementKeys.has(searchKey(item.fa)) && !supplementKeys.has(searchKey(item.en))))]

  useEffect(() => {
    if (!canSearch) return
    let active = true
    const timer = setTimeout(async () => {
      try {
        const { items } = await api('/api/medications/search?q=' + encodeURIComponent(term), { timeout: 8000 })
        if (!Array.isArray(items)) throw Object.assign(new Error('Invalid medication search response'), { code: 'bad-response' })
        if (active) setResponse({ term, attempt, items })
      } catch (error) {
        if (active) setResponse({ term, attempt, error: searchError(error) })
      }
    }, 350)
    return () => { active = false; clearTimeout(timer) }
  }, [term, attempt, canSearch])

  const errorText = {
    session: t('سرور درخواست جست‌وجو را رد کرد.', 'The server denied the search request.'),
    route: t('مسیر جست‌وجوی دارو روی سرور فعلی در دسترس نیست.', 'The medication search endpoint is unavailable on this server.'),
    catalog: t('سرور نتوانست فهرست داروها را بارگیری کند.', 'The server could not load the medication catalog.'),
    connection: t('پاسخی از سرویس جست‌وجوی دارو دریافت نشد.', 'The medication search service did not respond.'),
  }

  return (
    <div>
      <label htmlFor="medication-query" className="mb-1.5 block pt-2 text-xs font-bold">
        {isSupplement ? t('نام ویتامین یا مکمل', 'Vitamin or supplement name') : t('نام دارو', 'Medication name')}
      </label>
      <div className="relative">
        <Icon name="magnifier" size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-2)]" />
        <input ref={inputRef} id="medication-query" type="search" autoComplete="off" maxLength={onSelect ? 120 : 80}
          className="min-h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] py-2 pe-3 ps-9 text-sm"
          placeholder={isSupplement
            ? t('مثلاً کراتین، گینر یا ویتامین D', 'E.g. creatine, gainer or vitamin D')
            : t('مثلاً ژلوفن یا ایبوپروفن', 'E.g. Gelofen or ibuprofen')}
          value={value} onChange={event => onChange(event.target.value)} disabled={disabled} />
      </div>
      {canSearch && (
        <div className="mt-2 text-sm" aria-live="polite">
          {!current && results.length === 0 && <p className="text-[var(--label-2)]">{t('در حال جست‌وجو…', 'Searching…')}</p>}
          {current?.error && results.length === 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--surface-2)] p-2.5">
              <p role="alert" className="m-0 text-xs">{errorText[current.error]}</p>
              <button type="button" className="btn min-h-11" onClick={() => setAttempt(value => value + 1)}>
                {t('تلاش دوباره', 'Retry')}
              </button>
            </div>
          )}
          {current?.items?.length === 0 && results.length === 0 && <p className="text-[var(--label-2)]">
            {onSelect
              ? t('نتیجه‌ای پیدا نشد. می‌توانید همین نام را به روتین اضافه کنید.', 'No match found. You can add the name as entered.')
              : t('نتیجه‌ای پیدا نشد. نام دقیق‌تری وارد کنید.', 'No match found. Try a more specific name.')}
          </p>}
          {results.length > 0 && (
            <ul className="m-0 max-h-52 list-none overflow-y-auto rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-0">
              {results.map(item => {
                const product = item.brand || item
                const label = (isFa ? product.fa : product.en) || product.fa
                const detail = item.brand ? (isFa ? item.fa : item.en) : (isFa ? item.en : item.fa)
                const name = (
                  <span className="min-w-0 break-words">
                    <strong dir="auto">{label}</strong>
                    {detail && detail !== label && <span className="block text-xs text-[var(--label-2)]" dir="auto">{detail}</span>}
                  </span>
                )
                return (
                  <li key={item.id ? 'supplement:' + item.id : 'medication:' + item.en} className="border-b border-[var(--sep)] last:border-b-0">
                    {onSelect ? (
                      <button type="button" onClick={() => onSelect(label)} disabled={disabled}
                        className="flex min-h-12 w-full items-center justify-between gap-2 px-3 py-2 text-start hover:bg-blue-500/5">
                        {name}
                        <span className="shrink-0 rounded-lg bg-blue-500/10 px-2 py-1 text-xs font-bold text-blue-700 dark:text-blue-300">
                          {isSupplement ? t('انتخاب مکمل', 'Select supplement') : t('انتخاب دارو', 'Select medication')}
                        </span>
                      </button>
                    ) : <div className="flex min-h-12 items-center px-3 py-2">{name}</div>}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
