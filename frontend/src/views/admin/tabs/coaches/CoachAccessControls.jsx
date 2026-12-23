import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { COACH_GATEABLE_MODULES, modulesOn } from './coach-feature-modules.js'

const GREEN = '#059669'
const INDIGO = '#6366F1'

export function Toggle({ on, disabled, onToggle, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      style={{
        width: 36, height: 21, borderRadius: 999,
        border: '1px solid ' + (on ? 'transparent' : 'var(--sep)'),
        background: on ? GREEN : 'var(--surface-2)',
        position: 'relative', cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.5 : 1, transition: 'background 0.15s ease', flexShrink: 0,
      }}
    >
      <span style={{
        position: 'absolute', top: 2, insetInlineStart: on ? 17 : 3,
        width: 15, height: 15, borderRadius: '50%', background: '#fff',
        transition: 'inset-inline-start 0.15s ease', boxShadow: '0 1px 2px rgba(0,0,0,0.25)',
      }} />
    </button>
  )
}

export function StatChip({ icon, label, value, tone = 'var(--label)' }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 7, padding: '7px 12px', borderRadius: 12,
      background: 'var(--surface)', border: '1px solid var(--sep)',
    }}>
      <Icon name={icon} size={14} />
      <span style={{ fontSize: 15, fontWeight: 900, color: tone }}>{toPersianDigits(value)}</span>
      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--label-3)' }}>{label}</span>
    </div>
  )
}

export function ModuleChip({ module, on, disabled, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={on}
      style={{
        display: 'flex', alignItems: 'center', gap: 7, padding: '6px 11px', borderRadius: 10,
        border: `1px solid ${on ? 'rgba(5,150,105,0.4)' : 'var(--sep)'}`,
        background: on ? 'rgba(5,150,105,0.08)' : 'var(--surface-2)',
        color: on ? 'var(--label)' : 'var(--label-3)', fontSize: 11.5, fontWeight: 800,
        cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.5 : 1,
      }}
    >
      <Icon name={module.icon} size={13} />
      <span>{module.label}</span>
      <span style={{ fontSize: 9.5, fontWeight: 900, color: on ? GREEN : 'var(--label-3)' }}>
        {on ? 'فعال' : 'غیرفعال'}
      </span>
    </button>
  )
}

export function PackCard({ pack, canApply, busy, onApply, onDelete, onEdit, onLoadTemplate }) {
  const onModules = modulesOn(pack.features)
  return (
    <div style={{
      minWidth: 208, maxWidth: 208, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 9,
      padding: '11px 12px', borderRadius: 13, background: 'var(--surface)', border: '1px solid var(--sep)',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 6 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12.5, fontWeight: 900, color: 'var(--label)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {pack.name}
          </div>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--label-3)', marginTop: 2 }}>
            {toPersianDigits(onModules.length)} ماژول روشن
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            onClick={onEdit}
            aria-label={`ویرایش پک ${pack.name}`}
            title="ویرایش پک"
            style={{
              border: 0, background: 'var(--surface-2)', color: 'var(--label-2)',
              cursor: 'pointer', padding: '3px 6px', borderRadius: 6, lineHeight: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Icon name="pencil" size={12} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`حذف پک ${pack.name}`}
            title="حذف پک"
            style={{
              border: 0, background: 'transparent', color: 'var(--label-3)',
              cursor: 'pointer', padding: '3px 4px', borderRadius: 6, lineHeight: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Icon name="xmark" size={14} />
          </button>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {COACH_GATEABLE_MODULES.map(m => {
          const dot = pack.features?.[m.id] === true
          return (
            <span
              key={m.id}
              title={`${m.label}: ${dot ? 'فعال' : 'غیرفعال'}`}
              style={{ width: 8, height: 8, borderRadius: '50%', background: dot ? GREEN : 'var(--sep)' }}
            />
          )
        })}
      </div>
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
        <button
          type="button"
          onClick={onApply}
          disabled={!canApply || busy}
          style={{
            padding: '7px 10px', borderRadius: 9, border: 0,
            background: canApply ? 'rgba(99,102,241,0.12)' : 'var(--surface-2)',
            color: canApply ? INDIGO : 'var(--label-3)', fontSize: 11, fontWeight: 900,
            cursor: canApply && !busy ? 'pointer' : 'default', opacity: busy ? 0.6 : 1,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}
        >
          <Icon name="plus" size={13} />
          <span>{busy ? 'در حال اعمال...' : 'افزودن به انتخابشدهها'}</span>
        </button>
        <button
          type="button"
          onClick={onLoadTemplate}
          title="بارگذاری ماژول‌های این پک در الگوی پایین صفحه"
          style={{
            padding: '5px 8px', borderRadius: 8, border: '1px solid var(--sep)',
            background: 'transparent', color: 'var(--label-3)', fontSize: 10, fontWeight: 700,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
          }}
        >
          <Icon name="slider" size={11} />
          <span>بارگذاری در الگو</span>
        </button>
      </div>
    </div>
  )
}
