import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Button, TextField } from '@shared/ui/controls.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

export const ROUTINE_COLORS = [
  { id: 'peach',  hex: '#f6c8ad', labelFa: 'هلویی',  labelEn: 'Peach' },
  { id: 'purple', hex: '#b59df8', labelFa: 'یاسی',   labelEn: 'Purple' },
  { id: 'mint',   hex: '#a4d4a2', labelFa: 'نعنایی', labelEn: 'Mint' },
  { id: 'blue',   hex: '#9ec5ea', labelFa: 'آبی',    labelEn: 'Blue' },
  { id: 'amber',  hex: '#ecd088', labelFa: 'طلایی',  labelEn: 'Amber' },
  { id: 'pink',   hex: '#eea8ba', labelFa: 'صورتی',  labelEn: 'Pink' },
]

export const FA_DAY_INITIAL = { 6: 'ش', 0: 'ی', 1: 'د', 2: 'س', 3: 'چ', 4: 'پ', 5: 'ج' }
export const PRESET_GROUPS = ['PPL', 'Upper / Lower', 'Full Body', 'Strength']

export function RoutineGroupSheet({ current, existing, isFa, onSelect, close }) {
  const [draft, setDraft] = useState('')
  const options = [...new Set([...existing, ...PRESET_GROUPS])].filter(Boolean)
  const commitCustom = e => {
    e.preventDefault()
    const clean = draft.trim()
    if (!clean) return
    onSelect(clean)
    close()
  }
  return (
    <>
      <h3>{t("Group")}</h3>
      <form className="routine-group-form" onSubmit={commitCustom}>
        <TextField
          value={draft}
          onChange={e => setDraft(e.target.value)}
          placeholder={t("New group name (e.g. PPL)...")}
          aria-label={t("New group name")}
        />
        <Button type="submit" size="sm" variant="primary" disabled={!draft.trim()}>
          {t("Save")}
        </Button>
      </form>
      <div className="sect-b">
        <button type="button" className="lrow tap" onClick={() => { onSelect(''); close() }}>
          <span className="lrow-m"><span className="lrow-t">{t("None")}</span></span>
          {!current && <Icon name="check" className="lrow-k" />}
        </button>
        {options.map(group => (
          <button key={group} type="button" className="lrow tap" onClick={() => { onSelect(group); close() }}>
            <span className="lrow-m"><span className="lrow-t">{group}</span></span>
            {current === group && <Icon name="check" className="lrow-k" />}
          </button>
        ))}
      </div>
      <div style={{ height: 8 }} />
    </>
  )
}

const clamp = (value, low, high) => Math.max(low, Math.min(high, value))

