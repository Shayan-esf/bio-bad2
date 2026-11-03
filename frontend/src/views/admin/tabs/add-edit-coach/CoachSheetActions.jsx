export default function CoachSheetActions({ submitting, isEditing, close }) {
  return (
    <>
      {/* Buttons */}
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <button
          type="submit"
          className="btn primary"
          disabled={submitting}
          style={{ flex: 1, padding: 12, borderRadius: 10, fontWeight: 800, cursor: 'pointer' }}
        >
          {submitting ? 'درحال ثبت...' : (isEditing ? 'ذخیره تغییرات مربی' : 'ثبت مربی جدید')}
        </button>
        <button
          type="button"
          className="btn"
          onClick={close}
          style={{ padding: 12, borderRadius: 10, cursor: 'pointer' }}
        >
          انصراف
        </button>
      </div>
    </>
  )
}