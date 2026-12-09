import { useNavigate, useParams } from 'react-router-dom'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { PageHeader } from '@shared/ui'
import { TOOLS_BY_ID, ToolDetailPanel } from '@domains/tools/index.js'

export default function ToolDetailView() {
  const { toolId } = useParams()
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const meta = TOOLS_BY_ID[toolId] || TOOLS_BY_ID.rm

  return (
    <div className="narrow pb-28">
      <PageHeader
        title={isFa ? meta.titleFa : meta.titleEn}
        subtitle={isFa ? meta.descFa : meta.descEn}
        icon="sliders"
        iconColor="blue"
        iconSize="md"
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/tools'))}
      />
      <ToolDetailPanel key={meta.id} toolId={meta.id} />
    </div>
  )
}
