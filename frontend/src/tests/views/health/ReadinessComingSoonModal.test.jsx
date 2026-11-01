import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ReadinessComingSoonModal from '../../../views/health/readiness/ReadinessComingSoonModal.jsx'

describe('ReadinessComingSoonModal', () => {
  it('renders nothing when isOpen is false', () => {
    const { container } = render(
      <ReadinessComingSoonModal isOpen={false} onClose={() => {}} onBack={() => {}} />
    )
    expect(container.firstChild).toBeNull()
  })

  it('renders modal content and triggers callbacks when isOpen is true', () => {
    const onClose = vi.fn()
    const onBack = vi.fn()

    render(
      <ReadinessComingSoonModal isOpen={true} onClose={onClose} onBack={onBack} />
    )

    expect(screen.getByText(/بخش ریکاوری بیولوژیک/i)).toBeDefined()
    expect(screen.getByText(/این بخش به‌زودی آماده می‌شود/i)).toBeDefined()

    const closeBtn = screen.getByText(/متوجه شدم/i)
    fireEvent.click(closeBtn)
    expect(onClose).toHaveBeenCalled()

    const backBtn = screen.getByText(/بازگشت به خانه/i)
    fireEvent.click(backBtn)
    expect(onBack).toHaveBeenCalled()
  })
})
