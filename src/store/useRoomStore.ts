import { create } from 'zustand'
import {
  DEFAULT_ROOM_DEPTH,
  DEFAULT_ROOM_WIDTH,
  type FloorPattern,
  type IsoQuarter,
  type PlacedItem,
  type RoomConfig,
  type RoomSnapshot,
  type RotationDeg,
  type TileFloorStyle,
  type TimeOfDay,
  type ViewMode,
  type WallOpening,
  type WallOpeningType,
  type WallVisibilityMode,
  cellKey,
  computeWallSegments,
  getFloodFilledRoomCells,
  isCellActive,
  makeEdgeKey,
  parseEdgeKey,
} from '../../shared/types'
import {
  type DesignStyle,
  getCatalogItem,
  getStyleVariantId,
} from '../data/catalog'
import { loadSavedState, saveStateToStorage } from '../data/persistence'
import {
  canPlaceItem,
  clamp,
  nextRotation,
  tryRotateItem,
} from '../data/placement'
import { isItemLockedByPartner, useCoopStore } from './useCoopStore'

export type BuildTool =
  | 'floor_toggle'
  | 'wall_toggle'
  | 'opening_place'
  | 'room_paint'
  | 'room_draw'
  | null

export type RoomConnector = 'door_wood' | 'archway' | 'open'

const MAX_LOT_WIDTH = 48
const MAX_LOT_DEPTH = 48
const MAX_HISTORY = 50
const COLOR_DEBOUNCE_MS = 600

const DEFAULT_ROOM: RoomConfig = {
  width: DEFAULT_ROOM_WIDTH,
  depth: DEFAULT_ROOM_DEPTH,
  wallColor: '#F5EFE6',
  floorColor: '#DFC5A5',
  floorPattern: 'wood',
  openings: [
    { id: 'win-1', edgeKey: 'h:5:0', type: 'window_classic' },
    { id: 'win-2', edgeKey: 'h:6:0', type: 'window_classic' },
  ],
}

interface RoomState {
  room: RoomConfig
  items: PlacedItem[]
  selectedItemId: string | null
  placingCatalogId: string | null
  placingRotation: RotationDeg
  placingColor: string
  movingItemId: string | null
  movingRotation: RotationDeg

  buildTool: BuildTool
  roomDrawConnector: RoomConnector
  buildDragHint: string | null
  selectedOpeningType: WallOpeningType | 'remove'
  paintFloorColor: string
  paintFloorPattern: FloorPattern
  wallVisibilityMode: WallVisibilityMode

  photoMode: boolean
  viewMode: ViewMode
  isoQuarter: IsoQuarter
  showGrid: boolean
  timeOfDay: TimeOfDay
  past: RoomSnapshot[]
  future: RoomSnapshot[]

  setViewMode: (mode: ViewMode) => void
  toggleViewMode: () => void
  rotateIsoLeft: () => void
  rotateIsoRight: () => void
  setTimeOfDay: (time: TimeOfDay) => void
  toggleGrid: () => void
  setPhotoMode: (active: boolean) => void
  togglePhotoMode: () => void

  setBuildTool: (tool: BuildTool) => void
  setRoomDrawConnector: (connector: RoomConnector) => void
  setBuildDragHint: (hint: string | null) => void
  setSelectedOpeningType: (type: WallOpeningType | 'remove') => void
  setPaintBrush: (
    partial: Partial<{ floorColor: string; floorPattern: FloorPattern }>,
  ) => void
  setWallVisibilityMode: (mode: WallVisibilityMode) => void
  cycleWallVisibilityMode: () => void

  updateRoomConfig: (partial: Partial<RoomConfig>) => void
  resizeRoom: (width: number, depth: number) => void
  loadSnapshot: (snapshot: RoomSnapshot, timeOfDay?: TimeOfDay) => void
  applyRemoteSnapshot: (
    room: RoomConfig,
    items: PlacedItem[],
    timeOfDay: TimeOfDay,
  ) => void

  toggleFloorCell: (gx: number, gz: number) => void
  applyFloorRect: (
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    mode: 'add' | 'remove',
  ) => void
  toggleInteriorWall: (edgeKey: string) => void
  applyInteriorWalls: (edgeKeys: string[], mode: 'add' | 'remove') => void
  setWallOpening: (edgeKey: string, type: WallOpeningType | null) => void
  paintRoomTiles: (gx: number, gz: number) => void
  drawCustomRoom: (
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    connector?: RoomConnector,
  ) => void
  addManualRoom: (options: {
    direction: 'east' | 'west' | 'south' | 'north'
    width: number
    depth: number
    connector: RoomConnector
  }) => void
  addConnectedRoom: (direction: 'east' | 'south') => void
  mergeAllRooms: () => void

  startPlacing: (
    catalogId: string,
    initialRotation?: RotationDeg,
    initialColor?: string,
  ) => void
  cancelPlacing: () => void
  rotatePlacing: () => void
  placeItem: (x: number, z: number, overrideRotation?: RotationDeg) => void

  selectItem: (id: string | null) => void
  startMoving: (id: string) => void
  cancelMoving: () => void
  rotateMoving: () => void
  commitMove: (x: number, z: number, overrideRotation?: RotationDeg) => void

  rotateSelectedItem: () => void
  updateItemColor: (id: string, color: string) => void
  updateItemStyle: (id: string, style: DesignStyle) => void
  updateItemNote: (id: string, note: string) => void
  deleteItem: (id: string) => void
  clearItems: () => void

  undo: () => void
  redo: () => void
}

function cloneRoom(room: RoomConfig): RoomConfig {
  return {
    ...room,
    excludedCells: room.excludedCells ? [...room.excludedCells] : undefined,
    interiorWalls: room.interiorWalls ? [...room.interiorWalls] : undefined,
    openings: room.openings ? room.openings.map((o) => ({ ...o })) : undefined,
    tileOverrides: room.tileOverrides ? { ...room.tileOverrides } : undefined,
  }
}

function cloneSnapshot(room: RoomConfig, items: PlacedItem[]): RoomSnapshot {
  return {
    room: cloneRoom(room),
    items: items.map((item) => ({ ...item })),
  }
}

function pruneInvalidState(
  room: RoomConfig,
  items: PlacedItem[],
): { room: RoomConfig; items: PlacedItem[] } {
  const validSegments = computeWallSegments(room)
  const validEdgeSet = new Set(validSegments.map((s) => s.edgeKey))
  const interiorValidSet = new Set(
    validSegments.filter((s) => s.kind === 'interior').map((s) => s.edgeKey),
  )

  const interiorWalls = (room.interiorWalls ?? []).filter((key) =>
    interiorValidSet.has(key),
  )

  const openings = (room.openings ?? []).filter((o) =>
    validEdgeSet.has(o.edgeKey),
  )

  let tileOverrides: Record<string, TileFloorStyle> | undefined
  if (room.tileOverrides) {
    const cleaned: Record<string, TileFloorStyle> = {}
    for (const [k, style] of Object.entries(room.tileOverrides)) {
      const [gxStr, gzStr] = k.split(',')
      if (isCellActive(room, Number(gxStr), Number(gzStr))) {
        cleaned[k] = style
      }
    }
    if (Object.keys(cleaned).length > 0) tileOverrides = cleaned
  }

  const nextRoom: RoomConfig = {
    ...room,
    excludedCells:
      room.excludedCells && room.excludedCells.length > 0
        ? room.excludedCells
        : undefined,
    interiorWalls: interiorWalls.length > 0 ? interiorWalls : undefined,
    openings: openings.length > 0 ? openings : undefined,
    tileOverrides,
  }

  const keptItems: PlacedItem[] = []
  for (const item of items) {
    if (
      canPlaceItem(
        {
          catalogId: item.catalogId,
          x: item.x,
          z: item.z,
          rotation: item.rotation,
        },
        nextRoom,
        keptItems,
      )
    ) {
      keptItems.push(item)
    }
  }

  return { room: nextRoom, items: keptItems }
}

/**
 * Dikdörtgen mevcut arsa sınırlarının dışına taşıyorsa arsayı büyütür ve
 * gerekirse mevcut tüm kare, duvar, açıklık ve eşyaları (shiftX, shiftZ) kaydırır.
 */
function expandAndShiftRoom(
  room: RoomConfig,
  items: PlacedItem[],
  minX: number,
  minZ: number,
  maxX: number,
  maxZ: number,
): {
  room: RoomConfig
  items: PlacedItem[]
  rectX0: number
  rectZ0: number
  rectX1: number
  rectZ1: number
} {
  const oldW = room.width
  const oldD = room.depth
  const shiftX =
    minX < 0 ? Math.min(-minX, Math.max(0, MAX_LOT_WIDTH - oldW)) : 0
  const shiftZ =
    minZ < 0 ? Math.min(-minZ, Math.max(0, MAX_LOT_DEPTH - oldD)) : 0

  const newW = Math.min(MAX_LOT_WIDTH, Math.max(oldW + shiftX, maxX + 1 + shiftX))
  const newD = Math.min(MAX_LOT_DEPTH, Math.max(oldD + shiftZ, maxZ + 1 + shiftZ))

  const rectX0 = Math.max(0, minX + shiftX)
  const rectZ0 = Math.max(0, minZ + shiftZ)
  const rectX1 = Math.min(newW - 1, maxX + shiftX)
  const rectZ1 = Math.min(newD - 1, maxZ + shiftZ)

  if (shiftX === 0 && shiftZ === 0 && newW === oldW && newD === oldD) {
    return {
      room: cloneRoom(room),
      items: items.map((item) => ({ ...item })),
      rectX0,
      rectZ0,
      rectX1,
      rectZ1,
    }
  }

  const nextExcluded: string[] = []
  for (let nz = 0; nz < newD; nz++) {
    for (let nx = 0; nx < newW; nx++) {
      const ox = nx - shiftX
      const oz = nz - shiftZ
      const wasActive =
        ox >= 0 &&
        oz >= 0 &&
        ox < oldW &&
        oz < oldD &&
        isCellActive(room, ox, oz)
      if (!wasActive) {
        nextExcluded.push(cellKey(nx, nz))
      }
    }
  }

  const nextInterior = (room.interiorWalls ?? [])
    .map((key) => {
      const p = parseEdgeKey(key)
      return p ? makeEdgeKey(p.orientation, p.x + shiftX, p.z + shiftZ) : null
    })
    .filter((k): k is string => k !== null)

  const nextOpenings = (room.openings ?? [])
    .map((o) => {
      const p = parseEdgeKey(o.edgeKey)
      return p
        ? { ...o, edgeKey: makeEdgeKey(p.orientation, p.x + shiftX, p.z + shiftZ) }
        : null
    })
    .filter((o): o is WallOpening => o !== null)

  let nextOverrides: Record<string, TileFloorStyle> | undefined
  if (room.tileOverrides) {
    nextOverrides = {}
    for (const [k, style] of Object.entries(room.tileOverrides)) {
      const [gx, gz] = k.split(',').map(Number)
      nextOverrides[cellKey(gx + shiftX, gz + shiftZ)] = style
    }
  }

  const nextRoom: RoomConfig = {
    ...room,
    width: newW,
    depth: newD,
    excludedCells: nextExcluded.length > 0 ? nextExcluded : undefined,
    interiorWalls: nextInterior.length > 0 ? nextInterior : undefined,
    openings: nextOpenings.length > 0 ? nextOpenings : undefined,
    tileOverrides: nextOverrides,
  }

  const nextItems = items.map((item) => ({
    ...item,
    x: item.x + shiftX,
    z: item.z + shiftZ,
  }))

  return {
    room: nextRoom,
    items: nextItems,
    rectX0,
    rectZ0,
    rectX1,
    rectZ1,
  }
}

function buildCustomRoomState(
  state: RoomState,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  connector: RoomConnector,
): Partial<RoomState> | null {
  const minX = Math.min(x0, x1)
  const maxX = Math.max(x0, x1)
  const minZ = Math.min(z0, z1)
  const maxZ = Math.max(z0, z1)

  const expanded = expandAndShiftRoom(
    state.room,
    state.items,
    minX,
    minZ,
    maxX,
    maxZ,
  )
  const { rectX0, rectZ0, rectX1, rectZ1 } = expanded
  if (rectX0 > rectX1 || rectZ0 > rectZ1) return null

  const draftRoom = expanded.room
  const excludedSet = new Set(draftRoom.excludedCells ?? [])
  for (let z = rectZ0; z <= rectZ1; z++) {
    for (let x = rectX0; x <= rectX1; x++) {
      excludedSet.delete(cellKey(x, z))
    }
  }
  draftRoom.excludedCells = Array.from(excludedSet)

  // Yeni oda içindeki eski iç duvarları temizle
  const insideEdges = new Set<string>()
  for (let z = rectZ0; z <= rectZ1; z++) {
    for (let x = rectX0 + 1; x <= rectX1; x++) {
      insideEdges.add(makeEdgeKey('v', x, z))
    }
  }
  for (let z = rectZ0 + 1; z <= rectZ1; z++) {
    for (let x = rectX0; x <= rectX1; x++) {
      insideEdges.add(makeEdgeKey('h', x, z))
    }
  }

  const wallSet = new Set(
    (draftRoom.interiorWalls ?? []).filter((k) => !insideEdges.has(k)),
  )
  let openings = (draftRoom.openings ?? []).filter(
    (o) => !insideEdges.has(o.edgeKey),
  )

  // Mevcut diğer odalarla paylaşılan dış kenarlar
  const northShared: string[] = []
  const southShared: string[] = []
  const westShared: string[] = []
  const eastShared: string[] = []

  for (let x = rectX0; x <= rectX1; x++) {
    if (isCellActive(draftRoom, x, rectZ0 - 1)) {
      northShared.push(makeEdgeKey('h', x, rectZ0))
    }
    if (isCellActive(draftRoom, x, rectZ1 + 1)) {
      southShared.push(makeEdgeKey('h', x, rectZ1 + 1))
    }
  }
  for (let z = rectZ0; z <= rectZ1; z++) {
    if (isCellActive(draftRoom, rectX0 - 1, z)) {
      westShared.push(makeEdgeKey('v', rectX0, z))
    }
    if (isCellActive(draftRoom, rectX1 + 1, z)) {
      eastShared.push(makeEdgeKey('v', rectX1 + 1, z))
    }
  }

  const allShared = [...northShared, ...southShared, ...westShared, ...eastShared]

  if (connector === 'open') {
    for (const edge of allShared) {
      wallSet.delete(edge)
    }
    const sharedSet = new Set(allShared)
    openings = openings.filter((o) => !sharedSet.has(o.edgeKey))
  } else {
    for (const edge of allShared) {
      wallSet.add(edge)
    }
    const sides = [northShared, southShared, westShared, eastShared].filter(
      (s) => s.length > 0,
    )
    if (sides.length > 0) {
      sides.sort((a, b) => b.length - a.length)
      const bestSide = sides[0]
      const openingSet = new Set(openings.map((o) => o.edgeKey))
      const alreadyHasPass = bestSide.some((e) => openingSet.has(e))
      if (!alreadyHasPass) {
        const midEdge = bestSide[Math.floor(bestSide.length / 2)]
        openings.push({
          id: crypto.randomUUID(),
          edgeKey: midEdge,
          type: connector,
        })
      }
    }
  }

  draftRoom.interiorWalls = Array.from(wallSet)
  draftRoom.openings = openings.length > 0 ? openings : undefined

  const pruned = pruneInvalidState(draftRoom, expanded.items)
  const snapshot = cloneSnapshot(state.room, state.items)

  return {
    room: pruned.room,
    items: pruned.items,
    selectedItemId: null,
    buildDragHint: null,
    past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
    future: [],
  }
}

let lastColorEditKey = ''
let lastColorEditTime = 0

function shouldRecordColorHistory(key: string): boolean {
  const now = Date.now()
  const record =
    key !== lastColorEditKey || now - lastColorEditTime > COLOR_DEBOUNCE_MS
  lastColorEditKey = key
  lastColorEditTime = now
  return record
}

const initialSaved =
  typeof window !== 'undefined' ? loadSavedState() : null

export const useRoomStore = create<RoomState>((set) => ({
  room: initialSaved ? initialSaved.snapshot.room : DEFAULT_ROOM,
  items: initialSaved ? initialSaved.snapshot.items : [],
  selectedItemId: null,
  placingCatalogId: null,
  placingRotation: 0,
  placingColor: '#D9A79C',
  movingItemId: null,
  movingRotation: 0,

  buildTool: null,
  roomDrawConnector: 'door_wood',
  buildDragHint: null,
  selectedOpeningType: 'door_wood',
  paintFloorColor: '#C6D2C5',
  paintFloorPattern: 'tile',
  wallVisibilityMode: 'auto',

  photoMode: false,
  viewMode: 'iso',
  isoQuarter: 0,
  showGrid: true,
  timeOfDay: initialSaved?.timeOfDay ?? 'day',
  past: [],
  future: [],

  setViewMode: (mode) => set({ viewMode: mode }),

  toggleViewMode: () =>
    set((state) => ({
      viewMode: state.viewMode === 'iso' ? '3d' : 'iso',
    })),

  rotateIsoLeft: () =>
    set((state) => ({
      isoQuarter: ((state.isoQuarter + 3) % 4) as IsoQuarter,
    })),

  rotateIsoRight: () =>
    set((state) => ({
      isoQuarter: ((state.isoQuarter + 1) % 4) as IsoQuarter,
    })),

  setTimeOfDay: (time) => set({ timeOfDay: time }),

  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),

  setPhotoMode: (active) =>
    set({
      photoMode: active,
      placingCatalogId: null,
      movingItemId: null,
      selectedItemId: null,
      buildTool: null,
      buildDragHint: null,
    }),

  togglePhotoMode: () =>
    set((state) => ({
      photoMode: !state.photoMode,
      placingCatalogId: null,
      movingItemId: null,
      selectedItemId: null,
      buildTool: null,
      buildDragHint: null,
    })),

  setBuildTool: (tool) =>
    set({
      buildTool: tool,
      buildDragHint: null,
      placingCatalogId: null,
      movingItemId: null,
      selectedItemId: null,
    }),

  setRoomDrawConnector: (connector) => set({ roomDrawConnector: connector }),

  setBuildDragHint: (hint) => set({ buildDragHint: hint }),

  setSelectedOpeningType: (type) => set({ selectedOpeningType: type }),

  setPaintBrush: (partial) =>
    set((state) => ({
      paintFloorColor: partial.floorColor ?? state.paintFloorColor,
      paintFloorPattern: partial.floorPattern ?? state.paintFloorPattern,
    })),

  setWallVisibilityMode: (mode) => set({ wallVisibilityMode: mode }),

  cycleWallVisibilityMode: () =>
    set((state) => {
      const order: WallVisibilityMode[] = ['auto', 'half', 'full']
      const idx = order.indexOf(state.wallVisibilityMode)
      return { wallVisibilityMode: order[(idx + 1) % order.length] }
    }),

  updateRoomConfig: (partial) =>
    set((state) => {
      const colorKey = partial.wallColor
        ? 'room:wallColor'
        : partial.floorColor
          ? 'room:floorColor'
          : ''
      const record = colorKey ? shouldRecordColorHistory(colorKey) : true
      const nextRoom = { ...state.room, ...partial }
      if (!record) {
        return { room: nextRoom }
      }
      const snapshot = cloneSnapshot(state.room, state.items)
      return {
        room: nextRoom,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  resizeRoom: (width, depth) =>
    set((state) => {
      if (state.room.width === width && state.room.depth === depth) {
        return state
      }
      const snapshot = cloneSnapshot(state.room, state.items)
      const draftRoom = cloneRoom(state.room)
      draftRoom.width = width
      draftRoom.depth = depth
      if (draftRoom.excludedCells) {
        draftRoom.excludedCells = draftRoom.excludedCells.filter((k) => {
          const [gx, gz] = k.split(',').map(Number)
          return gx >= 0 && gz >= 0 && gx < width && gz < depth
        })
      }

      const adjustedItems = state.items.map((item) => {
        const catalog = getCatalogItem(item.catalogId)
        if (!catalog || catalog.layer !== 'wall') return item
        if (item.rotation === 0) {
          return {
            ...item,
            x: clamp(item.x, 0, Math.max(0, width - catalog.width)),
          }
        }
        if (item.rotation === 180) {
          return {
            ...item,
            z: Math.max(0, depth - 1),
            x: clamp(item.x, 0, Math.max(0, width - catalog.width)),
          }
        }
        if (item.rotation === 90) {
          return {
            ...item,
            z: clamp(item.z, 0, Math.max(0, depth - catalog.width)),
          }
        }
        return {
          ...item,
          x: Math.max(0, width - 1),
          z: clamp(item.z, 0, Math.max(0, depth - catalog.width)),
        }
      })

      const pruned = pruneInvalidState(draftRoom, adjustedItems)

      return {
        room: pruned.room,
        items: pruned.items,
        selectedItemId: null,
        movingItemId: null,
        placingCatalogId: null,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  loadSnapshot: (incoming, timeOfDay) =>
    set((state) => {
      const snapshot = cloneSnapshot(state.room, state.items)
      return {
        room: cloneRoom(incoming.room),
        items: incoming.items.map((item) => ({ ...item })),
        timeOfDay: timeOfDay ?? state.timeOfDay,
        selectedItemId: null,
        movingItemId: null,
        placingCatalogId: null,
        buildTool: null,
        buildDragHint: null,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  applyRemoteSnapshot: (room, items, timeOfDay) =>
    set((state) => {
      const nextItems = items.map((item) => ({ ...item }))
      const selectedStillExists =
        state.selectedItemId !== null &&
        nextItems.some((item) => item.id === state.selectedItemId)
      const movingStillExists =
        state.movingItemId !== null &&
        nextItems.some((item) => item.id === state.movingItemId)

      return {
        room: cloneRoom(room),
        items: nextItems,
        timeOfDay,
        selectedItemId: selectedStillExists ? state.selectedItemId : null,
        movingItemId: movingStillExists ? state.movingItemId : null,
      }
    }),

  toggleFloorCell: (gx, gz) =>
    set((state) => {
      const mode = isCellActive(state.room, gx, gz) ? 'remove' : 'add'
      const expanded = expandAndShiftRoom(state.room, state.items, gx, gz, gx, gz)
      const draftRoom = expanded.room
      const excluded = new Set(draftRoom.excludedCells ?? [])
      const totalCells = draftRoom.width * draftRoom.depth

      if (mode === 'add') {
        excluded.delete(cellKey(expanded.rectX0, expanded.rectZ0))
      } else {
        if (totalCells - excluded.size <= 1) return state
        excluded.add(cellKey(expanded.rectX0, expanded.rectZ0))
      }

      const snapshot = cloneSnapshot(state.room, state.items)
      draftRoom.excludedCells = Array.from(excluded)
      const pruned = pruneInvalidState(draftRoom, expanded.items)

      return {
        room: pruned.room,
        items: pruned.items,
        selectedItemId: null,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  applyFloorRect: (x0, z0, x1, z1, mode) =>
    set((state) => {
      const minX = Math.min(x0, x1)
      const maxX = Math.max(x0, x1)
      const minZ = Math.min(z0, z1)
      const maxZ = Math.max(z0, z1)

      if (mode === 'add') {
        const expanded = expandAndShiftRoom(
          state.room,
          state.items,
          minX,
          minZ,
          maxX,
          maxZ,
        )
        const draftRoom = expanded.room
        const excluded = new Set(draftRoom.excludedCells ?? [])
        let changed =
          draftRoom.width !== state.room.width ||
          draftRoom.depth !== state.room.depth

        for (let z = expanded.rectZ0; z <= expanded.rectZ1; z++) {
          for (let x = expanded.rectX0; x <= expanded.rectX1; x++) {
            const key = cellKey(x, z)
            if (excluded.has(key)) {
              excluded.delete(key)
              changed = true
            }
          }
        }
        if (!changed) return { buildDragHint: null }

        const snapshot = cloneSnapshot(state.room, state.items)
        draftRoom.excludedCells = Array.from(excluded)
        const pruned = pruneInvalidState(draftRoom, expanded.items)
        return {
          room: pruned.room,
          items: pruned.items,
          selectedItemId: null,
          buildDragHint: null,
          past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
          future: [],
        }
      }

      // mode === 'remove'
      const draftRoom = cloneRoom(state.room)
      const excluded = new Set(draftRoom.excludedCells ?? [])
      const total = draftRoom.width * draftRoom.depth
      let changed = false

      for (let z = Math.max(0, minZ); z <= Math.min(draftRoom.depth - 1, maxZ); z++) {
        for (let x = Math.max(0, minX); x <= Math.min(draftRoom.width - 1, maxX); x++) {
          const key = cellKey(x, z)
          if (!excluded.has(key) && total - excluded.size > 1) {
            excluded.add(key)
            changed = true
          }
        }
      }
      if (!changed) return { buildDragHint: null }

      const snapshot = cloneSnapshot(state.room, state.items)
      draftRoom.excludedCells = Array.from(excluded)
      const pruned = pruneInvalidState(draftRoom, state.items)

      return {
        room: pruned.room,
        items: pruned.items,
        selectedItemId: null,
        buildDragHint: null,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  toggleInteriorWall: (edgeKey) =>
    set((state) => {
      const parsed = parseEdgeKey(edgeKey)
      if (!parsed) return state

      const bothActive =
        parsed.orientation === 'h'
          ? isCellActive(state.room, parsed.x, parsed.z - 1) &&
            isCellActive(state.room, parsed.x, parsed.z)
          : isCellActive(state.room, parsed.x - 1, parsed.z) &&
            isCellActive(state.room, parsed.x, parsed.z)

      if (!bothActive) return state

      const snapshot = cloneSnapshot(state.room, state.items)
      const draftRoom = cloneRoom(state.room)
      const wallSet = new Set(draftRoom.interiorWalls ?? [])

      if (wallSet.has(edgeKey)) {
        wallSet.delete(edgeKey)
        if (draftRoom.openings) {
          draftRoom.openings = draftRoom.openings.filter(
            (o) => o.edgeKey !== edgeKey,
          )
        }
      } else {
        wallSet.add(edgeKey)
      }

      draftRoom.interiorWalls = Array.from(wallSet)
      const pruned = pruneInvalidState(draftRoom, state.items)

      return {
        room: pruned.room,
        items: pruned.items,
        selectedItemId: null,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  applyInteriorWalls: (edgeKeys, mode) =>
    set((state) => {
      if (edgeKeys.length === 0) return { buildDragHint: null }

      const draftRoom = cloneRoom(state.room)
      const wallSet = new Set(draftRoom.interiorWalls ?? [])
      const removedSet = new Set<string>()
      let changed = false

      for (const edgeKey of edgeKeys) {
        const parsed = parseEdgeKey(edgeKey)
        if (!parsed) continue
        const bothActive =
          parsed.orientation === 'h'
            ? isCellActive(state.room, parsed.x, parsed.z - 1) &&
              isCellActive(state.room, parsed.x, parsed.z)
            : isCellActive(state.room, parsed.x - 1, parsed.z) &&
              isCellActive(state.room, parsed.x, parsed.z)
        if (!bothActive) continue

        if (mode === 'add') {
          if (!wallSet.has(edgeKey)) {
            wallSet.add(edgeKey)
            changed = true
          }
        } else {
          if (wallSet.has(edgeKey)) {
            wallSet.delete(edgeKey)
            removedSet.add(edgeKey)
            changed = true
          }
        }
      }

      if (!changed) return { buildDragHint: null }

      const snapshot = cloneSnapshot(state.room, state.items)
      if (removedSet.size > 0 && draftRoom.openings) {
        draftRoom.openings = draftRoom.openings.filter(
          (o) => !removedSet.has(o.edgeKey),
        )
      }
      draftRoom.interiorWalls = Array.from(wallSet)
      const pruned = pruneInvalidState(draftRoom, state.items)

      return {
        room: pruned.room,
        items: pruned.items,
        selectedItemId: null,
        buildDragHint: null,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  setWallOpening: (edgeKey, type) =>
    set((state) => {
      const validSegments = computeWallSegments(state.room)
      if (!validSegments.some((s) => s.edgeKey === edgeKey)) return state

      const snapshot = cloneSnapshot(state.room, state.items)
      const draftRoom = cloneRoom(state.room)
      const openings: WallOpening[] = (draftRoom.openings ?? []).filter(
        (o) => o.edgeKey !== edgeKey,
      )

      if (type !== null) {
        openings.push({
          id: crypto.randomUUID(),
          edgeKey,
          type,
        })
      }

      draftRoom.openings = openings.length > 0 ? openings : undefined

      return {
        room: draftRoom,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  paintRoomTiles: (gx, gz) =>
    set((state) => {
      const cells = getFloodFilledRoomCells(state.room, gx, gz)
      if (cells.length === 0) return state

      const snapshot = cloneSnapshot(state.room, state.items)
      const draftRoom = cloneRoom(state.room)
      const overrides = { ...(draftRoom.tileOverrides ?? {}) }

      for (const cell of cells) {
        overrides[cellKey(cell.gx, cell.gz)] = {
          floorColor: state.paintFloorColor,
          floorPattern: state.paintFloorPattern,
        }
      }

      draftRoom.tileOverrides = overrides

      return {
        room: draftRoom,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  drawCustomRoom: (x0, z0, x1, z1, connector) =>
    set((state) => {
      const result = buildCustomRoomState(
        state,
        x0,
        z0,
        x1,
        z1,
        connector ?? state.roomDrawConnector,
      )
      return result ?? { buildDragHint: null }
    }),

  addManualRoom: ({ direction, width, depth, connector }) =>
    set((state) => {
      let minAx = state.room.width
      let maxAx = -1
      let minAz = state.room.depth
      let maxAz = -1

      for (let z = 0; z < state.room.depth; z++) {
        for (let x = 0; x < state.room.width; x++) {
          if (!isCellActive(state.room, x, z)) continue
          if (x < minAx) minAx = x
          if (x > maxAx) maxAx = x
          if (z < minAz) minAz = z
          if (z > maxAz) maxAz = z
        }
      }

      if (maxAx < minAx) {
        minAx = 0
        maxAx = state.room.width - 1
        minAz = 0
        maxAz = state.room.depth - 1
      }

      let x0 = 0
      let z0 = 0
      let x1 = 0
      let z1 = 0

      if (direction === 'east') {
        x0 = maxAx + 1
        x1 = x0 + width - 1
        z0 = minAz
        z1 = z0 + depth - 1
      } else if (direction === 'west') {
        x1 = minAx - 1
        x0 = x1 - width + 1
        z0 = minAz
        z1 = z0 + depth - 1
      } else if (direction === 'south') {
        x0 = minAx
        x1 = x0 + width - 1
        z0 = maxAz + 1
        z1 = z0 + depth - 1
      } else {
        x0 = minAx
        x1 = x0 + width - 1
        z1 = minAz - 1
        z0 = z1 - depth + 1
      }

      const result = buildCustomRoomState(state, x0, z0, x1, z1, connector)
      return result ?? state
    }),

  addConnectedRoom: (direction) =>
    set((state) => {
      const oldW = state.room.width
      const oldD = state.room.depth
      if (direction === 'east') {
        const result = buildCustomRoomState(
          state,
          oldW,
          0,
          oldW + 5,
          oldD - 1,
          'archway',
        )
        return result ?? state
      }
      const result = buildCustomRoomState(
        state,
        0,
        oldD,
        oldW - 1,
        oldD + 5,
        'archway',
      )
      return result ?? state
    }),

  mergeAllRooms: () =>
    set((state) => {
      if (!state.room.interiorWalls || state.room.interiorWalls.length === 0) {
        return state
      }
      const snapshot = cloneSnapshot(state.room, state.items)
      const interiorSet = new Set(state.room.interiorWalls)
      const draftRoom = cloneRoom(state.room)
      draftRoom.interiorWalls = undefined
      if (draftRoom.openings) {
        const remaining = draftRoom.openings.filter(
          (o) => !interiorSet.has(o.edgeKey),
        )
        draftRoom.openings = remaining.length > 0 ? remaining : undefined
      }

      return {
        room: draftRoom,
        selectedItemId: null,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  startPlacing: (catalogId, initialRotation = 0, initialColor) =>
    set(() => {
      const catalogItem = getCatalogItem(catalogId)
      if (!catalogItem) return {}
      return {
        placingCatalogId: catalogId,
        placingRotation: initialRotation,
        placingColor: initialColor ?? catalogItem.defaultColor,
        movingItemId: null,
        selectedItemId: null,
        buildTool: null,
        buildDragHint: null,
      }
    }),

  cancelPlacing: () => set({ placingCatalogId: null }),

  rotatePlacing: () =>
    set((state) => ({
      placingRotation: nextRotation(state.placingRotation),
    })),

  placeItem: (x, z, overrideRotation) =>
    set((state) => {
      if (!state.placingCatalogId) return state
      const rotation = overrideRotation ?? state.placingRotation
      const candidate = {
        catalogId: state.placingCatalogId,
        x,
        z,
        rotation,
      }
      if (!canPlaceItem(candidate, state.room, state.items)) {
        return state
      }

      const snapshot = cloneSnapshot(state.room, state.items)
      const newItem: PlacedItem = {
        id: crypto.randomUUID(),
        catalogId: state.placingCatalogId,
        x,
        z,
        rotation,
        color: state.placingColor,
      }
      return {
        items: [...state.items, newItem],
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  selectItem: (id) =>
    set({
      selectedItemId: id,
      placingCatalogId: null,
      movingItemId: null,
      buildTool: null,
      buildDragHint: null,
    }),

  startMoving: (id) =>
    set((state) => {
      if (isItemLockedByPartner(id)) return state
      const target = state.items.find((item) => item.id === id)
      if (!target) return state
      return {
        movingItemId: id,
        movingRotation: target.rotation,
        placingCatalogId: null,
        selectedItemId: id,
        buildTool: null,
        buildDragHint: null,
      }
    }),

  cancelMoving: () => set({ movingItemId: null }),

  rotateMoving: () =>
    set((state) => ({
      movingRotation: nextRotation(state.movingRotation),
    })),

  commitMove: (x, z, overrideRotation) =>
    set((state) => {
      if (!state.movingItemId) return state
      if (isItemLockedByPartner(state.movingItemId)) {
        return { movingItemId: null }
      }
      const target = state.items.find((item) => item.id === state.movingItemId)
      if (!target) return { movingItemId: null }

      const rotation = overrideRotation ?? state.movingRotation
      if (
        !canPlaceItem(
          { catalogId: target.catalogId, x, z, rotation },
          state.room,
          state.items,
          target.id,
        )
      ) {
        return state
      }

      if (target.x === x && target.z === z && target.rotation === rotation) {
        return { movingItemId: null, selectedItemId: target.id }
      }

      const snapshot = cloneSnapshot(state.room, state.items)
      return {
        items: state.items.map((item) =>
          item.id === target.id ? { ...item, x, z, rotation } : item,
        ),
        movingItemId: null,
        selectedItemId: target.id,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  rotateSelectedItem: () =>
    set((state) => {
      if (!state.selectedItemId) return state
      if (isItemLockedByPartner(state.selectedItemId)) return state
      const target = state.items.find(
        (item) => item.id === state.selectedItemId,
      )
      if (!target) return state

      const rotated = tryRotateItem(target, state.room, state.items)
      if (!rotated) return state

      const snapshot = cloneSnapshot(state.room, state.items)
      return {
        items: state.items.map((item) =>
          item.id === target.id
            ? {
                ...item,
                x: rotated.x,
                z: rotated.z,
                rotation: rotated.rotation,
              }
            : item,
        ),
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  updateItemColor: (id, color) =>
    set((state) => {
      if (isItemLockedByPartner(id)) return state
      const target = state.items.find((item) => item.id === id)
      if (!target || target.color === color) return state

      const record = shouldRecordColorHistory(`item:${id}:color`)
      const updatedItems = state.items.map((item) =>
        item.id === id ? { ...item, color } : item,
      )
      if (!record) {
        return { items: updatedItems }
      }
      const snapshot = cloneSnapshot(state.room, state.items)
      return {
        items: updatedItems,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  updateItemStyle: (id, style) =>
    set((state) => {
      if (isItemLockedByPartner(id)) return state
      const target = state.items.find((item) => item.id === id)
      if (!target) return state
      const currentCatalog = getCatalogItem(target.catalogId)
      if (!currentCatalog || currentCatalog.style === style) return state

      const nextCatalogId = getStyleVariantId(currentCatalog.baseId, style)
      const nextCatalog = getCatalogItem(nextCatalogId)
      if (!nextCatalog) return state

      const snapshot = cloneSnapshot(state.room, state.items)
      return {
        items: state.items.map((item) =>
          item.id === id
            ? {
                ...item,
                catalogId: nextCatalog.id,
                color: nextCatalog.defaultColor,
              }
            : item,
        ),
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  updateItemNote: (id, note) =>
    set((state) => {
      if (isItemLockedByPartner(id)) return state
      return {
        items: state.items.map((item) =>
          item.id === id ? { ...item, note: note || undefined } : item,
        ),
      }
    }),

  deleteItem: (id) =>
    set((state) => {
      if (isItemLockedByPartner(id)) return state
      if (!state.items.some((item) => item.id === id)) return state
      const snapshot = cloneSnapshot(state.room, state.items)
      return {
        items: state.items.filter((item) => item.id !== id),
        selectedItemId:
          state.selectedItemId === id ? null : state.selectedItemId,
        movingItemId: state.movingItemId === id ? null : state.movingItemId,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  clearItems: () =>
    set((state) => {
      if (state.items.length === 0) return state
      const snapshot = cloneSnapshot(state.room, state.items)
      return {
        items: [],
        selectedItemId: null,
        movingItemId: null,
        placingCatalogId: null,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), snapshot],
        future: [],
      }
    }),

  undo: () =>
    set((state) => {
      if (state.past.length === 0) return state
      const previous = state.past[state.past.length - 1]
      const current = cloneSnapshot(state.room, state.items)
      return {
        room: previous.room,
        items: previous.items,
        selectedItemId: null,
        movingItemId: null,
        placingCatalogId: null,
        buildDragHint: null,
        past: state.past.slice(0, -1),
        future: [current, ...state.future.slice(0, MAX_HISTORY - 1)],
      }
    }),

  redo: () =>
    set((state) => {
      if (state.future.length === 0) return state
      const next = state.future[0]
      const current = cloneSnapshot(state.room, state.items)
      return {
        room: next.room,
        items: next.items,
        selectedItemId: null,
        movingItemId: null,
        placingCatalogId: null,
        buildDragHint: null,
        past: [...state.past.slice(-(MAX_HISTORY - 1)), current],
        future: state.future.slice(1),
      }
    }),
}))

if (typeof window !== 'undefined') {
  let saveTimer: number | null = null
  let lastSavedRoom = useRoomStore.getState().room
  let lastSavedItems = useRoomStore.getState().items
  let lastSavedTime = useRoomStore.getState().timeOfDay

  useRoomStore.subscribe((state) => {
    if (
      state.room === lastSavedRoom &&
      state.items === lastSavedItems &&
      state.timeOfDay === lastSavedTime
    ) {
      return
    }
    lastSavedRoom = state.room
    lastSavedItems = state.items
    lastSavedTime = state.timeOfDay

    if (useCoopStore.getState().roomCode !== null) return

    if (saveTimer !== null) window.clearTimeout(saveTimer)
    saveTimer = window.setTimeout(() => {
      saveStateToStorage({
        room: state.room,
        items: state.items,
        timeOfDay: state.timeOfDay,
      })
    }, 250)
  })
}
