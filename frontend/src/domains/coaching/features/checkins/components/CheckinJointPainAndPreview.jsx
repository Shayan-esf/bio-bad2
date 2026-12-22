import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'

const EASE = [0.22, 1, 0.36, 1]

export function CheckinJointPainCard({ jointPain, reduce }) {
  if (jointPain && jointPain.length > 0) {
    return (
      <DossierCard
        icon="warning"
        tone="danger"
        title="گزارش درد مفصل یا آسیب‌دیدگی"
        status={<StatusPill tone="rose">نیازمند تریاژ</StatusPill>}
        delay={0.12}
      >
        <div className="flex flex-col gap-2">
          {jointPain.map((pain, idx) => (
            <div key={idx} className="rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12.5px] font-black text-[var(--label)]">
                  {pain.areaName || pain.area}
                </span>
                <StatusPill
                  tone={pain.severity === 'severe' ? 'rose' : pain.severity === 'moderate' ? 'amber' : 'neutral'}
                >
                  {pain.severity === 'severe' ? 'شدید' : pain.severity === 'moderate' ? 'متوسط' : 'خفیف'}
                </StatusPill>
              </div>
              {pain.notes && (
                <p className="m-0 mt-1.5 text-[11.5px] font-semibold leading-6 text-[var(--label-2)]">
                  توضیحات شاگرد: {pain.notes}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-[var(--surface-2)] px-3 py-2.5 text-[11px] font-semibold leading-5 text-[var(--label-2)]">
          <Icon name="info" size={13} className="mt-0.5 shrink-0 text-[var(--label-3)]" />
          <span>
            <b className="font-black">توصیه مربی‌گری:</b> در صورت درد در زانو، زاویه پرس پا و اسکوات تنظیم و بار
            تمرینی تا رفع التهاب تعدیل شود.
          </span>
        </div>
      </DossierCard>
    )
  }

  if (Array.isArray(jointPain) && jointPain.length === 0) {
    return (
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.26, delay: reduce ? 0 : 0.12, ease: EASE }}
        className="flex items-start gap-2 rounded-2xl border border-[var(--green)]/30 bg-[var(--green)]/8 px-3.5 py-3 text-[11.5px] font-bold leading-6 text-[var(--label-2)]"
      >
        <Icon name="checkCircle" size={15} className="mt-0.5 shrink-0 text-[var(--green)]" />
        <span>شاگرد در این هفته هیچ‌گونه احساس درد مفصل یا تاندونی گزارش نکرده است.</span>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.26, delay: reduce ? 0 : 0.12, ease: EASE }}
      className="flex items-start gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-3.5 py-3 text-[11.5px] font-bold leading-6 text-[var(--label-3)]"
    >
      <Icon name="history" size={14} className="mt-0.5 shrink-0" />
      <span>پاسخ شاگرد به پرسش درد مفصل در این ارزیابی ثبت نشده است.</span>
    </motion.div>
  )
}

export function CheckinPhotoPreviewModal({ previewPhoto, onClose, reduce }) {
  if (!previewPhoto) return null
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.18 }}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm"
      style={{
        paddingBlockStart: 'calc(var(--sat, 0px) + 12px)',
        paddingBlockEnd: 'calc(var(--sab, 0px) + 12px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="بزرگ‌نمایی عکس فیگور"
      onClick={onClose}
    >
      <motion.img
        initial={reduce ? false : { scale: 0.94 }}
        animate={{ scale: 1 }}
        transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
        src={previewPhoto}
        alt="بزرگنمایی فیگور"
        className="max-h-full max-w-full rounded-2xl object-contain"
        onClick={e => e.stopPropagation()}
      />
      <button
        type="button"
        onClick={onClose}
        aria-label="بستن بزرگ‌نمایی"
        className="absolute left-3 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur-md"
        style={{ insetBlockStart: 'calc(var(--sat, 0px) + 12px)' }}
      >
        <Icon name="xmark" size={18} />
      </button>
    </motion.div>
  )
}
