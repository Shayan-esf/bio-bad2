// Preserve custom editorial covers while upgrading the original seeded covers.
const originalCovers = {
  "art_2": "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=800&q=80",
  "bio-basics-strength-training": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=85",
  "bio-basics-progressive-overload": "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1000&q=85",
  "bio-basics-protein": "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1000&q=85",
  "bio-basics-calorie-balance": "https://images.unsplash.com/photo-1494597564530-871f2b93ac55?auto=format&fit=crop&w=1000&q=85",
  "bio-basics-sleep": "https://images.unsplash.com/photo-1511295742362-92c96b124e52?auto=format&fit=crop&w=1000&q=85",
  "bio-basics-hydration": "https://images.unsplash.com/photo-1532634896-26909d0d4b52?auto=format&fit=crop&w=1000&q=85",
  "bio-basics-caffeine": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=85",
  "bio-basics-creatine": "https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=1000&q=85",
  "bio-basics-hrv": "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=85",
  "bio-basics-rpe-rir": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=85",
  "bio-basics-soreness": "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1000&q=85",
  "bio-basics-supplement-labels": "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?auto=format&fit=crop&w=1000&q=85"
}

export function articleCoverUrl(article) {
  const cover = article?.coverImage
  return cover && originalCovers[article?.id] === cover
    ? `/img/blog-covers/${article.id === 'art_2' ? 'podcast-sleep' : article.id}.webp`
    : cover
}
