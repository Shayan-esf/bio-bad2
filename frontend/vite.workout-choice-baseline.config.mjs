import { execFileSync } from 'node:child_process'
import { mergeConfig } from 'vite'
import config from './vite.config.js'

const changed = [
  'src/domains/today/features/workout-hero/components/HeroHeader.jsx',
  'src/domains/today/features/workout-hero/components/RestReasonSheet.jsx',
  'src/domains/workout/sheets/day-sheets.jsx',
]
const sources = new Map(changed.map(path => [
  path, execFileSync('git', ['show', 'HEAD:frontend/' + path], { encoding: 'utf8' }),
]))

export default mergeConfig(config, {
  plugins: [{
    name: 'workout-choice-baseline',
    enforce: 'pre',
    load(id) {
      const path = changed.find(candidate => id.endsWith('/' + candidate))
      return sources.get(path)
    },
  }],
})
