import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, useLang } from '@shared/lib/i18n/i18n.js'
import './introTour.css'

export default function IntroSlideContent({ slide, children }) {
  useLang()
  const [selected, setSelected] = useState(0)
  const { features, title, accent } = slide
  const [, image, description] = features?.[selected] ?? ['', slide.image]
  const advance = () => setSelected(value => (value + 1) % features.length)

  return (
    <section className="tour-scene" style={{ '--accent': accent }}>
      <div className="tour-stage">
        <div className="tour-orbit" aria-hidden="true">
          <div className="tour-ring" />
          <Icon name="sparkles" size={26} />
          <div className="tour-object" key={image}>
            <img src={`/assets/health-icons/${image}.webp`} alt="" draggable={false} />
          </div>
          {!features && <strong>{fmtNum(20)}%</strong>}
        </div>
        {features && <button type="button" aria-label={t('Show next feature')} onClick={advance} />}
      </div>
      <div className="tour-copy">
        <h1>{t(title)}</h1>
        {features ? (
          <>
            <p aria-live="polite"><span key={image}>{t(description)}</span></p>
            <div className="tour-options" role="group" aria-label={t(title)}>
              {features.map(([label, asset], i) => (
                <button key={asset} type="button" aria-pressed={i === selected} onClick={() => setSelected(i)}>
                  {t(label)}
                </button>
              ))}
            </div>
          </>
        ) : children}
      </div>
    </section>
  )
}
