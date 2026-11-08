// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CreateCustomRoutineModal from './CreateCustomRoutineModal.jsx'
import BankExercisePickerModal, { ALL_EQUIPMENT_CHIPS } from './BankExercisePickerModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})

describe('CreateCustomRoutineModal & BankExercisePickerModal', () => {
  it('renders clean single catalog button in routine designer without duplicate pills', () => {
    act(() => {
      root.render(
        <CreateCustomRoutineModal
          isOpen={true}
          onClose={() => {}}
          onSaveRoutine={() => {}}
        />
      )
    })

    const buttons = Array.from(host.querySelectorAll('button'))
    const addFromCatalogHeaderBtn = buttons.filter(b => b.textContent.includes('افزودن حرکت از کاتالوگ'))

    // Exactly one catalog action button in the section header (clean, non-redundant)
    expect(addFromCatalogHeaderBtn.length).toBe(1)
    expect(buttons.some(b => b.textContent === 'بانک کاتالوگ حرکات')).toBe(false)
    expect(buttons.some(b => b.textContent === 'انتخاب از کاتالوگ')).toBe(false)
  })

  it('opens BankExercisePickerModal with full equipment and body map trigger', () => {
    act(() => {
      root.render(
        <CreateCustomRoutineModal
          isOpen={true}
          onClose={() => {}}
          onSaveRoutine={() => {}}
        />
      )
    })

    const addBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('افزودن حرکت از کاتالوگ')
    )
    expect(addBtn).toBeTruthy()

    act(() => {
      addBtn.click()
    })

    const dialog = host.querySelector('div[aria-label="بانک جامع کاتالوگ حرکات بیوپاد"]')
    expect(dialog).toBeTruthy()

    // Body map button exists
    const bodyMapBtn = Array.from(dialog.querySelectorAll('button')).find(b =>
      b.textContent.includes('فیلتر با نقشه عضلات')
    )
    expect(bodyMapBtn).toBeTruthy()

    // Full equipment chips exist
    expect(ALL_EQUIPMENT_CHIPS.length).toBeGreaterThanOrEqual(13)
    const chipLabels = Array.from(dialog.querySelectorAll('button')).map(b => b.textContent.trim())
    expect(chipLabels).toContain('هالتر')
    expect(chipLabels).toContain('دمبل')
    expect(chipLabels).toContain('سیم‌کش')
    expect(chipLabels).toContain('دستگاه اهرمی')
    expect(chipLabels).toContain('دستگاه اسمیت')
    expect(chipLabels).toContain('وزن بدن')
    expect(chipLabels).toContain('کش مقاومتی')
    expect(chipLabels).toContain('دستگاه هوازی')
  })

  it('toggles interactive body map when clicking muscle map button', () => {
    act(() => {
      root.render(
        <BankExercisePickerModal
          isOpen={true}
          onClose={() => {}}
          dayTitle="روز ۱: تمرین جدید"
          existingExerciseIds={[]}
          onSelectExercise={() => {}}
        />
      )
    })

    const bodyMapBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('فیلتر با نقشه عضلات')
    )
    expect(bodyMapBtn).toBeTruthy()

    act(() => {
      bodyMapBtn.click()
    })

    const mapTitle = host.textContent
    expect(mapTitle).toContain('نقشه آناتومی عضلات')
  })

  it('adds an exercise to the day when clicking add inside BankExercisePickerModal', () => {
    let selectedId = null
    act(() => {
      root.render(
        <BankExercisePickerModal
          isOpen={true}
          onClose={() => {}}
          dayTitle="روز ۱: تمرین جدید"
          existingExerciseIds={[]}
          onSelectExercise={id => {
            selectedId = id
          }}
        />
      )
    })

    const addButtons = Array.from(host.querySelectorAll('button')).filter(b =>
      b.textContent.trim() === 'افزودن'
    )
    expect(addButtons.length).toBeGreaterThan(0)

    act(() => {
      addButtons[0].click()
    })

    expect(selectedId).toBeTruthy()
    expect(addButtons[0].textContent).toContain('اضافه شد')
  })
})
