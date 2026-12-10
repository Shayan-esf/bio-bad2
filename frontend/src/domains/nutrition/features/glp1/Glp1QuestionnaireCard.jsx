import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { formatDoseMgFa } from '../../lib/glp1/glp1-onboarding.js'

export default function Glp1QuestionnaireCard({
  completed = false,
  drugLabel,
  doseMg,
  onStart,
}) {
  if (completed) {
    return (
      <section className="card flex flex-col gap-3 p-4 sm:p-5" aria-label="پرسشنامه شناخت همراه درمان">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">پرسشنامهٔ شناخت همراه درمان</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {drugLabel
                ? `${drugLabel}${doseMg ? ` · ${formatDoseMgFa(doseMg)}` : ''} · تکمیل شده`
                : 'اطلاعات اولیهٔ درمانت ثبت شده است'}
            </p>
          </div>
          <button
            type="button"
            onClick={onStart}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl bg-blue-500/10 px-3 text-xs font-bold text-blue-700 transition-colors hover:bg-blue-500/20 dark:text-blue-300"
          >
            تکمیل مجدد
          </button>
        </div>
      </section>
    )
  }

  return (
    <section
      className="card blue mb-4 flex flex-col gap-3 border border-blue-500/25 p-4 sm:p-5"
      data-tone="blue"
      aria-label="پرسشنامه شناخت همراه درمان"
    >
      <div className="flex items-start gap-3">
        <CardIcon name="sparkles" tone="blue" size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="m-0 text-sm font-black text-(--label)">شناخت بهتر همراه درمان</h2>
            <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300">
              ۱ دقیقه
            </span>
          </div>
          <p className="m-0 mt-1 text-xs leading-6 text-(--label-2)">
            با پاسخ به چند سوال کوتاه دربارهٔ نام دارو، دوز مصرفی، زمان آخرین تزریق و یادآور، همراه درمان GLP-1 دقیقاً مطابق دورهٔ خودت تنظیم می‌شه.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onStart}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-xs font-black text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
      >
        <Icon name="plus" size={15} />
        شروع پرسشنامهٔ همراه درمان
      </button>
    </section>
  )
}
