'use client'

import { useStore } from '@/lib/store'
import { Download } from 'lucide-react'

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
  const isDigital = product.type === 'digital'
  const color = isDigital ? '#6CB4EE' : getProductColor(product.name)
  const icon = isDigital ? '💾' : getProductIcon(product.name)
  const minPrice = product.variants?.length
    ? Math.min(...product.variants.map((v: any) => v.price))
    : 0

  const hasImage = product.imageUrl && product.imageUrl.trim() !== ''

  return (
    <button
      onClick={() => {
        setSelectedProductId(product.id)
        setCurrentView('product-detail')
      }}
      className="w-full text-left"
    >
      <div className="neu-card overflow-hidden group">
        {/* Square product visual - 1:1 aspect ratio */}
        <div
          className="relative aspect-square flex items-center justify-center border-b-3 border-[#1a1a1a] overflow-hidden"
          style={{ background: color }}
        >
          {hasImage ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
          ) : (
            <span className="text-6xl sm:text-7xl drop-shadow-lg group-hover:scale-110 transition-transform duration-300">
              {icon}
            </span>
          )}

          {/* Product type badge - top left */}
          {isDigital && (
            <div className="absolute top-2 left-2 z-10">
              <span className="neu-badge bg-neu-blue text-white text-[10px] flex items-center gap-1">
                <Download className="w-3 h-3" /> Digital
              </span>
            </div>
          )}

          {/* Badges - top right */}
          {product.badges?.length > 0 && (
            <div className="absolute top-2 right-2 flex flex-col gap-1 z-10">
              {product.badges.map((pb: any) => {
                const badge = pb.badge
                const isGradient = !!(badge.gradientFrom && badge.gradientTo)
                const bgStyle = isGradient
                  ? { background: `linear-gradient(135deg, ${badge.gradientFrom}, ${badge.gradientTo})` }
                  : { background: badge.color }
                return (
                  <span
                    key={badge.id}
                    className="neu-badge-animated text-white text-[10px]"
                    style={bgStyle}
                  >
                    {badge.iconType === 'gif' && badge.gifUrl ? (
                      <span className="neu-badge-gif">
                        <img src={badge.gifUrl} alt="" className="w-3.5 h-3.5 object-contain" />
                      </span>
                    ) : badge.icon ? (
                      <span>{badge.icon}</span>
                    ) : null}
                    {badge.name}
                  </span>
                )
              })}
            </div>
          )}

          {/* Price tag - bottom left */}
          <div className="absolute bottom-2 left-2 z-10">
            <span className="neu-badge bg-white text-[#1a1a1a] text-xs font-black">
              {formatPrice(minPrice)}
            </span>
          </div>
        </div>

        {/* Product info - compact */}
        <div className="p-3">
          <h3 className="text-sm font-black leading-tight truncate">{product.name}</h3>
          <div className="flex items-center justify-between mt-1">
            {product.category && (
              <span className="text-[10px] font-bold text-muted-foreground truncate">
                {product.category.icon} {product.category.name}
              </span>
            )}
            {product.variants?.length > 0 && (
              <span className="text-[10px] font-bold text-muted-foreground shrink-0 ml-1">
                {product.variants.length} varian
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  )
}

export { formatPrice, getProductColor, getProductIcon }
