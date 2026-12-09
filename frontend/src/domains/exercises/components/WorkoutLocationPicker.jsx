import React, { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { WORKOUT_LOCATION_OPTIONS } from '@shared/lib/profile/profile-model.js'
import { EXDB } from '../lib/exercises-data.js'
import { eqAvailable, presetEquipmentForLocation } from '../lib/equipment.js'
import Icon from '@shared/ui/Icon.jsx'

const EQUIPMENT_CHIPS = [
  { id: 'dumbbell', labelFa: 'دمبل', keys: ['dumbbell'] },
  { id: 'barbell', labelFa: 'هالتر', keys: ['barbell', 'ez barbell', 'olympic barbell'] },
  { id: 'machine', labelFa: 'دستگاه', keys: ['leverage machine', 'smith machine', 'sled machine', 'assisted'] },
  { id: 'cable', labelFa: 'سیم‌کش', keys: ['cable'] },
  { id: 'band', labelFa: 'کش مقاومتی', keys: ['band', 'resistance band'] },
  { id: 'kettlebell', labelFa: 'کتل‌بل', keys: ['kettlebell'] },
  { id: 'bench', labelFa: 'نیمکت', keys: ['bench'] },
  { id: 'pullup', labelFa: 'بارفیکس', keys: ['pull-up bar'] },
]

/**
 * Interactive "Where do you train?" + Equipment Checklist with live exercise count.
 * Selecting a location activates default equipment filtering and catalog priority.
 */
export default function WorkoutLocationPicker({
  location = 'commercial_gym',
  equipment = null,
  onLocationChange,
  onEquipmentChange,
  accentColor = '#0284C7',
  compact = false,
}) {
  const activeEquip = useMemo(() => {
    if (Array.isArray(equipment) && equipment.length > 0) return equipment
    return presetEquipmentForLocation(location)
  }, [equipment, location])

  const countForEquipment = useMemo(() => {
    return eqList => EXDB.reduce((acc, ex) => acc + (eqAvailable(eqList, ex) ? 1 : 0), 0)
  }, [])

  const availableCount = useMemo(
    () => countForEquipment(activeEquip),
    [activeEquip, countForEquipment]
  )

  const locationCounts = useMemo(() => {
    const map = {}
    for (const loc of WORKOUT_LOCATION_OPTIONS) {
      map[loc.id] = countForEquipment(presetEquipmentForLocation(loc.id))
    }
    return map
  }, [countForEquipment])

  const handleSelectLocation = locId => {
    onLocationChange?.(locId)
    onEquipmentChange?.(presetEquipmentForLocation(locId))
  }

  const toggleChip = chip => {
    const hasAny = chip.keys.some(k => activeEquip.includes(k))
    const next = hasAny
      ? activeEquip.filter(k => !chip.keys.includes(k))
      : [...new Set([...activeEquip, ...chip.keys])]
    // Always keep body weight available so the library is never empty
    if (!next.includes('body weight')) next.push('body weight')
    onEquipmentChange?.(next)
  }

  return (
    <div className="w-full max-w-sm mx-auto space-y-3.5 select-none">
      {/* Top Location Icon Strip + Live Exercise Counter */}
      {!compact && (
        <div className="p-4 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 text-center space-y-2.5 shadow-sm">
          <div className="flex items-center justify-center gap-2">
            {WORKOUT_LOCATION_OPTIONS.slice(0, 4).map(loc => {
              const active = location === loc.id
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => handleSelectLocation(loc.id)}
                  aria-label={loc.labelFa}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                    active
                      ? 'text-white shadow-sm scale-105'
                      : 'bg-[var(--surface-card)] text-[var(--label-3)] border border-black/5 dark:border-white/10 hover:text-[var(--label)]'
                  }`}
                  style={active ? { backgroundColor: accentColor } : undefined}
                >
                  <Icon name={loc.icon || 'dumbbell'} style={{ fontSize: 18 }} />
                </button>
              )
            })}
          </div>

          <div>
            <div className="text-[40px] font-black font-mono tabular-nums text-[var(--label)] leading-none">
              {toPersianDigits(availableCount)}
            </div>
            <div className="text-[11px] font-bold text-[var(--label-3)] mt-1">
              حرکت قابل اجرا با تجهیزات شما
            </div>
          </div>
        </div>
      )}

      {/* Location List */}
      <div className="rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 divide-y divide-black/5 dark:divide-white/5 overflow-hidden">
        {WORKOUT_LOCATION_OPTIONS.map(loc => {
          const active = location === loc.id
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => handleSelectLocation(loc.id)}
              className={`w-full p-3.5 flex items-center justify-between gap-3 text-start transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--surface-card)]'
                  : 'hover:bg-[var(--surface-card)]/60'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    active
                      ? 'text-white'
                      : 'bg-[var(--surface-card)] text-[var(--label-2)] border border-black/5 dark:border-white/5'
                  }`}
                  style={active ? { backgroundColor: accentColor } : undefined}
                >
                  <Icon name={loc.icon || 'dumbbell'} style={{ fontSize: 17 }} />
                </span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-black text-[var(--label)] truncate">
                    {loc.labelFa}
                  </div>
                  <div className="text-[10.5px] font-bold text-[var(--label-3)] mt-0.5">
                    {toPersianDigits(locationCounts[loc.id] || 0)} حرکت · {loc.badgeFa}
                  </div>
                </div>
              </div>

              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                  active
                    ? 'border-transparent text-white'
                    : 'border-black/15 dark:border-white/20 bg-transparent'
                }`}
                style={active ? { backgroundColor: accentColor } : undefined}
              >
                {active && <Icon name="check" style={{ fontSize: 11 }} />}
              </span>
            </button>
          )
        })}
      </div>

      {/* What do you have there? Equipment Chips */}
      {onEquipmentChange && (
        <div className="space-y-2 text-start">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-extrabold text-[var(--label-3)]">
              چه وسایلی در دسترس داری؟
            </span>
            {compact && (
              <span className="text-[11px] font-black text-[#0284C7] tabular-nums">
                {toPersianDigits(availableCount)} حرکت
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {EQUIPMENT_CHIPS.map(chip => {
              const on = chip.keys.some(k => activeEquip.includes(k))
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => toggleChip(chip)}
                  className={`px-3 py-1.5 rounded-full text-[11.5px] font-black transition-all cursor-pointer border ${
                    on
                      ? 'bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A] border-transparent shadow-xs'
                      : 'bg-[var(--surface-2)] text-[var(--label-2)] border-black/5 dark:border-white/10 hover:text-[var(--label)]'
                  }`}
                >
                  {chip.labelFa}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
