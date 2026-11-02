import Icon from '@shared/ui/Icon.jsx'

export default function AddedItemsEditor({
  addedItems,
  handleAddAddedRow,
  handleRemoveAddedRow,
  handleUpdateAddedRow,
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-black text-emerald-600 dark:text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>قابلیت‌های اضافه شده در این نسخه (Added)</span>
        </div>

        <button
          type="button"
          onClick={handleAddAddedRow}
          className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1 border-0 bg-transparent cursor-pointer"
        >
          <span>+ افزودن ردیف قابلیت جدید</span>
        </button>
      </div>

      <div className="space-y-2">
        {addedItems.map((item, idx) => (
          <div
            key={idx}
            className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="عنوان قابلیت (مثال: آنالیز ترکیبات بدنی)"
                value={item.title}
                onChange={e => handleUpdateAddedRow(idx, 'title', e.target.value)}
                className="flex-1 h-9 px-2.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                placeholder="برچسب (جدید / ویژه)"
                value={item.tag}
                onChange={e => handleUpdateAddedRow(idx, 'tag', e.target.value)}
                className="w-24 h-9 px-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none"
              />
              {addedItems.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveAddedRow(idx)}
                  className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-600 flex items-center justify-center border-0 cursor-pointer"
                  title="حذف ردیف"
                >
                  <Icon name="trash" size={13} />
                </button>
              )}
            </div>
            <input
              type="text"
              placeholder="توضیح کوتاه قابلیت..."
              value={item.desc}
              onChange={e => handleUpdateAddedRow(idx, 'desc', e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-[11px] text-[var(--label-2)] outline-none"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
