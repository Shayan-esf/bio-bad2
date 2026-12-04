export default function MedicalSupplementsEmptyState({ isFa }) {
  return (
    <div className="rounded-xl bg-[var(--surface-2)] px-3 py-3">
      <p className="m-0 text-sm font-bold">
        {isFa ? 'روتین مکمل‌ها خالی است' : 'Your supplement routine is empty'}
      </p>
      <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--label-2)]">
        {isFa ? 'از بانک انتخاب کنید یا مکمل خودتان را اضافه کنید.' : 'Choose from the catalog or add your own supplement.'}
      </p>
    </div>
  )
}
