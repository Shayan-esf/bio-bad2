import Icon from './Icon.jsx'

/**
 * The one-row header above a sub-page: the page title at the reading edge (right in Persian), the
 * back control at the far side. Both always share a row — a long title is cut with an ellipsis
 * rather than pushed under the button.
 *
 * The back control is the header's icon button (.iconbtn's plate, radius, size, border and press
 * state) — the same plate as Settings' own back button. It is named by the word it shows
 * ("Settings", "Workout"), so a voice command for the visible word reaches it; on a phone that
 * word is screen-reader text and only the chevron shows.
 *
 * @param {object} props
 * @param {React.ReactNode} props.title - Page title
 * @param {React.ReactNode} props.backLabel - Where the back button goes; also its accessible name
 * @param {() => void} props.onBack
 * @param {React.ReactNode} [props.actions] - Optional buttons between the title and the back control
 * @param {string} [props.className] - Extra classes for the row
 */
export default function SubPageHeader({ title, backLabel, onBack, actions, className = '' }) {
  return (
    <div className={`sp-nav${className ? ' ' + className : ''}`}>
      <h1 className="sp-title">{title}</h1>
      {actions}
      <button
        type="button"
        onClick={onBack}
        className="iconbtn sp-back gap-1 px-0 active:scale-95 min-[641px]:w-auto min-[641px]:px-3"
      >
        <Icon name="chevronRight" /><span className="truncate text-[15px] font-semibold max-[640px]:sr-only">{backLabel}</span>
      </button>
    </div>
  )
}
