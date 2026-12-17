import Icon from '@shared/ui/Icon.jsx'

export default function CaloriesPacingBanner({ paceConfig }) {
  return (
    <div
      className={`w-full mt-2.5 px-3 py-2 rounded-xl flex items-center justify-between text-right transition-colors border ${paceConfig.bgClass}`}
    >
      <span className="text-[11.5px] font-bold leading-relaxed">
        {paceConfig.text}
      </span>
      <div className="flex-shrink-0 mr-2">
        {paceConfig.type === 'success' ? (
          <span className="w-5 h-5 rounded-full bg-emerald-600 flex items-center justify-center text-white flex-shrink-0">
            <Icon name="check" size={11} strokeWidth={3} />
          </span>
        ) : paceConfig.type === 'danger' ? (
          <span className="text-[#FF5A36] flex items-center">
            <Icon name="gauge" size={16} />
          </span>
        ) : (
          paceConfig.icon !== 'clock' && <Icon name={paceConfig.icon} size={16} />
        )}
      </div>
    </div>
  )
}
