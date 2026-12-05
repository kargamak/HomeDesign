export const TILE_METERS = 0.5
export const DEFAULT_ROOM_WIDTH = 12
export const DEFAULT_ROOM_DEPTH = 12
export const WALL_HEIGHT = 5
export const WALL_THICKNESS = 0.35
export const FLOOR_THICKNESS = 0.3
export const BASEBOARD_HEIGHT = 0.22

export type RotationDeg = 0 | 90 | 180 | 270
export type FloorPattern =
  | 'solid'
  | 'wood'
  | 'herringbone'
  | 'parquet'
  | 'tile'
  | 'checker'
  | 'terrazzo'
export type ViewMode = 'iso' | '3d'
export type TimeOfDay = 'day' | 'sunset' | 'night'
export type IsoQuarter = 0 | 1 | 2 | 3

export type WallOpeningType =
  | 'door_wood'
  | 'door_glass'
  | 'archway'
  | 'window_classic'
  | 'window_large'
  | 'window_round'

export interface WallOpening {
  id: string
  edgeKey: string
  type: WallOpeningType
  color?: string
}

export interface TileFloorStyle {
  floorColor: string
  floorPattern: FloorPattern
}

export type WallVisibilityMode = 'auto' | 'half' | 'full'

export interface RoomConfig {
  width: number
  depth: number
  wallColor: string
  floorColor: string
  floorPattern: FloorPattern
  excludedCells?: string[]
  interiorWalls?: string[]
  openings?: WallOpening[]
  tileOverrides?: Record<string, TileFloorStyle>
}

export interface PlacedItem {
  id: string
  catalogId: string
  x: number
  z: number
  rotation: RotationDeg
  color: string
  lockedBy?: string
  note?: string
}

export interface PlayerPresence {
  id: string
  name: string
  color: string
  cursor: { x: number; z: number } | null
  selectedItemId: string | null
}

export interface RoomSnapshot {
  room: RoomConfig
  items: PlacedItem[]
}

export interface CoopRoomState {
  room: RoomConfig
  items: PlacedItem[]
  timeOfDay: TimeOfDay
  revision: number
}

export type ClientToServerMessage =
  | {
      type: 'join'
      name: string
      color: string
      initialState?: {
        room: RoomConfig
        items: PlacedItem[]
        timeOfDay: TimeOfDay
      }
    }
  | {
      type: 'state_sync'
      room: RoomConfig
      items: PlacedItem[]
      timeOfDay: TimeOfDay
      baseRevision: number
    }
  | {
      type: 'presence_update'
      cursor: { x: number; z: number } | null
      selectedItemId: string | null
      name?: string
      color?: string
    }

export type ServerToClientMessage =
  | {
      type: 'welcome'
      selfId: string
      state: CoopRoomState | null
      players: PlayerPresence[]
    }
  | {
      type: 'state_broadcast'
      senderId: string
      state: CoopRoomState
    }
  | {
      type: 'presence_broadcast'
      players: PlayerPresence[]
    }

export type WallFacing = 'north' | 'south' | 'west' | 'east' | 'interior'

export interface WallSegment {
  edgeKey: string
  orientation: 'h' | 'v'
  x: number
  z: number
  kind: 'exterior' | 'interior'
  facing: WallFacing
}

export function cellKey(gx: number, gz: number): string {
  return `${gx},${gz}`
}

export function makeEdgeKey(
  orientation: 'h' | 'v',
  x: number,
  z: number,
): string {
  return `${orientation}:${x}:${z}`
}

export function parseEdgeKey(
  key: string,
): { orientation: 'h' | 'v'; x: number; z: number } | null {
  const parts = key.split(':')
  if (parts.length !== 3) return null
  const orientation = parts[0]
  if (orientation !== 'h' && orientation !== 'v') return null
  const x = Number(parts[1])
  const z = Number(parts[2])
  if (!Number.isInteger(x) || !Number.isInteger(z)) return null
  return { orientation, x, z }
}

export function isCellActive(room: RoomConfig, gx: number, gz: number): boolean {
  if (gx < 0 || gz < 0 || gx >= room.width || gz >= room.depth) return false
  if (!room.excludedCells || room.excludedCells.length === 0) return true
  return !room.excludedCells.includes(cellKey(gx, gz))
}

export function computeWallSegments(room: RoomConfig): WallSegment[] {
  const excluded = new Set(room.excludedCells ?? [])
  const interiorSet = new Set(room.interiorWalls ?? [])
  const active = (gx: number, gz: number) =>
    gx >= 0 &&
    gz >= 0 &&
    gx < room.width &&
    gz < room.depth &&
    !excluded.has(cellKey(gx, gz))

  const segments: WallSegment[] = []

  // Yatay kenarlar (h:x:z)
  for (let z = 0; z <= room.depth; z++) {
    for (let x = 0; x < room.width; x++) {
      const northActive = active(x, z - 1)
      const southActive = active(x, z)
      const edgeKey = makeEdgeKey('h', x, z)

      if (northActive && !southActive) {
        segments.push({
          edgeKey,
          orientation: 'h',
          x,
          z,
          kind: 'exterior',
          facing: 'south',
        })
      } else if (!northActive && southActive) {
        segments.push({
          edgeKey,
          orientation: 'h',
          x,
          z,
          kind: 'exterior',
          facing: 'north',
        })
      } else if (northActive && southActive && interiorSet.has(edgeKey)) {
        segments.push({
          edgeKey,
          orientation: 'h',
          x,
          z,
          kind: 'interior',
          facing: 'interior',
        })
      }
    }
  }

  // Dikey kenarlar (v:x:z)
  for (let z = 0; z < room.depth; z++) {
    for (let x = 0; x <= room.width; x++) {
      const westActive = active(x - 1, z)
      const eastActive = active(x, z)
      const edgeKey = makeEdgeKey('v', x, z)

      if (westActive && !eastActive) {
        segments.push({
          edgeKey,
          orientation: 'v',
          x,
          z,
          kind: 'exterior',
          facing: 'east',
        })
      } else if (!westActive && eastActive) {
        segments.push({
          edgeKey,
          orientation: 'v',
          x,
          z,
          kind: 'exterior',
          facing: 'west',
        })
      } else if (westActive && eastActive && interiorSet.has(edgeKey)) {
        segments.push({
          edgeKey,
          orientation: 'v',
          x,
          z,
          kind: 'interior',
          facing: 'interior',
        })
      }
    }
  }

  return segments
}

export function getFloodFilledRoomCells(
  room: RoomConfig,
  startGx: number,
  startGz: number,
): { gx: number; gz: number }[] {
  if (!isCellActive(room, startGx, startGz)) return []

  const interiorSet = new Set(room.interiorWalls ?? [])
  const visited = new Set<string>([cellKey(startGx, startGz)])
  const queue: { gx: number; gz: number }[] = [{ gx: startGx, gz: startGz }]
  const result: { gx: number; gz: number }[] = []

  while (queue.length > 0) {
    const curr = queue.shift()!
    result.push(curr)

    const neighbors: { gx: number; gz: number; edgeKey: string }[] = [
      { gx: curr.gx, gz: curr.gz - 1, edgeKey: makeEdgeKey('h', curr.gx, curr.gz) },
      { gx: curr.gx, gz: curr.gz + 1, edgeKey: makeEdgeKey('h', curr.gx, curr.gz + 1) },
      { gx: curr.gx - 1, gz: curr.gz, edgeKey: makeEdgeKey('v', curr.gx, curr.gz) },
      { gx: curr.gx + 1, gz: curr.gz, edgeKey: makeEdgeKey('v', curr.gx + 1, curr.gz) },
    ]

    for (const next of neighbors) {
      if (!isCellActive(room, next.gx, next.gz)) continue
      if (interiorSet.has(next.edgeKey)) continue
      const key = cellKey(next.gx, next.gz)
      if (visited.has(key)) continue
      visited.add(key)
      queue.push({ gx: next.gx, gz: next.gz })
    }
  }

  return result
}

/**
 * Grid kare indeksini (gx, gz) oda merkezli dünya koordinatına (y = 0) çevirir.
 */
export function gridToWorld(
  gx: number,
  gz: number,
  width = DEFAULT_ROOM_WIDTH,
  depth = DEFAULT_ROOM_DEPTH,
): { x: number; z: number } {
  return {
    x: gx - width / 2 + 0.5,
    z: gz - depth / 2 + 0.5,
  }
}

/**
 * Dünya koordinatını (wx, wz) en yakın grid kare indeksine (gx, gz) çevirir.
 */
export function worldToGrid(
  wx: number,
  wz: number,
  width = DEFAULT_ROOM_WIDTH,
  depth = DEFAULT_ROOM_DEPTH,
): { gx: number; gz: number } {
  return {
    gx: Math.floor(wx + width / 2),
    gz: Math.floor(wz + depth / 2),
  }
}
