import { useNavigate } from 'react-router-dom'
import { t } from '../../lib/i18n/i18n.js'
import MuscleExplorer from '../../components/exercises/MuscleExplorer.jsx'
import { exerciseDetailSheet, addToRoutineSheet } from '../../sheets.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'

export default function Muscles() {
  const nav = useNavigate()
  return <>
    <PageHeader
      title={t('Explore muscles')}
      subtitle={t('Choose a muscle to see exercises that train it.')}
      icon="figureStrength"
      iconColor="blue"
      onBack={() => nav('/library')}
    />

    <MuscleExplorer onDetail={exerciseDetailSheet} onPlan={addToRoutineSheet} />
  </>
}
