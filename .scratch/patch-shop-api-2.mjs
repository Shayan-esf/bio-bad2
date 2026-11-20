import { readFileSync, writeFileSync } from 'node:fs'

const file = 'api/modules/shop/routes.js'
let text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')

function rep(oldText, newText) {
  const hits = text.split(oldText).length - 1
  if (hits !== 1) throw new Error(`expected 1 hit, got ${hits}: ${oldText.slice(0, 80)}`)
  text = text.replace(oldText, newText)
}

rep(
`    const id = str(entry?.id || entry?.label).slice(0, 40)`,
`    const id = str(entry?.id).slice(0, 40)`)

rep(
`  function offersForCoach(coachId) {`,
`  // A coach may only attach tags the owner actually defined; the label is re-read from settings so a
  // renamed tag renders with its current title.
  function taxonomyTags(list) {
    const allowed = new Map(shopTaxonomy().tags.map(tag => [tag.id, tag.label]))
    return normalizeTags(list)
      .filter(tag => allowed.has(tag.id))
      .map(tag => ({ id: tag.id, label: allowed.get(tag.id) }))
  }

  function offersForCoach(coachId) {`)

text = text.split('normalizeTags(body.tags)').join('taxonomyTags(body.tags)')

writeFileSync(file, text.replace(/\n/g, '\r\n'), 'utf8')
console.log('patched taxonomy tags')
