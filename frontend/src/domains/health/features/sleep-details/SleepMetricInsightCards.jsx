import Icon from '@shared/ui/Icon.jsx'

export default function SleepMetricInsightCards({ currentCfg, onClose }) {
  return (
    <>
      <div className="p-4 rounded-3xl bg-purple-500/[0.06] dark:bg-purple-500/10 border border-purple-500/15 space-y-2">
        <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
          <Icon name="sparkles" style={{ fontSize: 16 }} />
          <h4 className="m-0 text-[13px] font-black text-[var(--label)]">
            {currentCfg.assistantHeadline}
          </h4>
        </div>
        <p className="m-0 text-[12px] leading-relaxed text-[var(--label)] font-medium">
          {currentCfg.assistantDescription}
        </p>

        {currentCfg.assistantAction && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-[12px] font-black cursor-pointer active:scale-[0.98] transition-all shadow-xs"
            >
              {currentCfg.assistantAction}
            </button>
          </div>
        )}
      </div>

      <div className="p-4 rounded-3xl bg-[var(--surface-2)] border border-black/[0.05] dark:border-white/[0.06]">
        <div className="flex items-center gap-2 mb-1.5 text-sky-600 dark:text-sky-400">
          <Icon name="book" style={{ fontSize: 15 }} />
          <h5 className="m-0 text-[12.5px] font-black text-[var(--label)]">
            {currentCfg.scienceHeadline}
          </h5>
        </div>
        <p className="m-0 text-[11.5px] leading-relaxed text-[var(--label-2)] font-medium">
          {currentCfg.scienceDescription}
        </p>
      </div>
    </>
  )
}
