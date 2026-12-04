import Icon from '@shared/ui/Icon.jsx'

const SECTIONS = [
  { id: 'injections', label: 'تزریق‌ها', icon: 'cross' },
  { id: 'meals', label: 'ثبت روزانه', icon: 'utensils' },
  { id: 'trends', label: 'روند و بینش', icon: 'chart' },
]

export default function Glp1SectionNav({ active, onSelect }) {
  return (
    <nav aria-label="بخش‌های همیار" className="my-4 grid grid-cols-3 gap-1 rounded-2xl border border-(--sep) bg-(--surface-2) p-1">
      {SECTIONS.map(({ id, label, icon }) => (
        <button key={id} type="button" aria-pressed={id === active} aria-controls="glp1-section"
          onClick={() => onSelect(id)}
          className={`flex min-h-11 flex-wrap items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold focus-visible:outline-2 focus-visible:outline-blue-500 ${id === active ? 'bg-blue-700 text-white' : 'text-(--label) hover:bg-(--surface-card)'}`}>
          <Icon name={icon} size={16} />
          {label}
        </button>
      ))}
    </nav>
  )
}
