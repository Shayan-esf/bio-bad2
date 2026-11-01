const fs = require('fs')
const path = require('path')

const ROOT = 'D:/code/new-sport 2/frontend'
const BASE = path.join(ROOT, 'src/domains/coaching/features/profile')
const SRC = path.join(BASE, 'CoachProfileSettingsModal.jsx')
const lines = fs.readFileSync(SRC, 'utf8').split('\n')

const startLine = 536
const endLine = 648
const jsx = lines.slice(startLine - 1, endLine).map(l => (l.startsWith('        ') ? l.slice(8) : l)).join('\n')

const comp = `import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CoachProfileSettingsHeader({
  activeTab,
  setActiveTab,
  onClose,
  pendingRequest,
  packages,
  honors,
  caseStudies,
}) {
  return (
${jsx}
  )
}
`
fs.writeFileSync(path.join(BASE, 'components/CoachProfileSettingsHeader.jsx'), comp)

const call = [
  `        <CoachProfileSettingsHeader`,
  `          activeTab={activeTab}`,
  `          setActiveTab={setActiveTab}`,
  `          onClose={onClose}`,
  `          pendingRequest={pendingRequest}`,
  `          packages={packages}`,
  `          honors={honors}`,
  `          caseStudies={caseStudies}`,
  `        />`,
]
lines.splice(startLine - 1, endLine - startLine + 1, ...call)
let text = lines.join('\n')
text = text.replace(
  "import CoachPackagesTab from './components/CoachPackagesTab.jsx'",
  "import CoachProfileSettingsHeader from './components/CoachProfileSettingsHeader.jsx'\nimport CoachPackagesTab from './components/CoachPackagesTab.jsx'"
)
fs.writeFileSync(SRC, text)
console.log('parent lines:', text.split('\n').length)
