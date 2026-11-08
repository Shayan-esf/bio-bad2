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

  it('renders exercise GIF thumbnail and opens movement details dialog on click', () => {
    const initialRoutine = {
      id: 'test_rtn',
      title: 'روتین تست مربی',
      category: 'strength',
      daysCount: 1,
      workoutDays: [
        {
          id: 'day_1',
          title: 'جلسه اول',
          exercises: [
            {
              id: '0025',
              name: 'پرس سینه با هالتر',
              sets: 4,
              reps: '8-10',
            },
          ],
        },
      ],
    }

    act(() => {
      root.render(
        <CreateCustomRoutineModal
          isOpen={true}
          initialRoutine={initialRoutine}
          onClose={() => {}}
          onSaveRoutine={() => {}}
        />
      )
    })

    const gifBtn = host.querySelector('button[title="مشاهده گیف، فرم و جزئیات حرکت"]')
    expect(gifBtn).toBeTruthy()
    expect(gifBtn.getAttribute('aria-label')).toContain('پرس سینه با هالتر')

    act(() => {
      gifBtn.click()
    })

    // Movement details dialog opens with header and close action
    const detailDialog = host.querySelector('div[role="dialog"][aria-modal="true"]')
    expect(detailDialog).toBeTruthy()
    expect(detailDialog.textContent).toContain('جزئیات و آموزش اجرای حرکت')
  })

  it('allows coach to customize exercise name with inline edit, badge and reset', () => {
    const initialRoutine = {
      id: 'test_rtn_2',
      title: 'روتین با نام دلخواه',
      daysCount: 1,
      workoutDays: [
        {
          id: 'day_1',
          title: 'جلسه تمرینی',
          exercises: [
            {
              id: '0025',
              name: 'پرس سینه با هالتر',
              sets: 3,
              reps: '10',
            },
          ],
        },
      ],
    }

    act(() => {
      root.render(
        <CreateCustomRoutineModal
          isOpen={true}
          initialRoutine={initialRoutine}
          onClose={() => {}}
          onSaveRoutine={() => {}}
        />
      )
    })

    const editBtn = host.querySelector('button[title="ویرایش نام حرکت برای شما و شاگرد"]')
    expect(editBtn).toBeTruthy()

    act(() => {
      editBtn.click()
    })

    // Inline input appears
    const input = host.querySelector('input[placeholder="نام دلخواه حرکت..."]')
    expect(input).toBeTruthy()
    expect(input.value).toBe('پرس سینه با هالتر')

    // Change input value
    act(() => {
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      nativeSetter.call(input, 'پرس سینه سنگین تخصصی')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })

    // Save
    const saveBtn = host.querySelector('button[title="ذخیره نام دلخواه"]')
    expect(saveBtn).toBeTruthy()
    act(() => {
      saveBtn.click()
    })

    // Updated custom name is rendered along with "نام مربی" badge
    expect(host.textContent).toContain('پرس سینه سنگین تخصصی')
    expect(host.textContent).toContain('نام مربی')
    expect(host.textContent).toContain('نام اصلی:')
  })
})
