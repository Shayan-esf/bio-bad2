import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'

export default function CourseFaq({ faqs = [] }) {
  const [openIndex, setOpenIndex] = useState(-1)
  const reduce = useReducedMotion()
  if (faqs.length === 0) return null

  return (
    <section id="course-faq" className="border-t border-[var(--border)] pt-6">
      <CardHeader
        title="سوالات متداول"
        icon="chat"
        tone="blue"
        size="sm"
        showOpen={false}
      />

      <div className="divide-y divide-[var(--border)]">
        {faqs.map((faq, index) => {
          const open = openIndex === index
          return (
            <div
              key={index}
              className="overflow-hidden first:pt-0 last:pb-0"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(open ? -1 : index)}
                aria-expanded={open}
                className="flex min-h-[48px] w-full cursor-pointer items-center gap-3 py-3 text-start transition-colors hover:text-[var(--brand-blue)]"
              >
                <span className="min-w-0 flex-1 text-[13.5px] font-extrabold leading-relaxed text-[var(--label)]">
                  {faq.q}
                </span>
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[var(--label-2)] transition-transform duration-200">
                  <Icon
                    name="chevronDown"
                    size={14}
                    className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                  />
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
                    <p className="m-0 pb-3.5 text-[12.5px] font-medium leading-[1.8] text-[var(--label-2)] [text-wrap:pretty]">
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
