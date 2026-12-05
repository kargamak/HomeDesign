import { useEffect, useMemo, useRef, useState } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import {
  TILE_METERS,
  WALL_HEIGHT,
  WALL_THICKNESS,
  type WallSegment,
  computeWallSegments,
  getFloodFilledRoomCells,
  isCellActive,
  makeEdgeKey,
} from '../../shared/types'
import { useRoomStore } from '../store/useRoomStore'

interface FloorOrRoomDrag {
  kind: 'floor' | 'room'
  mode: 'add' | 'remove'
  startX: number
  startZ: number
  endX: number
  endZ: number
}

interface WallDrag {
  kind: 'wall'
  mode: 'add' | 'remove'
  orientation: 'h' | 'v'
  fixedCoord: number
  startCoord: number
  endCoord: number
  edges: string[]
}

type ActiveDrag = FloorOrRoomDrag | WallDrag | null

function clampInt(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

export function BuildOverlay() {
  const room = useRoomStore((s) => s.room)
  const buildTool = useRoomStore((s) => s.buildTool)
  const roomDrawConnector = useRoomStore((s) => s.roomDrawConnector)
  const selectedOpeningType = useRoomStore((s) => s.selectedOpeningType)
  const paintFloorColor = useRoomStore((s) => s.paintFloorColor)
  const photoMode = useRoomStore((s) => s.photoMode)

  const setBuildDragHint = useRoomStore((s) => s.setBuildDragHint)
  const applyFloorRect = useRoomStore((s) => s.applyFloorRect)
  const applyInteriorWalls = useRoomStore((s) => s.applyInteriorWalls)
  const setWallOpening = useRoomStore((s) => s.setWallOpening)
  const paintRoomTiles = useRoomStore((s) => s.paintRoomTiles)
  const drawCustomRoom = useRoomStore((s) => s.drawCustomRoom)

  const [hoverPoint, setHoverPoint] = useState<{ wx: number; wz: number } | null>(
    null,
  )
  const [dragState, setDragState] = useState<ActiveDrag>(null)
  const dragRef = useRef<ActiveDrag>(null)

  const segments = useMemo(() => computeWallSegments(room), [room])

  const isExpandableTool =
    buildTool === 'floor_toggle' || buildTool === 'room_draw'
  const extLeft = isExpandableTool && room.width < 48 ? 2 : 0
  const extRight = isExpandableTool && room.width < 48 ? 2 : 0
  const extTop = isExpandableTool && room.depth < 48 ? 2 : 0
  const extBottom = isExpandableTool && room.depth < 48 ? 2 : 0

  const minGridX = -extLeft
  const maxGridX = room.width - 1 + extRight
  const minGridZ = -extTop
  const maxGridZ = room.depth - 1 + extBottom

  const [guideGeometry, setGuideGeometry] = useState<THREE.BufferGeometry | null>(
    null,
  )

  useEffect(() => {
    if (!isExpandableTool || photoMode) {
      setGuideGeometry(null)
      return
    }

    const x0 = minGridX - room.width / 2
    const x1 = maxGridX + 1 - room.width / 2
    const z0 = minGridZ - room.depth / 2
    const z1 = maxGridZ + 1 - room.depth / 2

    const positions: number[] = []
    for (let gx = minGridX; gx <= maxGridX + 1; gx++) {
      const wx = gx - room.width / 2
      positions.push(wx, 0, z0, wx, 0, z1)
    }
    for (let gz = minGridZ; gz <= maxGridZ + 1; gz++) {
      const wz = gz - room.depth / 2
      positions.push(x0, 0, wz, x1, 0, wz)
    }

    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    setGuideGeometry(geom)
    return () => {
      geom.dispose()
    }
  }, [
    isExpandableTool,
    photoMode,
    minGridX,
    maxGridX,
    minGridZ,
    maxGridZ,
    room.width,
    room.depth,
  ])

  useEffect(() => {
    dragRef.current = null
    setDragState(null)
    setHoverPoint(null)
    setBuildDragHint(null)
  }, [buildTool, setBuildDragHint])

  useEffect(() => {
    const handlePointerUp = () => {
      const current = dragRef.current
      if (!current) return
      dragRef.current = null
      setDragState(null)
      setBuildDragHint(null)

      if (current.kind === 'floor') {
        applyFloorRect(
          current.startX,
          current.startZ,
          current.endX,
          current.endZ,
          current.mode,
        )
      } else if (current.kind === 'room') {
        drawCustomRoom(
          current.startX,
          current.startZ,
          current.endX,
          current.endZ,
        )
      } else if (current.kind === 'wall') {
        applyInteriorWalls(current.edges, current.mode)
      }
    }

    window.addEventListener('pointerup', handlePointerUp)
    return () => window.removeEventListener('pointerup', handlePointerUp)
  }, [applyFloorRect, applyInteriorWalls, drawCustomRoom, setBuildDragHint])

  if (!buildTool || photoMode) return null

  const rawGx = hoverPoint ? Math.floor(hoverPoint.wx + room.width / 2) : null
  const rawGz = hoverPoint ? Math.floor(hoverPoint.wz + room.depth / 2) : null

  const hoveredGx =
    rawGx !== null ? clampInt(rawGx, minGridX, maxGridX) : null
  const hoveredGz =
    rawGz !== null ? clampInt(rawGz, minGridZ, maxGridZ) : null

  const findNearestInteriorEdge = (wx: number, wz: number) => {
    let best: {
      edgeKey: string
      orientation: 'h' | 'v'
      x: number
      z: number
      wx: number
      wz: number
      exists: boolean
      dist: number
    } | null = null

    const interiorSet = new Set(room.interiorWalls ?? [])

    for (let z = 1; z < room.depth; z++) {
      for (let x = 0; x < room.width; x++) {
        if (!isCellActive(room, x, z - 1) || !isCellActive(room, x, z)) continue
        const ex = x - room.width / 2 + 0.5
        const ez = z - room.depth / 2
        const dist = Math.hypot(wx - ex, wz - ez)
        const edgeKey = makeEdgeKey('h', x, z)
        if (!best || dist < best.dist) {
          best = {
            edgeKey,
            orientation: 'h',
            x,
            z,
            wx: ex,
            wz: ez,
            exists: interiorSet.has(edgeKey),
            dist,
          }
        }
      }
    }

    for (let z = 0; z < room.depth; z++) {
      for (let x = 1; x < room.width; x++) {
        if (!isCellActive(room, x - 1, z) || !isCellActive(room, x, z)) continue
        const ex = x - room.width / 2
        const ez = z - room.depth / 2 + 0.5
        const dist = Math.hypot(wx - ex, wz - ez)
        const edgeKey = makeEdgeKey('v', x, z)
        if (!best || dist < best.dist) {
          best = {
            edgeKey,
            orientation: 'v',
            x,
            z,
            wx: ex,
            wz: ez,
            exists: interiorSet.has(edgeKey),
            dist,
          }
        }
      }
    }

    return best
  }

  const computeWallLineEdges = (
    orientation: 'h' | 'v',
    fixedCoord: number,
    c0: number,
    c1: number,
  ): string[] => {
    const minC = Math.min(c0, c1)
    const maxC = Math.max(c0, c1)
    const list: string[] = []
    for (let c = minC; c <= maxC; c++) {
      if (orientation === 'h') {
        if (
          isCellActive(room, c, fixedCoord - 1) &&
          isCellActive(room, c, fixedCoord)
        ) {
          list.push(makeEdgeKey('h', c, fixedCoord))
        }
      } else {
        if (
          isCellActive(room, fixedCoord - 1, c) &&
          isCellActive(room, fixedCoord, c)
        ) {
          list.push(makeEdgeKey('v', fixedCoord, c))
        }
      }
    }
    return list
  }

  const nearestInteriorEdge =
    hoverPoint && buildTool === 'wall_toggle' && !dragState
      ? findNearestInteriorEdge(hoverPoint.wx, hoverPoint.wz)
      : null

  const nearestWallSegment = (() => {
    if (!hoverPoint || buildTool !== 'opening_place') return null
    let best: { seg: WallSegment; wx: number; wz: number; dist: number } | null =
      null

    for (const seg of segments) {
      let wx = 0
      let wz = 0
      if (seg.orientation === 'h') {
        wx = seg.x - room.width / 2 + 0.5
        const baseZ = seg.z - room.depth / 2
        wz =
          seg.facing === 'north'
            ? baseZ - WALL_THICKNESS / 2
            : seg.facing === 'south'
              ? baseZ + WALL_THICKNESS / 2
              : baseZ
      } else {
        wz = seg.z - room.depth / 2 + 0.5
        const baseX = seg.x - room.width / 2
        wx =
          seg.facing === 'west'
            ? baseX - WALL_THICKNESS / 2
            : seg.facing === 'east'
              ? baseX + WALL_THICKNESS / 2
              : baseX
      }

      const dist = Math.hypot(hoverPoint.wx - wx, hoverPoint.wz - wz)
      if (!best || dist < best.dist) {
        best = { seg, wx, wz, dist }
      }
    }
    return best
  })()

  const paintedPreviewCells = (() => {
    if (
      buildTool !== 'room_paint' ||
      hoveredGx === null ||
      hoveredGz === null
    ) {
      return []
    }
    return getFloodFilledRoomCells(room, hoveredGx, hoveredGz)
  })()

  const updateDragWithPoint = (wx: number, wz: number) => {
    const current = dragRef.current
    if (!current) return

    if (current.kind === 'floor' || current.kind === 'room') {
      const gx = clampInt(Math.floor(wx + room.width / 2), minGridX, maxGridX)
      const gz = clampInt(Math.floor(wz + room.depth / 2), minGridZ, maxGridZ)
      if (gx === current.endX && gz === current.endZ) return

      const next: FloorOrRoomDrag = { ...current, endX: gx, endZ: gz }
      dragRef.current = next
      setDragState(next)

      const w = Math.abs(gx - current.startX) + 1
      const d = Math.abs(gz - current.startZ) + 1
      if (current.kind === 'room') {
        setBuildDragHint(
          `Yeni Oda: ${w}×${d} kare (${w * TILE_METERS}m×${d * TILE_METERS}m)`,
        )
      } else {
        setBuildDragHint(
          `${current.mode === 'add' ? 'Zemin Ekle' : 'Zemin Oy'}: ${w}×${d} kare`,
        )
      }
    } else if (current.kind === 'wall') {
      const endCoord =
        current.orientation === 'h'
          ? clampInt(Math.floor(wx + room.width / 2), 0, room.width - 1)
          : clampInt(Math.floor(wz + room.depth / 2), 0, room.depth - 1)
      if (endCoord === current.endCoord) return

      const edges = computeWallLineEdges(
        current.orientation,
        current.fixedCoord,
        current.startCoord,
        endCoord,
      )
      const next: WallDrag = { ...current, endCoord, edges }
      dragRef.current = next
      setDragState(next)

      const len = edges.length
      setBuildDragHint(
        `${current.mode === 'add' ? 'İç Duvar Çiz' : 'İç Duvar Sil'}: ${len} kare (${len * TILE_METERS}m)`,
      )
    }
  }

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0) return
    e.stopPropagation()

    const wx = e.point.x
    const wz = e.point.z
    setHoverPoint({ wx, wz })

    if (buildTool === 'floor_toggle') {
      const gx = clampInt(Math.floor(wx + room.width / 2), minGridX, maxGridX)
      const gz = clampInt(Math.floor(wz + room.depth / 2), minGridZ, maxGridZ)
      const mode: 'add' | 'remove' = isCellActive(room, gx, gz)
        ? 'remove'
        : 'add'
      const next: FloorOrRoomDrag = {
        kind: 'floor',
        mode,
        startX: gx,
        startZ: gz,
        endX: gx,
        endZ: gz,
      }
      dragRef.current = next
      setDragState(next)
      setBuildDragHint(`${mode === 'add' ? 'Zemin Ekle' : 'Zemin Oy'}: 1×1 kare`)
    } else if (buildTool === 'room_draw') {
      const gx = clampInt(Math.floor(wx + room.width / 2), minGridX, maxGridX)
      const gz = clampInt(Math.floor(wz + room.depth / 2), minGridZ, maxGridZ)
      const next: FloorOrRoomDrag = {
        kind: 'room',
        mode: 'add',
        startX: gx,
        startZ: gz,
        endX: gx,
        endZ: gz,
      }
      dragRef.current = next
      setDragState(next)
      setBuildDragHint(`Yeni Oda: 1×1 kare (${TILE_METERS}m×${TILE_METERS}m)`)
    } else if (buildTool === 'wall_toggle') {
      const nearest = findNearestInteriorEdge(wx, wz)
      if (!nearest) return
      const startCoord = nearest.orientation === 'h' ? nearest.x : nearest.z
      const fixedCoord = nearest.orientation === 'h' ? nearest.z : nearest.x
      const mode: 'add' | 'remove' = nearest.exists ? 'remove' : 'add'
      const next: WallDrag = {
        kind: 'wall',
        mode,
        orientation: nearest.orientation,
        fixedCoord,
        startCoord,
        endCoord: startCoord,
        edges: [nearest.edgeKey],
      }
      dragRef.current = next
      setDragState(next)
      setBuildDragHint(
        `${mode === 'add' ? 'İç Duvar Çiz' : 'İç Duvar Sil'}: 1 kare (${TILE_METERS}m)`,
      )
    }
  }

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHoverPoint({ wx: e.point.x, wz: e.point.z })
    if (dragRef.current) {
      updateDragWithPoint(e.point.x, e.point.z)
    }
  }

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (
      buildTool === 'floor_toggle' ||
      buildTool === 'wall_toggle' ||
      buildTool === 'room_draw'
    ) {
      return
    }
    if (e.delta > 6) return
    e.stopPropagation()

    if (buildTool === 'opening_place' && nearestWallSegment) {
      setWallOpening(
        nearestWallSegment.seg.edgeKey,
        selectedOpeningType === 'remove' ? null : selectedOpeningType,
      )
    } else if (
      buildTool === 'room_paint' &&
      hoveredGx !== null &&
      hoveredGz !== null
    ) {
      paintRoomTiles(hoveredGx, hoveredGz)
    }
  }

  const handleContextMenu = (e: ThreeEvent<MouseEvent>) => {
    // Sağ tık veya sağ tıkla kamera taşırken yapı aracı asla kapanmasın
    e.stopPropagation()
    e.nativeEvent.preventDefault()
  }

  const planeW = room.width + extLeft + extRight + 1
  const planeD = room.depth + extTop + extBottom + 1
  const planeCenterX = (extRight - extLeft) / 2
  const planeCenterZ = (extBottom - extTop) / 2

  const activeRect =
    dragState && (dragState.kind === 'floor' || dragState.kind === 'room')
      ? {
          minX: Math.min(dragState.startX, dragState.endX),
          maxX: Math.max(dragState.startX, dragState.endX),
          minZ: Math.min(dragState.startZ, dragState.endZ),
          maxZ: Math.max(dragState.startZ, dragState.endZ),
          mode: dragState.mode,
          kind: dragState.kind,
        }
      : null

  return (
    <group>
      {/* Genişletilmiş Etkileşim Düzlemi */}
      <mesh
        position={[planeCenterX, 0.015, planeCenterZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerOut={() => {
          if (!dragRef.current) setHoverPoint(null)
        }}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
      >
        <planeGeometry args={[planeW, planeD]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      {/* Zemin / Oda Çizim Kılavuz Izgarası (Tek LineSegments) */}
      {isExpandableTool && guideGeometry && (
        <lineSegments geometry={guideGeometry} position={[0, 0.012, 0]}>
          <lineBasicMaterial color="#94A3B8" transparent opacity={0.35} />
        </lineSegments>
      )}

      {/* Tekil Hover Vurgusu (Sürükleme yokken) */}
      {isExpandableTool &&
        !activeRect &&
        hoveredGx !== null &&
        hoveredGz !== null && (
          <mesh
            position={[
              hoveredGx - room.width / 2 + 0.5,
              0.022,
              hoveredGz - room.depth / 2 + 0.5,
            ]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.92, 0.92]} />
            <meshBasicMaterial
              color={
                buildTool === 'floor_toggle' &&
                isCellActive(room, hoveredGx, hoveredGz)
                  ? '#EF4444'
                  : '#10B981'
              }
              transparent
              opacity={0.48}
              depthWrite={false}
            />
          </mesh>
        )}

      {/* Sürüklenen Dikdörtgen Vurgusu */}
      {activeRect && (() => {
        const w = activeRect.maxX - activeRect.minX + 1
        const d = activeRect.maxZ - activeRect.minZ + 1
        const cx = (activeRect.minX + activeRect.maxX + 1) / 2 - room.width / 2
        const cz = (activeRect.minZ + activeRect.maxZ + 1) / 2 - room.depth / 2
        return (
          <mesh position={[cx, 0.024, cz]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[w - 0.06, d - 0.06]} />
            <meshBasicMaterial
              color={activeRect.mode === 'remove' ? '#EF4444' : '#10B981'}
              transparent
              opacity={0.5}
              depthWrite={false}
            />
          </mesh>
        )
      })()}

      {/* Manuel Oda Çizimi Çevre Duvar Önizlemesi */}
      {activeRect &&
        activeRect.kind === 'room' &&
        roomDrawConnector !== 'open' && (() => {
          const w = activeRect.maxX - activeRect.minX + 1
          const d = activeRect.maxZ - activeRect.minZ + 1
          const cx =
            (activeRect.minX + activeRect.maxX + 1) / 2 - room.width / 2
          const cz =
            (activeRect.minZ + activeRect.maxZ + 1) / 2 - room.depth / 2
          const h = WALL_HEIGHT * 0.6
          return (
            <group position={[cx, h / 2, cz]}>
              <mesh position={[0, 0, -d / 2]}>
                <boxGeometry args={[w, h, WALL_THICKNESS]} />
                <meshBasicMaterial color="#10B981" transparent opacity={0.35} depthWrite={false} />
              </mesh>
              <mesh position={[0, 0, d / 2]}>
                <boxGeometry args={[w, h, WALL_THICKNESS]} />
                <meshBasicMaterial color="#10B981" transparent opacity={0.35} depthWrite={false} />
              </mesh>
              <mesh position={[-w / 2, 0, 0]}>
                <boxGeometry args={[WALL_THICKNESS, h, d]} />
                <meshBasicMaterial color="#10B981" transparent opacity={0.35} depthWrite={false} />
              </mesh>
              <mesh position={[w / 2, 0, 0]}>
                <boxGeometry args={[WALL_THICKNESS, h, d]} />
                <meshBasicMaterial color="#10B981" transparent opacity={0.35} depthWrite={false} />
              </mesh>
            </group>
          )
        })()}

      {/* İç Duvar Çiz / Birleştir Tekli veya Sürüklemeli Önizleme */}
      {buildTool === 'wall_toggle' && dragState?.kind === 'wall' && (
        <group>
          {dragState.edges.map((edgeKey) => {
            const parts = edgeKey.split(':')
            const ori = parts[0] as 'h' | 'v'
            const ex = Number(parts[1])
            const ez = Number(parts[2])
            const wx =
              ori === 'h'
                ? ex - room.width / 2 + 0.5
                : ex - room.width / 2
            const wz =
              ori === 'v'
                ? ez - room.depth / 2 + 0.5
                : ez - room.depth / 2
            return (
              <mesh
                key={edgeKey}
                position={[wx, WALL_HEIGHT * 0.35, wz]}
                rotation={[0, ori === 'v' ? Math.PI / 2 : 0, 0]}
              >
                <boxGeometry
                  args={[1, WALL_HEIGHT * 0.7, WALL_THICKNESS + 0.04]}
                />
                <meshBasicMaterial
                  color={dragState.mode === 'remove' ? '#EF4444' : '#10B981'}
                  transparent
                  opacity={0.55}
                  depthWrite={false}
                />
              </mesh>
            )
          })}
        </group>
      )}

      {buildTool === 'wall_toggle' && !dragState && nearestInteriorEdge && (
        <mesh
          position={[
            nearestInteriorEdge.wx,
            WALL_HEIGHT * 0.35,
            nearestInteriorEdge.wz,
          ]}
          rotation={[
            0,
            nearestInteriorEdge.orientation === 'v' ? Math.PI / 2 : 0,
            0,
          ]}
        >
          <boxGeometry args={[1, WALL_HEIGHT * 0.7, WALL_THICKNESS + 0.04]} />
          <meshBasicMaterial
            color={nearestInteriorEdge.exists ? '#EF4444' : '#10B981'}
            transparent
            opacity={0.52}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Kapı & Pencere Yerleştirme Önizlemesi */}
      {buildTool === 'opening_place' && nearestWallSegment && (
        <mesh
          position={[
            nearestWallSegment.wx,
            WALL_HEIGHT * 0.42,
            nearestWallSegment.wz,
          ]}
          rotation={[
            0,
            nearestWallSegment.seg.orientation === 'v' ? Math.PI / 2 : 0,
            0,
          ]}
        >
          <boxGeometry
            args={[0.98, WALL_HEIGHT * 0.72, WALL_THICKNESS + 0.12]}
          />
          <meshBasicMaterial
            color={selectedOpeningType === 'remove' ? '#EF4444' : '#10B981'}
            transparent
            opacity={0.5}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Oda Zemini Boyama Önizlemesi */}
      {buildTool === 'room_paint' &&
        paintedPreviewCells.map((cell) => (
          <mesh
            key={`${cell.gx}-${cell.gz}`}
            position={[
              cell.gx - room.width / 2 + 0.5,
              0.02,
              cell.gz - room.depth / 2 + 0.5,
            ]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.94, 0.94]} />
            <meshBasicMaterial
              color={paintFloorColor}
              transparent
              opacity={0.55}
              depthWrite={false}
            />
          </mesh>
        ))}
    </group>
  )
}
