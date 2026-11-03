import Icon from '@shared/ui/Icon.jsx'

export default function RoutineProgramHeader({ program, onClose }) {
  return (
    <>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 20px',
        borderBottom: '1px solid var(--sep)',
        background: 'var(--surface-2)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'color-mix(in srgb, var(--acc) 15%, transparent)',
            color: 'var(--acc)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Icon name="clipboard" size={18} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
              {program ? 'ویرایش برنامه رسمی تمرینی' : 'طراحی برنامه رسمی جدید'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>
              تنظیم روزهای تمرین، حرکات کاتالوگ، ست‌ها و تکرارها
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--label-3)',
            cursor: 'pointer',
            padding: 4,
          }}
        >
          <Icon name="xmark" size={18} />
        </button>
      </div>
    </>
  )
}