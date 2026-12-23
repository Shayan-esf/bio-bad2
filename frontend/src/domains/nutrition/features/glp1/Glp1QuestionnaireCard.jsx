import CardHeader from '@shared/ui/CardHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function Glp1QuestionnaireCard({
  completed = false,
  drugLabel,
  doseMg,
  onStart,
}) {
  if (completed) {
    return (
      <section className="card flex flex-col gap-3 p-4 sm:p-5" aria-label="پرسشنامه شناخت همراه درمان">
        <CardHeader
          title="پرسشنامهٔ شناخت همراه درمان"
          icon="sparkles"
          tone="blue"
          size="sm"
          className="!mb-0"
          actions={(
            <button
              type="button"
              onClick={onStart}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl bg-blue-500/10 px-3 text-xs font-bold text-blue-700 transition-colors hover:bg-blue-500/20 dark:text-blue-300"
            >
              تکمیل مجدد
            </button>
          )}
        />
      </section>
    )
  }

  return (
    <section
      className="card blue mb-4 flex flex-col gap-3 border border-blue-500/25 p-4 sm:p-5"
      data-tone="blue"
      aria-label="پرسشنامه شناخت همراه درمان"
    >
      <CardHeader
        title="شناخت بهتر همراه درمان"
        icon="sparkles"
        tone="blue"
        size="sm"
        className="!mb-0"
        badge={(
          <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300">
            ۱ دقیقه
          </span>
        )}
      />
      <p className="m-0 text-xs leading-6 text-(--label-2)">
        با پاسخ به چند سوال کوتاه دربارهٔ نام دارو، دوز مصرفی، زمان آخرین تزریق و یادآور، همراه درمان GLP-1 دقیقاً مطابق دورهٔ خودت تنظیم می‌شه.
      </p>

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
