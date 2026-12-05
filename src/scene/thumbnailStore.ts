const thumbnailCache = new Map<string, string>()
const itemListeners = new Map<string, Set<(url: string) => void>>()
const queue: string[] = []
const queuedSet = new Set<string>()
const wakeListeners = new Set<() => void>()

/**
 * Returns a cached data URL for the given catalog item if already rendered.
 */
export function getThumbnail(catalogId: string): string | undefined {
  return thumbnailCache.get(catalogId)
}

/**
 * Queues a catalog item for offscreen thumbnail rendering if not cached yet,
 * and subscribes to receive its PNG data URL once ready.
 */
export function subscribeThumbnail(
  catalogId: string,
  onReady: (url: string) => void,
): () => void {
  const cached = thumbnailCache.get(catalogId)
  if (cached) {
    onReady(cached)
    return () => {}
  }

  let listeners = itemListeners.get(catalogId)
  if (!listeners) {
    listeners = new Set()
    itemListeners.set(catalogId, listeners)
  }
  listeners.add(onReady)

  if (!queuedSet.has(catalogId)) {
    queuedSet.add(catalogId)
    queue.push(catalogId)
    wakeListeners.forEach((cb) => cb())
  }

  return () => {
    const current = itemListeners.get(catalogId)
    if (!current) return
    current.delete(onReady)
    if (current.size === 0) {
      itemListeners.delete(catalogId)
    }
  }
}

/**
 * Pops the next pending catalog ID for the offscreen studio renderer.
 */
export function dequeueNextThumbnail(): string | undefined {
  while (queue.length > 0) {
    const nextId = queue.shift()!
    queuedSet.delete(nextId)
    if (!thumbnailCache.has(nextId)) {
      return nextId
    }
  }
  return undefined
}

/**
 * Publishes a rendered PNG data URL to the cache and notifies waiting cards.
 */
export function publishThumbnail(catalogId: string, url: string): void {
  thumbnailCache.set(catalogId, url)
  const listeners = itemListeners.get(catalogId)
  if (listeners) {
    listeners.forEach((cb) => cb(url))
    itemListeners.delete(catalogId)
  }
}

/**
 * Notifies the studio controller whenever new items enter the render queue.
 */
export function subscribeQueueWake(cb: () => void): () => void {
  wakeListeners.add(cb)
  return () => {
    wakeListeners.delete(cb)
  }
}
