'use client'

import { useStore } from '@/lib/store'
import { BadgeInfo, Flame, Star, TrendingUp } from 'lucide-react'

const badgeIconMap: Record<string, React.ReactNode> = {
  '🔥': <Flame className="w-3 h-3" />,
  '⭐': <Star className="w-3 h-3" />,
  '🚀': <TrendingUp className="w-3 h-3" />,
  'ℹ️': <BadgeInfo className="w-3 h-3" />,
}

function getProductColor(name: string): string {
  const lower = name.toLowerCase()
  if (lower.includes('youtube')) return '#FF0000'
  if (lower.includes('spotify')) return '#1DB954'
  if (lower.includes('canva')) return '#7C4DFF'
  if (lower.includes('netflix')) return '#E50914'
  if (lower.includes('disney')) return '#113CCF'
  if (lower.includes('adobe')) return '#FF0000'
  return '#FFE156'
}

function getProductIcon(name: string): string {
  const lower = name.toLowerCase()
  if (lower.includes('youtube')) return '▶️'
  if (lower.includes('spotify')) return '🎵'
  if (lower.includes('canva')) return '🎨'
  if (lower.includes('netflix')) return '🎬'
  if (lower.includes('disney')) return '🏰'
  if (lower.includes('adobe')) return '✏️'
  return '📱'
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

export default function ProductCard({ product }: { product: any }) {
  const { setSelectedProductId, setCurrentView } = useStore()
  const color = getProductColor(product.name)
  const icon = getProductIcon(product.name)
  const minPrice = product.variants?.length
    ? Math.min(...product.variants.map((v: any) => v.price))
    : 0

  return (
    <button
      onClick={() => {
        setSelectedProductId(product.id)
        setCurrentView('product-detail')
      }}
      className="w-full text-left"
    >
      <div className="neu-card overflow-hidden group">
        {/* Product visual header */}
        <div
          className="relative h-28 sm:h-32 flex items-center justify-center border-b-3 border-[#1a1a1a]"
          style={{ background: color }}
        >
          <span className="text-5xl sm:text-6xl drop-shadow-lg group-hover:scale-110 transition-transform duration-300">
            {icon}
          </span>

          {/* Badges */}
          {product.badges?.length > 0 && (
            <div className="absolute top-2 right-2 flex flex-col gap-1">
              {product.badges.map((pb: any) => (
                <span
                  key={pb.badge.id}
                  className="neu-badge text-white"
                  style={{ background: pb.badge.color }}
                >
                  {pb.badge.icon} {pb.badge.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-black leading-tight">{product.name}</h3>
              {product.category && (
                <span className="text-xs font-bold text-muted-foreground mt-0.5 inline-block">
                  {product.category.icon} {product.category.name}
                </span>
              )}
            </div>
          </div>

          {product.description && (
            <p className="text-sm text-muted-foreground mt-2 line-clamp-2 font-medium">
              {product.description}
            </p>
          )}

          {/* Price & variants info */}
          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold text-muted-foreground">Mulai dari</p>
              <p className="text-xl font-black">{formatPrice(minPrice)}</p>
            </div>
            {product.variants?.length > 0 && (
              <span className="neu-badge bg-neu-green text-[#1a1a1a]">
                {product.variants.length} Varian
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  )
}

export { formatPrice, getProductColor, getProductIcon }
