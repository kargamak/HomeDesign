import {
  DEFAULT_ROOM_DEPTH,
  DEFAULT_ROOM_WIDTH,
  type FloorPattern,
  type PlacedItem,
  type RoomConfig,
  type RoomSnapshot,
  type RotationDeg,
  type TileFloorStyle,
  type TimeOfDay,
  type WallOpening,
  type WallOpeningType,
  computeWallSegments,
  parseEdgeKey,
} from '../../shared/types'
import { getCatalogItem } from './catalog'
import { canPlaceItem } from './placement'

export const STORAGE_KEY = 'ev-tasarim-save-v1'

export interface SavedState {
  version: 1
  room: RoomConfig
  items: PlacedItem[]
  timeOfDay?: TimeOfDay
}

const VALID_PATTERNS: FloorPattern[] = [
  'solid',
  'wood',
  'herringbone',
  'parquet',
  'tile',
  'checker',
  'terrazzo',
]

const VALID_OPENINGS: WallOpeningType[] = [
  'door_wood',
  'door_glass',
  'archway',
  'window_classic',
  'window_large',
  'window_round',
]

const VALID_ROTATIONS: RotationDeg[] = [0, 90, 180, 270]
const VALID_TIMES: TimeOfDay[] = ['day', 'sunset', 'night']

function isValidHex(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)
}

export function validateAndNormalizeSnapshot(
  raw: unknown,
): { snapshot: RoomSnapshot; timeOfDay?: TimeOfDay } | null {
  if (!raw || typeof raw !== 'object') return null
  const record = raw as Record<string, unknown>
  if (!record.room || typeof record.room !== 'object') return null

  const rawRoom = record.room as Record<string, unknown>
  const widthNum =
    typeof rawRoom.width === 'number' && Number.isInteger(rawRoom.width)
      ? Math.max(4, Math.min(48, rawRoom.width))
      : DEFAULT_ROOM_WIDTH
  const depthNum =
    typeof rawRoom.depth === 'number' && Number.isInteger(rawRoom.depth)
      ? Math.max(4, Math.min(48, rawRoom.depth))
      : DEFAULT_ROOM_DEPTH

  const floorPattern: FloorPattern = VALID_PATTERNS.includes(
    rawRoom.floorPattern as FloorPattern,
  )
    ? (rawRoom.floorPattern as FloorPattern)
    : 'wood'

  const excludedCells: string[] = []
  if (Array.isArray(rawRoom.excludedCells)) {
    for (const key of rawRoom.excludedCells) {
      if (typeof key !== 'string') continue
      const [gxStr, gzStr] = key.split(',')
      const gx = Number(gxStr)
      const gz = Number(gzStr)
      if (
        Number.isInteger(gx) &&
        Number.isInteger(gz) &&
        gx >= 0 &&
        gz >= 0 &&
        gx < widthNum &&
        gz < depthNum
      ) {
        excludedCells.push(`${gx},${gz}`)
      }
    }
  }

  const interiorWalls: string[] = []
  if (Array.isArray(rawRoom.interiorWalls)) {
    for (const edgeKey of rawRoom.interiorWalls) {
      if (typeof edgeKey !== 'string') continue
      const parsed = parseEdgeKey(edgeKey)
      if (!parsed) continue
      if (
        parsed.x >= 0 &&
        parsed.z >= 0 &&
        parsed.x <= widthNum &&
        parsed.z <= depthNum
      ) {
        interiorWalls.push(edgeKey)
      }
    }
  }

  const tileOverrides: Record<string, TileFloorStyle> = {}
  if (rawRoom.tileOverrides && typeof rawRoom.tileOverrides === 'object') {
    for (const [k, val] of Object.entries(
      rawRoom.tileOverrides as Record<string, unknown>,
    )) {
      if (!val || typeof val !== 'object') continue
      const style = val as Record<string, unknown>
      if (
        isValidHex(style.floorColor) &&
        VALID_PATTERNS.includes(style.floorPattern as FloorPattern)
      ) {
        tileOverrides[k] = {
          floorColor: style.floorColor,
          floorPattern: style.floorPattern as FloorPattern,
        }
      }
    }
  }

  const baseRoom: RoomConfig = {
    width: widthNum,
    depth: depthNum,
    wallColor: isValidHex(rawRoom.wallColor) ? rawRoom.wallColor : '#F5EFE6',
    floorColor: isValidHex(rawRoom.floorColor) ? rawRoom.floorColor : '#DFC5A5',
    floorPattern,
    excludedCells: excludedCells.length > 0 ? excludedCells : undefined,
    interiorWalls: interiorWalls.length > 0 ? interiorWalls : undefined,
    tileOverrides:
      Object.keys(tileOverrides).length > 0 ? tileOverrides : undefined,
  }

  const validEdges = new Set(
    computeWallSegments(baseRoom).map((s) => s.edgeKey),
  )

  const openings: WallOpening[] = []
  if (Array.isArray(rawRoom.openings)) {
    for (const entry of rawRoom.openings) {
      if (!entry || typeof entry !== 'object') continue
      const o = entry as Record<string, unknown>
      if (
        typeof o.edgeKey === 'string' &&
        validEdges.has(o.edgeKey) &&
        VALID_OPENINGS.includes(o.type as WallOpeningType)
      ) {
        openings.push({
          id:
            typeof o.id === 'string' && o.id.length > 0
              ? o.id
              : crypto.randomUUID(),
          edgeKey: o.edgeKey,
          type: o.type as WallOpeningType,
          color: isValidHex(o.color) ? o.color : undefined,
        })
      }
    }
  }

  const room: RoomConfig = {
    ...baseRoom,
    openings: openings.length > 0 ? openings : undefined,
  }

  const rawItems = Array.isArray(record.items) ? record.items : []
  const validItems: PlacedItem[] = []

  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') continue
    const item = entry as Record<string, unknown>
    if (typeof item.catalogId !== 'string') continue
    const catalog = getCatalogItem(item.catalogId)
    if (!catalog) continue

    const x = typeof item.x === 'number' && Number.isInteger(item.x) ? item.x : -1
    const z = typeof item.z === 'number' && Number.isInteger(item.z) ? item.z : -1
    const rotation = VALID_ROTATIONS.includes(item.rotation as RotationDeg)
      ? (item.rotation as RotationDeg)
      : 0

    if (!canPlaceItem({ catalogId: catalog.id, x, z, rotation }, room, validItems)) {
      continue
    }

    validItems.push({
      id:
        typeof item.id === 'string' && item.id.length > 0
          ? item.id
          : crypto.randomUUID(),
      catalogId: catalog.id,
      x,
      z,
      rotation,
      color: isValidHex(item.color) ? item.color : catalog.defaultColor,
      note:
        typeof item.note === 'string' && item.note.trim().length > 0
          ? item.note.slice(0, 200)
          : undefined,
    })
  }

  const timeOfDay = VALID_TIMES.includes(record.timeOfDay as TimeOfDay)
    ? (record.timeOfDay as TimeOfDay)
    : undefined

  return {
    snapshot: { room, items: validItems },
    timeOfDay,
  }
}

export function loadSavedState(): {
  snapshot: RoomSnapshot
  timeOfDay?: TimeOfDay
} | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return validateAndNormalizeSnapshot(JSON.parse(raw))
  } catch {
    return null
  }
}

export function saveStateToStorage(state: {
  room: RoomConfig
  items: PlacedItem[]
  timeOfDay: TimeOfDay
}): void {
  try {
    const payload: SavedState = {
      version: 1,
      room: state.room,
      items: state.items,
      timeOfDay: state.timeOfDay,
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // Depolama kotası veya gizli sekme kısıtlarında sessizce yoksay
  }
}

export function downloadRoomJson(
  room: RoomConfig,
  items: PlacedItem[],
  timeOfDay: TimeOfDay,
): void {
  const payload: SavedState = {
    version: 1,
    room,
    items,
    timeOfDay,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'ev-tasarimi.json'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function parseRoomJsonFile(
  text: string,
): { snapshot: RoomSnapshot; timeOfDay?: TimeOfDay } | null {
  try {
    return validateAndNormalizeSnapshot(JSON.parse(text))
  } catch {
    return null
  }
}
