import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'

export default function CourseFaq({ faqs = [] }) {
  const [openIndex, setOpenIndex] = useState(-1)
  const reduce = useReducedMotion()
  if (faqs.length === 0) return null

  return (
    <section
      id="course-faq"
      className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)]"
    >
      <div className="mb-3.5 flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px] bg-[#e0f2fe] text-[#0ea5e9] dark:bg-sky-500/15 dark:text-sky-300">
          <Icon name="chat" size={18} />
        </span>
        <div>
          <h2 className="m-0 text-[16px] font-black text-[var(--label)]">سوالات متداول</h2>
          <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">پاسخ پرسش‌های رایج درباره دوره</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {faqs.map((faq, index) => {
          const open = openIndex === index
          return (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(open ? -1 : index)}
                aria-expanded={open}
                className="flex min-h-[48px] w-full items-center gap-3 px-3.5 py-3 text-start"
              >
                <span className="min-w-0 flex-1 text-[13px] font-extrabold leading-relaxed text-[var(--label)]">
                  {faq.q}
                </span>
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-[var(--surface)] text-[var(--label-2)]">
                  <Icon name={open ? 'minus' : 'plus'} size={13} />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    initial={reduce ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={reduce ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.2, ease: [0.32, 0.72, 0, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="m-0 border-t border-[var(--border)] bg-[var(--surface)]/70 px-3.5 py-3 text-[12.5px] font-medium leading-7 text-[var(--label-2)] [text-wrap:pretty]">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}
