/* Prepares a built mobile dist/ for the Online APK:
 *   - removes local exercise-media/ (190 MB) and models/ (38 MB) so they are NOT packaged in the APK
 *   - writes android-catalog-media-origin.txt so CatalogMediaClient.java streams and caches them
 *     from the BioPad HTTPS server.
 *
 * Usage: node scripts/prepare-mobile-online.mjs [distDir] [serverUrl] */
import { rmSync, writeFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

const DEFAULT_SERVER_URL = 'https://bio.delbandcare.com:9443'

const distDir = resolve(process.argv[2] || 'dist')
const rawUrl = process.argv[3] || process.env.VITE_SERVER_URL || DEFAULT_SERVER_URL

let origin
try {
  const parsed = new URL(rawUrl)
  if (parsed.protocol !== 'https:' || !parsed.host) {
    throw new Error('must use https:')
  }
  origin = parsed.origin
} catch {
  console.error(`Invalid server URL "${rawUrl}". Pass an HTTPS origin (e.g. ${DEFAULT_SERVER_URL}).`)
  process.exit(1)
}

if (!existsSync(distDir)) {
  console.error(`Build directory not found: ${distDir}`)
  process.exit(1)
}

for (const folder of ['exercise-media', 'models']) {
  const target = join(distDir, folder)
  if (existsSync(target)) {
    rmSync(target, { recursive: true, force: true })
  }
}

const configPath = join(distDir, 'android-catalog-media-origin.txt')
writeFileSync(configPath, origin, 'utf8')
console.log(`Prepared Online mobile bundle in ${distDir} (origin: ${origin}; excluded exercise-media/ and models/).`)
