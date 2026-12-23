/** Stable, bounded filenames shared by the web build and the on-demand loader. */
export function artBucket(id) {
  let hash = 0
  for (const ch of String(id)) hash = (hash * 31 + ch.charCodeAt(0)) & 127
  return hash
}
