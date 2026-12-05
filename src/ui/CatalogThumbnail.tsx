import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { CatalogItem } from '../data/catalog'
import { getThumbnail, subscribeThumbnail } from '../scene/thumbnailStore'

interface CatalogThumbnailProps {
  item: CatalogItem
  fallbackIcon: ReactNode
}

/**
 * Displays a lazily generated 3D isometric PNG preview for a catalog item,
 * triggering offscreen rendering only once the card approaches the viewport.
 */
export function CatalogThumbnail({ item, fallbackIcon }: CatalogThumbnailProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(
    () => typeof IntersectionObserver === 'undefined',
  )
  const [url, setUrl] = useState<string | undefined>(() =>
    getThumbnail(item.id),
  )

  useEffect(() => {
    if (inView) return
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '140px' },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [inView])

  useEffect(() => {
    const cached = getThumbnail(item.id)
    if (cached) {
      setUrl(cached)
      return
    }
    setUrl(undefined)
    if (!inView) return

    return subscribeThumbnail(item.id, (readyUrl) => {
      setUrl(readyUrl)
    })
  }, [inView, item.id])

  const backdropClass =
    item.style === 'cyber' ? 'bg-slate-900/90' : 'bg-stone-100/85'

  return (
    <div
      ref={containerRef}
      className={`relative flex h-24 w-full items-center justify-center overflow-hidden rounded-lg ${backdropClass}`}
    >
      {url ? (
        <img
          src={url}
          alt={item.name}
          draggable={false}
          className="h-full w-full object-contain p-1 select-none"
        />
      ) : (
        <div className="flex items-center justify-center opacity-45 animate-pulse">
          {fallbackIcon}
        </div>
      )}
    </div>
  )
}
