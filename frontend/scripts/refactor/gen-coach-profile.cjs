const fs = require('fs')
const path = require('path')

const ROOT = 'D:/code/new-sport 2/frontend'
const BASE = path.join(ROOT, 'src/domains/coaching/features/profile')
const SRC = path.join(BASE, 'CoachProfileSettingsModal.jsx')
const plan = JSON.parse(fs.readFileSync('C:/Users/Shaya/AppData/Local/Temp/coach-profile-plan.json', 'utf8'))

const IMPORT_LINES = {
  Icon: "import Icon from '@shared/ui/Icon.jsx'",
  toPersianDigits: "import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'",
  formatToman: "import { formatToman } from '@shared/lib/i18n/format.js'",
  PRODUCT_CATEGORIES: "import { PRODUCT_CATEGORIES } from '../constants/coach-profile-constants.js'",
}

const TAB_KEYS = {
  CoachPackagesTab: 'packages',
  CoachHonorsTab: 'honors',
  CoachCaseStudiesTab: 'case-studies',
  CoachSubscriptionsTab: 'history',
  CoachProfileInfoTab: 'profile',
  CoachSocialTab: 'socials',
}

const src = fs.readFileSync(SRC, 'utf8')
const lines = src.split('\n')

// 1. constants module
const constantsSrc = `export const PRODUCT_CATEGORIES = [
  { id: 'workout', label: 'برنامه تمرینی' },
  { id: 'diet', label: 'رژیم غذایی و مکمل' },
  { id: 'combo', label: 'پکیج ترکیبی تمرین و تغذیه' },
  { id: 'private_session', label: 'جلسه تمرینی خصوصی (آنلاین/حضوری)' },
  { id: 'vip', label: 'کوچینگ VIP و پایش اختصاصی' },
  { id: 'corrective', label: 'حرکات اصلاحی و توانبخشی' },
  { id: 'consultation', label: 'مشاوره آنلاین' },
]
`
fs.mkdirSync(path.join(BASE, 'constants'), { recursive: true })
fs.mkdirSync(path.join(BASE, 'components'), { recursive: true })
fs.writeFileSync(path.join(BASE, 'constants/coach-profile-constants.js'), constantsSrc)

// 2. generate components
const results = []
for (const tab of plan) {
  const jsxLines = lines.slice(tab.startLine, tab.endLine - 1).map(l => l.startsWith('          ') ? l.slice(10) : l)
  const jsxText = jsxLines.join('\n')
  const imports = tab.free.filter(n => IMPORT_LINES[n])
  const props = tab.free.filter(n => !IMPORT_LINES[n])

  const compSrc = `${imports.map(n => IMPORT_LINES[n]).join('\n')}
${imports.length ? '' : ''}
export default function ${tab.name}({
${props.map(p => '  ' + p + ',').join('\n')}
}) {
  return (
${jsxText}
  )
}
`
  fs.writeFileSync(path.join(BASE, tab.file), compSrc)
  results.push({ ...tab, props, imports })
}

// 3. rewrite parent from bottom to top
let out = lines.slice()
for (let i = results.length - 1; i >= 0; i--) {
  const tab = results[i]
  const tabKey = TAB_KEYS[tab.name]
  const call = [
    `        {activeTab === '${tabKey}' && (`,
    `          <${tab.name}`,
    ...tab.props.map(p => `            ${p}={${p}}`),
    `          />`,
    `        )}`,
  ]
  out.splice(tab.startLine - 1, tab.endLine - tab.startLine + 1, ...call)
}

let text = out.join('\n')

// 4. replace PRODUCT_CATEGORIES const block with import + re-export
const constStart = text.indexOf('export const PRODUCT_CATEGORIES = [')
const constEnd = text.indexOf(']\n', constStart) + 2
text = text.slice(0, constStart) +
  "import { PRODUCT_CATEGORIES } from './constants/coach-profile-constants.js'\n\n" +
  "export { PRODUCT_CATEGORIES }\n" +
  text.slice(constEnd)

// 5. add component imports after the coach-media import block
const importAnchor = "} from '@domains/coaching/lib/coach-media.js'\n"
text = text.replace(
  importAnchor,
  importAnchor + results.map(t => `import ${t.name} from './${t.file.replace(/\\\\/g, '/')}'\n`).join('')
)

fs.writeFileSync(SRC, text)
console.log('written. parent lines:', text.split('\n').length)
results.forEach(t => console.log(t.name, 'props:', t.props.length, 'imports:', t.imports.join(',')))
