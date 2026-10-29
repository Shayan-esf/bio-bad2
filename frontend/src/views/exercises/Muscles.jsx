import { useNavigate } from 'react-router-dom'
import { t } from '@shared/lib/i18n/i18n.js'
import MuscleExplorer from '@domains/exercises/components/MuscleExplorer.jsx'
import { exerciseDetailSheet, addToRoutineSheet } from '@app/sheets.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'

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
