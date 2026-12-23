import { readFileSync, realpathSync, unlinkSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { artBucket } from '../src/domains/media/lib/art-bucket.js'

const original = 'models/exercise-art-fallback.json'

/** Split the bundled catalogue, leaving the editable public source untouched. */
export function exerciseArt() {
  let source
  let groups
  function readGroups() {
    const { art } = JSON.parse(readFileSync(source, 'utf8'))
    const maps = Array.from({ length: 128 }, () => Object.create(null))
    for (const [id, frames] of Object.entries(art)) maps[artBucket(id)][id] = frames
    return maps.map(map => JSON.stringify({ art: map }))
  }
  return {
    name: 'exercise-art-buckets',
    configResolved(config) { source = join(config.publicDir, original) },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const match = /^\/models\/exercise-art\/(\d{1,3})\.json$/.exec(req.url)
        if (!match || Number(match[1]) >= 128) return next()
        groups ??= readGroups()
        res.setHeader('Content-Type', 'application/json')
        res.end(groups[Number(match[1])])
      })
      server.watcher.on('change', () => { groups = null })
    },
    generateBundle() {
      readGroups().forEach((data, index) => {
        this.emitFile({ type: 'asset', fileName: 'models/exercise-art/' + index + '.json', source: data })
      })
    },
    writeBundle(options) {
      // Vite copies public/ wholesale. Only omit its identical build copy, never the source.
      if (!options.dir) return
      const copy = join(options.dir, original)
      if (!existsSync(copy) || realpathSync(copy) === realpathSync(source)) return
      if (readFileSync(copy).equals(readFileSync(source))) unlinkSync(copy)
    },
  }
}
