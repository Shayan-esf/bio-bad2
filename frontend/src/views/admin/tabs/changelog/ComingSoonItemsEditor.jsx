import Icon from '@shared/ui/Icon.jsx'

export default function ComingSoonItemsEditor({
  comingSoonItems,
  handleAddComingRow,
  handleRemoveComingRow,
  handleUpdateComingRow,
}) {
  return (
    <div className="space-y-3 pt-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-black text-purple-600 dark:text-purple-400">
          <span className="w-2 h-2 rounded-full bg-purple-500" />
          <span>به‌زودی چه چیزهایی اضافه می‌شود؟ (Coming Soon)</span>
        </div>

        <button
          type="button"
          onClick={handleAddComingRow}
          className="text-xs font-bold text-purple-600 hover:underline flex items-center gap-1 border-0 bg-transparent cursor-pointer"
        >
          <span>+ افزودن ردیف به‌زودی</span>
        </button>
      </div>

      <div className="space-y-2">
        {comingSoonItems.map((item, idx) => (
          <div
            key={idx}
            className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="عنوان ویژگی آینده (مثال: کالری‌شمار تصویری هوش مصنوعی)"
                value={item.title}
                onChange={e => handleUpdateComingRow(idx, 'title', e.target.value)}
                className="flex-1 h-9 px-2.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold outline-none focus:border-purple-500"
              />
              <input
                type="text"
                placeholder="زمان تخمینی (مثال: نسخه ۲.۶)"
                value={item.eta}
                onChange={e => handleUpdateComingRow(idx, 'eta', e.target.value)}
                className="w-28 h-9 px-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none"
              />
              {comingSoonItems.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveComingRow(idx)}
                  className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-600 flex items-center justify-center border-0 cursor-pointer"
                  title="حذف ردیف"
                >
                  <Icon name="trash" size={13} />
                </button>
              )}
            </div>
            <input
              type="text"
              placeholder="توضیح کوتاه ویژگی آینده..."
              value={item.desc}
              onChange={e => handleUpdateComingRow(idx, 'desc', e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-[11px] text-[var(--label-2)] outline-none"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
