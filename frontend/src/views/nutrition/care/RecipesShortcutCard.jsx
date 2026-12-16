import { Link } from 'react-router-dom'
import { Icon } from '@shared/ui'
import '@shared/ui/card-header.css'
import { appBase } from '@shared/api/app-base.js'
import './recipes-shortcut.css'

const RECIPE_3D_ITEMS = [
  { file: 'peek-recipe-stew.png', position: 'left-[5%] top-[11%] w-[25%] -rotate-6' },
  { file: 'peek-pan.webp', position: 'right-[3%] top-[8%] w-[24%] rotate-6' },
  { file: 'peek-recipe-salad.png', position: 'left-[52%] top-[14%] w-[26%] rotate-3' },
  { file: 'peek-recipe-chicken.png', position: 'left-[24%] top-[27%] w-[33%] -rotate-3' },
]

export default function RecipesShortcutCard({ isFa = true }) {
  const base = appBase().replace(/\/$/, '')

  return (
    <Link
      to="/recipes"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'دستور پخت‌های سالم و ایرانی' : 'Healthy & Iranian Recipes'}
      className="group relative mb-4 block no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-[28px]"
    >
      <div
        className="card emerald relative isolate !mb-0 overflow-hidden !p-0 transition-all duration-200 group-hover:shadow-md active:scale-[0.99]"
        data-tone="emerald"
      >
        <div className="relative bg-gradient-to-b from-emerald-500/15 to-transparent">
          <div dir="ltr" aria-hidden="true" className="recipe-tray relative mx-auto aspect-[3/1] w-full max-w-[480px]">
            {RECIPE_3D_ITEMS.map(item => (
              <img
                key={item.file}
                src={`${base}/img/${item.file}`}
                alt=""
                loading="lazy"
                decoding="async"
                className={`absolute ${item.position} h-auto select-none drop-shadow-md motion-safe:transition-transform motion-safe:group-hover:-translate-y-1`}
              />
            ))}
          </div>
        </div>

        {/* Clean footer matching CardHeader's floating circular open button */}
        <div
          className="card-header-core relative flex items-center justify-between gap-3 px-4 pt-2 pb-4"
          style={{ marginBottom: 0 }}
        >
          <div className="min-w-0">
            <h3 className="m-0 text-[16px] sm:text-[17px] font-black tracking-tight text-[var(--label)]">
              {isFa ? 'دستور پخت‌های سالم و ایرانی' : 'Healthy & Persian Recipes'}
            </h3>
            <p className="m-0 mt-0.5 text-[12px] font-semibold leading-5 text-[var(--label-2)]">
              {isFa
                ? 'غذاهای خوشمزه با کالری و ارزش غذایی مشخص'
                : 'Delicious meals with calories and nutrition details'}
            </p>
          </div>

          <span aria-hidden className="card-circle-open-btn card-header-open-btn shrink-0">
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} />
          </span>
        </div>
      </div>
    </Link>
  )
}
