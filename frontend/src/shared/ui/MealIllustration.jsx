const positions = { breakfast: 0, lunch: 1, dinner: 2, snack: 3 }

export default function MealIllustration({ slot, size = 32 }) {
  const index = positions[slot]
  if (index == null) return null
  return <span aria-hidden="true" style={{ display: 'block', width: size, height: size, flex: 'none', backgroundImage: 'url(/assets/health-icons/meal-slots.webp)', backgroundSize: '400% 100%', backgroundPosition: `${index * 100 / 3}% center`, backgroundRepeat: 'no-repeat' }} />
}
