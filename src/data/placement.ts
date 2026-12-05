import {
  type PlacedItem,
  type RoomConfig,
  type RotationDeg,
  computeWallSegments,
  isCellActive,
  makeEdgeKey,
} from '../../shared/types'
import { type CatalogItem, getCatalogItem } from './catalog'

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function nextRotation(rotation: RotationDeg): RotationDeg {
  return ((rotation + 90) % 360) as RotationDeg
}

export function getEffectiveSize(
  item: Pick<CatalogItem, 'width' | 'depth'>,
  rotation: RotationDeg,
): { width: number; depth: number } {
  if (rotation === 90 || rotation === 270) {
    return { width: item.depth, depth: item.width }
  }
  return { width: item.width, depth: item.depth }
}

export function itemToWorldCenter(
  x: number,
  z: number,
  effW: number,
  effD: number,
  roomWidth: number,
  roomDepth: number,
): { x: number; z: number } {
  return {
    x: x - roomWidth / 2 + effW / 2,
    z: z - roomDepth / 2 + effD / 2,
  }
}

export function snapFloorPlacement(
  wx: number,
  wz: number,
  catalogItem: CatalogItem,
  rotation: RotationDeg,
  room: RoomConfig,
): { x: number; z: number } {
  const eff = getEffectiveSize(catalogItem, rotation)
  const rawX = Math.round(wx + room.width / 2 - eff.width / 2)
  const rawZ = Math.round(wz + room.depth / 2 - eff.depth / 2)

  return {
    x: clamp(rawX, 0, Math.max(0, room.width - eff.width)),
    z: clamp(rawZ, 0, Math.max(0, room.depth - eff.depth)),
  }
}

export function snapWallPlacement(
  wx: number,
  wz: number,
  catalogItem: CatalogItem,
  room: RoomConfig,
): { x: number; z: number; rotation: RotationDeg } {
  const segments = computeWallSegments(room)
  const span = catalogItem.width

  let best: { x: number; z: number; rotation: RotationDeg; dist: number } | null =
    null

  for (const seg of segments) {
    const sx =
      seg.orientation === 'h'
        ? seg.x - room.width / 2 + 0.5
        : seg.x - room.width / 2
    const sz =
      seg.orientation === 'v'
        ? seg.z - room.depth / 2 + 0.5
        : seg.z - room.depth / 2

    const dist = Math.hypot(wx - sx, wz - sz)

    let candX = 0
    let candZ = 0
    let rotation: RotationDeg = 0

    if (seg.orientation === 'h') {
      const rawX = Math.round(wx + room.width / 2 - span / 2)
      candX = clamp(rawX, 0, Math.max(0, room.width - span))
      if (seg.facing === 'north') {
        candZ = seg.z
        rotation = 0
      } else if (seg.facing === 'south') {
        candZ = seg.z - 1
        rotation = 180
      } else {
        // İç duvar: farenin bulunduğu tarafa yasla
        if (wz < sz) {
          candZ = seg.z - 1
          rotation = 180
        } else {
          candZ = seg.z
          rotation = 0
        }
      }
    } else {
      const rawZ = Math.round(wz + room.depth / 2 - span / 2)
      candZ = clamp(rawZ, 0, Math.max(0, room.depth - span))
      if (seg.facing === 'west') {
        candX = seg.x
        rotation = 90
      } else if (seg.facing === 'east') {
        candX = seg.x - 1
        rotation = 270
      } else {
        if (wx < sx) {
          candX = seg.x - 1
          rotation = 270
        } else {
          candX = seg.x
          rotation = 90
        }
      }
    }

    if (
      canPlaceItem(
        { catalogId: catalogItem.id, x: candX, z: candZ, rotation },
        room,
        [],
      )
    ) {
      if (!best || dist < best.dist) {
        best = { x: candX, z: candZ, rotation, dist }
      }
    }
  }

  if (best) {
    return { x: best.x, z: best.z, rotation: best.rotation }
  }

  return {
    x: clamp(Math.round(wx + room.width / 2 - span / 2), 0, Math.max(0, room.width - span)),
    z: 0,
    rotation: 0,
  }
}

export function canPlaceItem(
  candidate: {
    catalogId: string
    x: number
    z: number
    rotation: RotationDeg
  },
  room: RoomConfig,
  items: PlacedItem[],
  ignoreItemId?: string,
): boolean {
  const catalogItem = getCatalogItem(candidate.catalogId)
  if (!catalogItem) return false

  const eff = getEffectiveSize(catalogItem, candidate.rotation)

  if (
    candidate.x < 0 ||
    candidate.z < 0 ||
    candidate.x + eff.width > room.width ||
    candidate.z + eff.depth > room.depth
  ) {
    return false
  }

  // Tüm ayak izi kareleri aktif olmalı
  for (let cz = candidate.z; cz < candidate.z + eff.depth; cz++) {
    for (let cx = candidate.x; cx < candidate.x + eff.width; cx++) {
      if (!isCellActive(room, cx, cz)) return false
    }
  }

  // Çok kareli eşya iç duvarları delip geçemez
  if (room.interiorWalls && room.interiorWalls.length > 0) {
    const interiorSet = new Set(room.interiorWalls)
    for (let cz = candidate.z; cz < candidate.z + eff.depth; cz++) {
      for (let cx = candidate.x; cx < candidate.x + eff.width - 1; cx++) {
        if (interiorSet.has(makeEdgeKey('v', cx + 1, cz))) return false
      }
    }
    for (let cz = candidate.z; cz < candidate.z + eff.depth - 1; cz++) {
      for (let cx = candidate.x; cx < candidate.x + eff.width; cx++) {
        if (interiorSet.has(makeEdgeKey('h', cx, cz + 1))) return false
      }
    }
  }

  for (const other of items) {
    if (ignoreItemId && other.id === ignoreItemId) continue
    const otherCatalog = getCatalogItem(other.catalogId)
    if (!otherCatalog || otherCatalog.layer !== catalogItem.layer) continue

    const otherEff = getEffectiveSize(otherCatalog, other.rotation)
    const overlaps =
      candidate.x < other.x + otherEff.width &&
      candidate.x + eff.width > other.x &&
      candidate.z < other.z + otherEff.depth &&
      candidate.z + eff.depth > other.z

    if (overlaps) return false
  }

  return true
}

export function tryRotateItem(
  item: PlacedItem,
  room: RoomConfig,
  items: PlacedItem[],
): { x: number; z: number; rotation: RotationDeg } | null {
  const catalogItem = getCatalogItem(item.catalogId)
  if (!catalogItem) return null

  const rotated = nextRotation(item.rotation)

  if (catalogItem.layer === 'wall') {
    const span = catalogItem.width
    let targetX = item.x
    let targetZ = item.z

    if (rotated === 0) {
      targetZ = 0
      targetX = clamp(item.x, 0, Math.max(0, room.width - span))
    } else if (rotated === 180) {
      targetZ = Math.max(0, room.depth - 1)
      targetX = clamp(item.x, 0, Math.max(0, room.width - span))
    } else if (rotated === 90) {
      targetX = 0
      targetZ = clamp(item.z, 0, Math.max(0, room.depth - span))
    } else {
      targetX = Math.max(0, room.width - 1)
      targetZ = clamp(item.z, 0, Math.max(0, room.depth - span))
    }

    if (
      canPlaceItem(
        { catalogId: item.catalogId, x: targetX, z: targetZ, rotation: rotated },
        room,
        items,
        item.id,
      )
    ) {
      return { x: targetX, z: targetZ, rotation: rotated }
    }
    return null
  }

  const eff = getEffectiveSize(catalogItem, rotated)
  const clampedX = clamp(item.x, 0, Math.max(0, room.width - eff.width))
  const clampedZ = clamp(item.z, 0, Math.max(0, room.depth - eff.depth))

  if (
    canPlaceItem(
      { catalogId: item.catalogId, x: clampedX, z: clampedZ, rotation: rotated },
      room,
      items,
      item.id,
    )
  ) {
    return { x: clampedX, z: clampedZ, rotation: rotated }
  }

  return null
}
