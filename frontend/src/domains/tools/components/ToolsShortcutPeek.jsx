import { HomeFolderImagePeek } from '@shared/ui/HomeFolder.jsx'

const TOOL_WIDGETS = [
  { name: 'plate', lift: 2, angle: 12 },
  { name: 'pace-predictor', lift: 4, angle: 7, optional: true },
  { name: 'cal', lift: 8, angle: 0 },
  { name: 'hr-zones', lift: 3, angle: -7 },
  { name: 'sleep-cycles', lift: 2, angle: -12 },
]

export default function ToolsShortcutPeek() {
  return <HomeFolderImagePeek items={TOOL_WIDGETS} assetFolder="tool-peeks" className="home-folder-peek-tools" />
}
