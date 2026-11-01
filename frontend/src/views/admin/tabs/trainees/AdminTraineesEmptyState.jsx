import React from 'react'

// Table row shown when the active filters match no trainee.
export default function AdminTraineesEmptyState() {
  return (
    <tr>
      <td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--label-3)' }}>
        هیچ شاگردی مطابق با فیلترهای انتخابی یافت نشد.
      </td>
    </tr>
  )
}
