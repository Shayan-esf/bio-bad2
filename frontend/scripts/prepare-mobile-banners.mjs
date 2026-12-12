// Keep legacy PNG URLs available on the web, but omit their larger copies from mobile.
import { readdirSync, rmSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

const dir = join(resolve(process.argv[2] || 'dist'), 'img', 'challenge-banners')
if (!existsSync(dir)) throw new Error(`Challenge banners missing: ${dir}`)
for (const name of readdirSync(dir).filter(name => name.endsWith('.png'))) {
  if (!existsSync(join(dir, name.replace(/\.png$/, '.webp')))) throw new Error(`Missing WebP for ${name}`)
  rmSync(join(dir, name))
}
