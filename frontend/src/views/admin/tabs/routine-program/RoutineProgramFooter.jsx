import Icon from '@shared/ui/Icon.jsx'

export default function RoutineProgramFooter({ program, saving, onClose }) {
  return (
    <>
      {/* Submit */}
      <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
        <button
          type="button"
          onClick={onClose}
          style={{
            flex: 1,
            padding: '11px',
            borderRadius: 12,
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
            color: 'var(--label)',
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          انصراف
        </button>
        <button
          type="submit"
          disabled={saving}
          style={{
            flex: 2,
            padding: '11px',
            borderRadius: 12,
            background: 'var(--acc)',
            color: 'var(--on-acc)',
            border: 'none',
            fontSize: 13,
            fontWeight: 800,
            cursor: saving ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <Icon name="check" size={15} />
          <span>{saving ? 'در حال ثبت...' : (program ? 'ذخیره تغییرات' : 'ثبت برنامه رسمی')}</span>
        </button>
      </div>
    </>
  )
}