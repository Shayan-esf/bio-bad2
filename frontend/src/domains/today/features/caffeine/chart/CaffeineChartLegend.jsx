import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CaffeineChartLegend({ isFa, workoutTargetMg }) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[10.5px] font-bold">
      <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
        <span className="inline-block w-3.5 border-b-2 border-dashed border-amber-600" />
        <span>
          {isFa ? `هدف تمرین (${toPersianDigits(workoutTargetMg)} mg)` : `Workout (${workoutTargetMg}mg)`}
        </span>
      </div>
      <div className="flex items-center gap-1.5 text-[#6D50B8] dark:text-[#B8A6EE]">
        <span className="inline-block w-3.5 border-b-2 border-dashed border-[#8C73CC]" />
        <span>{t("Sleep Line (50mg)")}</span>
      </div>
      <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
        <span className="inline-block w-3.5 border-b-2 border-dotted border-rose-600" />
        <span>{isFa ? 'کات‌آف' : 'Cutoff'}</span>
      </div>
    </div>
  )
}