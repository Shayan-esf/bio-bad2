import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function CourseFaq({ faqs = [] }) {
  const [openIndex, setOpenIndex] = useState(-1)
  if (faqs.length === 0) return null

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
      <h2 className="m-0 mb-3 flex items-center gap-1.5 text-[12.5px] font-black text-[var(--label)]">
        <Icon name="chat" size={14} className="text-[var(--brand-blue)]" />
        <span>سوالات متداول</span>
      </h2>

      <div className="space-y-2">
        {faqs.map((faq, index) => {
          const open = openIndex === index
          return (
            <div key={index} className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-2)]">
              <button
                type="button"
                onClick={() => setOpenIndex(open ? -1 : index)}
                aria-expanded={open}
                className="flex w-full items-center gap-2 p-3 text-start"
              >
                <span className="min-w-0 flex-1 text-[11px] font-black leading-relaxed text-[var(--label)]">{faq.q}</span>
                <Icon name={open ? 'minus' : 'plus'} size={13} className="shrink-0 text-[var(--label-3)]" />
              </button>
              {open && (
                <p className="m-0 border-t border-[var(--border)] px-3 py-2.5 text-[10.5px] font-bold leading-relaxed text-[var(--label-2)]">
                  {faq.a}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
