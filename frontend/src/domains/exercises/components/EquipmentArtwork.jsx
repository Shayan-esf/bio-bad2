import Icon from '@shared/ui/Icon.jsx'
import { equipmentIcon } from '../lib/equipment.js'
import './equipment-artwork.css'

const equipmentArtwork = [
  ['body weight', 'dumbbell', 'cable', 'barbell', 'ez barbell', 'trap bar'],
  ['kettlebell', 'landmine', 'leverage machine', 'smith machine', 'sled machine', 'assisted'],
  ['band', 'suspension trainer', 'weighted', 'weight plate', 'medicine ball', 'stability ball'],
  ['bosu ball', 'sandbag', 'rope', 'roller', 'wheel roller', 'clubbell'],
  ['macebell', 'elliptical machine', 'stationary bike', 'skierg machine', 'stepmill machine', 'upper body ergometer'],
  ['tire', 'hammer', 'bench', 'pull-up bar', 'olympic barbell'],
]

const artworkByEquipment = Object.fromEntries(equipmentArtwork.flatMap((group, sheet) =>
  group.map((name, index) => [name, { sheet, index }]),
))
artworkByEquipment['resistance band'] = artworkByEquipment.band

export default function EquipmentArtwork({ equipment }) {
  const artwork = artworkByEquipment[equipment]
  if (!artwork) return <Icon name={equipmentIcon(equipment)} />
  return <span className="filter-equipment-art" aria-hidden="true" style={{
    backgroundImage: `url("${import.meta.env.BASE_URL}img/exercise-equipment/sheet-${artwork.sheet}.webp")`,
    backgroundPosition: `${(artwork.index % 3) * 50}% ${Math.floor(artwork.index / 3) * 100}%`,
  }} />
}
