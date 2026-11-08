import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'

const EASE = [0.22, 1, 0.36, 1]

const TONES = {
  default: {
    frame: 'border-[var(--sep)] bg-[var(--surface)]',
    glyph: 'bg-[var(--surface-2)] text-[var(--amber)]',
  },
  accent: {
    frame: 'border-[var(--acc)]/25 bg-[var(--surface)]',
    glyph: 'bg-[var(--acc)]/12 text-[var(--acc)]',
  },
  amber: {
    frame: 'border-[var(--amber)]/30 bg-[var(--amber)]/6',
    glyph: 'bg-[var(--amber)]/15 text-[var(--amber)]',
  },
  ok: {
    frame: 'border-[var(--green)]/30 bg-[var(--green)]/6',
    glyph: 'bg-[var(--green)]/15 text-[var(--green)]',
  },
  danger: {
    frame: 'border-[var(--red)]/30 bg-[var(--red)]/6',
    glyph: 'bg-[var(--red)]/15 text-[var(--red)]',
  },
}

export default function DossierCard({
  icon,
  title,
  subtitle,
  status,
  actions,
  tone = 'default',
  delay = 0,
  className = '',
  bodyClassName = '',
  children,
  ...rest
}) {
  const reduce = useReducedMotion()
  const palette = TONES[tone] || TONES.default

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.26, delay: reduce ? 0 : delay, ease: EASE }}
      className={`flex min-w-0 flex-col gap-3 rounded-2xl border p-3 shadow-[0_14px_30px_-28px_rgba(10,9,10,0.6)] sm:p-4 ${palette.frame} ${className}`}
      {...rest}
    >
      {title ? (
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-2.5">
            {icon ? (
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${palette.glyph}`} aria-hidden="true">
                <Icon name={icon} size={17} />
              </span>
            ) : null}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="m-0 text-[13px] font-black leading-5 text-[var(--label)]">{title}</h3>
                {status}
              </div>
              {subtitle ? (
                <p className="m-0 mt-0.5 text-[10.5px] font-semibold leading-4 text-[var(--label-3)]">
                  {subtitle}
                </p>
              ) : null}
            </div>
          </div>

          {actions ? (
            <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0 sm:justify-end">{actions}</div>
          ) : null}
        </div>
      ) : null}

      {children ? <div className={`flex min-w-0 flex-col gap-3 ${bodyClassName}`}>{children}</div> : null}
    </motion.section>
  )
}