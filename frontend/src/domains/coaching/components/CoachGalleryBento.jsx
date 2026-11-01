import BentoGallery from '@shared/ui/BentoGallery.jsx'

export default function CoachGalleryBento({ images = [], isFa = true }) {
  return <BentoGallery images={images} isFa={isFa} accent="amber" maxBento={6} />
}
