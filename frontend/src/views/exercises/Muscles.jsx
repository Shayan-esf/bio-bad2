import { useNavigate } from 'react-router-dom'
import { t } from '../../lib/i18n/i18n.js'
import MuscleExplorer from '../../components/exercises/MuscleExplorer.jsx'
import { exerciseDetailSheet, addToRoutineSheet } from '../../sheets.jsx'
import Icon from '../../components/ui/Icon.jsx'

export default function Muscles() {
  const nav = useNavigate()
  return <>
    <div className="hdr muscles-hdr">
      <div className="muscles-hdr-title">
        <h1>{t('Explore muscles')}</h1>
        <div className="sub">{t('Choose a muscle to see exercises that train it.')}</div>
      </div>
      <button className="iconbtn muscles-back-btn" onClick={() => nav('/library')} aria-label={t('Exercises')}>
        <Icon name="chevronLeft" />
      </button>
    </div>

    <MuscleExplorer onDetail={exerciseDetailSheet} onPlan={addToRoutineSheet} />
  </>
}
