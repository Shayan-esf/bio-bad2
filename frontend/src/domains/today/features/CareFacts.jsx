import './care-facts.css'

export default function CareFacts({ items }) {
  return (
    <ul className="calorie-macros care-details">
      {items.map(({ id, label, icon, value, compact, caption }) => (
        <li key={id} data-macro={id}>
          <span className="calorie-macro-label">{label}</span>
          <div className="calorie-macro-head">
            {icon}
            <span className="calorie-amount" data-compact={compact || undefined}>{value}</span>
          </div>
          {caption && <span className="care-fact-caption">{caption}</span>}
        </li>
      ))}
    </ul>
  )
}
