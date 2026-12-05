import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { type ThreeEvent, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import {
  BASEBOARD_HEIGHT,
  FLOOR_THICKNESS,
  WALL_HEIGHT,
  WALL_THICKNESS,
  type FloorPattern,
  type TimeOfDay,
  type WallFacing,
  type WallOpening,
  type WallSegment,
  cellKey,
  computeWallSegments,
  isCellActive,
} from '../../shared/types'
import { useRoomStore } from '../store/useRoomStore'

function adjustHexColor(hex: string, amount: number): string {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return hex
  const num = parseInt(clean, 16)
  const clamp = (v: number) => Math.max(0, Math.min(255, v))
  const r = clamp(((num >> 16) & 0xff) + amount)
  const g = clamp(((num >> 8) & 0xff) + amount)
  const b = clamp((num & 0xff) + amount)
  return `rgb(${r}, ${g}, ${b})`
}

function createFloorTexture(
  baseColor: string,
  pattern: FloorPattern,
): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, size, size)

  if (pattern === 'wood') {
    const plankCount = 4
    const plankHeight = size / plankCount
    for (let i = 0; i < plankCount; i++) {
      const y = i * plankHeight
      ctx.fillStyle = adjustHexColor(baseColor, i % 2 === 0 ? 5 : -6)
      ctx.fillRect(0, y, size, plankHeight)

      ctx.strokeStyle = adjustHexColor(baseColor, -14)
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, y + plankHeight * 0.35)
      ctx.lineTo(size, y + plankHeight * 0.38)
      ctx.moveTo(0, y + plankHeight * 0.72)
      ctx.lineTo(size, y + plankHeight * 0.69)
      ctx.stroke()

      ctx.strokeStyle = adjustHexColor(baseColor, -24)
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(size, y)
      const staggerX = (i % 2 === 0 ? 0.3 : 0.72) * size
      ctx.moveTo(staggerX, y)
      ctx.lineTo(staggerX, y + plankHeight)
      ctx.stroke()
    }
  } else if (pattern === 'herringbone') {
    const step = size / 4
    ctx.lineWidth = 2
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const x = col * step
        const y = row * step
        const even = (row + col) % 2 === 0
        ctx.fillStyle = adjustHexColor(baseColor, even ? 7 : -7)
        ctx.fillRect(x, y, step, step)
        ctx.strokeStyle = adjustHexColor(baseColor, -20)
        ctx.strokeRect(x, y, step, step)
        ctx.beginPath()
        if (even) {
          ctx.moveTo(x, y + step * 0.5)
          ctx.lineTo(x + step, y + step * 0.5)
        } else {
          ctx.moveTo(x + step * 0.5, y)
          ctx.lineTo(x + step * 0.5, y + step)
        }
        ctx.stroke()
      }
    }
  } else if (pattern === 'parquet') {
    const half = size / 2
    const plank = half / 3
    for (let by = 0; by < 2; by++) {
      for (let bx = 0; bx < 2; bx++) {
        const ox = bx * half
        const oy = by * half
        const horizontal = (bx + by) % 2 === 0
        for (let k = 0; k < 3; k++) {
          ctx.fillStyle = adjustHexColor(baseColor, k % 2 === 0 ? 6 : -6)
          ctx.strokeStyle = adjustHexColor(baseColor, -22)
          ctx.lineWidth = 2
          if (horizontal) {
            ctx.fillRect(ox, oy + k * plank, half, plank)
            ctx.strokeRect(ox, oy + k * plank, half, plank)
          } else {
            ctx.fillRect(ox + k * plank, oy, plank, half)
            ctx.strokeRect(ox + k * plank, oy, plank, half)
          }
        }
      }
    }
  } else if (pattern === 'tile') {
    const step = size / 2
    ctx.strokeStyle = adjustHexColor(baseColor, -22)
    ctx.lineWidth = 3
    for (let i = 0; i <= 2; i++) {
      const pos = i * step
      ctx.beginPath()
      ctx.moveTo(pos, 0)
      ctx.lineTo(pos, size)
      ctx.moveTo(0, pos)
      ctx.lineTo(size, pos)
      ctx.stroke()
    }
  } else if (pattern === 'checker') {
    const step = size / 2
    ctx.fillStyle = adjustHexColor(baseColor, -18)
    ctx.fillRect(0, 0, step, step)
    ctx.fillRect(step, step, step, step)
  } else if (pattern === 'terrazzo') {
    const flecks: [number, number, number, string][] = [
      [28, 36, 7, '#D9A79C'],
      [82, 22, 5, '#9EB7A5'],
      [148, 44, 8, '#D4B48C'],
      [212, 30, 6, '#9DB4C9'],
      [54, 96, 8, '#C9B6CE'],
      [118, 88, 5, '#DF9F8E'],
      [184, 108, 7, '#8CB092'],
      [234, 92, 6, '#C8A27A'],
      [34, 162, 6, '#9DB4C9'],
      [96, 152, 8, '#D4B48C'],
      [164, 174, 5, '#D9A79C'],
      [218, 158, 7, '#9EB7A5'],
      [48, 222, 7, '#8CB092'],
      [112, 214, 6, '#C9B6CE'],
      [176, 228, 8, '#DF9F8E'],
      [230, 216, 5, '#C8A27A'],
    ]
    for (const [fx, fy, fr, fc] of flecks) {
      ctx.fillStyle = fc
      ctx.beginPath()
      ctx.arc(fx, fy, fr, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

const WINDOW_GLASS_COLORS: Record<
  TimeOfDay,
  { color: string; emissive: string; intensity: number }
> = {
  day: { color: '#C9E8F8', emissive: '#DDF2FF', intensity: 0.25 },
  sunset: { color: '#F7B787', emissive: '#FF9E64', intensity: 0.45 },
  night: { color: '#27385C', emissive: '#3C588F', intensity: 0.35 },
}

interface WallPieceProps {
  seg: WallSegment
  roomWidth: number
  roomDepth: number
  wallColor: string
  opening?: WallOpening
  timeOfDay: TimeOfDay
  leftExt: number
  rightExt: number
  part: 'base' | 'upper'
}

function WallSegmentMesh({
  seg,
  roomWidth,
  roomDepth,
  wallColor,
  opening,
  timeOfDay,
  leftExt,
  rightExt,
  part,
}: WallPieceProps) {
  const upperHeight = WALL_HEIGHT - BASEBOARD_HEIGHT
  const wallBodyHeight = upperHeight - 0.06
  const trimColor = '#DFD3C3'
  const capColor = '#D2C4B2'
  const glass = WINDOW_GLASS_COLORS[timeOfDay]

  const totalLen = 1 + leftExt + rightExt
  const offsetAlong = (rightExt - leftExt) / 2

  let wx = 0
  let wz = 0
  let rotY = 0

  if (seg.orientation === 'h') {
    wx = seg.x - roomWidth / 2 + 0.5 + offsetAlong
    const baseZ = seg.z - roomDepth / 2
    if (seg.facing === 'north') wz = baseZ - WALL_THICKNESS / 2
    else if (seg.facing === 'south') wz = baseZ + WALL_THICKNESS / 2
    else wz = baseZ
    rotY = 0
  } else {
    wz = seg.z - roomDepth / 2 + 0.5
    const baseX = seg.x - roomWidth / 2
    if (seg.facing === 'west') wx = baseX - WALL_THICKNESS / 2
    else if (seg.facing === 'east') wx = baseX + WALL_THICKNESS / 2
    else wx = baseX
    rotY = Math.PI / 2
  }

  const isDoor =
    opening?.type === 'door_wood' ||
    opening?.type === 'door_glass' ||
    opening?.type === 'archway'

  if (part === 'base') {
    if (isDoor) {
      return (
        <mesh position={[wx, 0.015, wz]} rotation={[0, rotY, 0]} receiveShadow>
          <boxGeometry args={[1, 0.03, WALL_THICKNESS]} />
          <meshStandardMaterial color="#C8B49A" roughness={0.85} />
        </mesh>
      )
    }
    return (
      <mesh
        position={[wx, BASEBOARD_HEIGHT / 2, wz]}
        rotation={[0, rotY, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[totalLen, BASEBOARD_HEIGHT, WALL_THICKNESS]} />
        <meshStandardMaterial color={trimColor} roughness={0.85} />
      </mesh>
    )
  }

  // Üst duvar gövdesi (group pivotu y = BASEBOARD_HEIGHT)
  const localShiftX = -offsetAlong

  if (!opening) {
    return (
      <group position={[wx, 0, wz]} rotation={[0, rotY, 0]}>
        <mesh
          position={[0, wallBodyHeight / 2, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[totalLen, wallBodyHeight, WALL_THICKNESS]} />
          <meshStandardMaterial color={wallColor} roughness={0.88} />
        </mesh>
        <mesh
          position={[0, wallBodyHeight + 0.03, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[totalLen, 0.06, WALL_THICKNESS]} />
          <meshStandardMaterial color={capColor} roughness={0.85} />
        </mesh>
      </group>
    )
  }

  // Kapı / Kemerli Geçit
  if (isDoor) {
    const headerBottom = 3.22
    const headerH = wallBodyHeight - headerBottom
    return (
      <group position={[wx, 0, wz]} rotation={[0, rotY, 0]}>
        {/* Üst Duvar Kirişi */}
        <mesh
          position={[0, headerBottom + headerH / 2, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[totalLen, headerH, WALL_THICKNESS]} />
          <meshStandardMaterial color={wallColor} roughness={0.88} />
        </mesh>
        <mesh
          position={[0, wallBodyHeight + 0.03, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[totalLen, 0.06, WALL_THICKNESS]} />
          <meshStandardMaterial color={capColor} roughness={0.85} />
        </mesh>

        {/* Kapı Kasası */}
        <group position={[localShiftX, 0, 0]}>
          {[-0.46, 0.46].map((jx, i) => (
            <mesh
              key={i}
              position={[jx, headerBottom / 2 - 0.11, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.08, headerBottom + 0.22, WALL_THICKNESS + 0.04]} />
              <meshStandardMaterial color="#C8B093" roughness={0.78} />
            </mesh>
          ))}
          <mesh
            position={[0, headerBottom - 0.04, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[1, 0.09, WALL_THICKNESS + 0.04]} />
            <meshStandardMaterial color="#C8B093" roughness={0.78} />
          </mesh>

          {opening.type === 'archway' && (
            <>
              {[-0.34, 0.34].map((ax, i) => (
                <mesh
                  key={i}
                  position={[ax, headerBottom - 0.22, 0]}
                  castShadow
                >
                  <boxGeometry args={[0.18, 0.28, WALL_THICKNESS + 0.02]} />
                  <meshStandardMaterial color="#D4BE9F" roughness={0.8} />
                </mesh>
              ))}
            </>
          )}

          {opening.type === 'door_wood' && (
            <group position={[-0.42, -0.1, 0]} rotation={[0, -0.46, 0]}>
              <mesh position={[0.42, 1.62, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.82, 3.24, 0.07]} />
                <meshStandardMaterial color="#BA8D63" roughness={0.74} />
              </mesh>
              <mesh position={[0.72, 1.48, 0]}>
                <sphereGeometry args={[0.045, 8, 8]} />
                <meshStandardMaterial color="#D4AF6A" metalness={0.5} roughness={0.35} />
              </mesh>
            </group>
          )}

          {opening.type === 'door_glass' && (
            <group position={[-0.42, -0.1, 0]} rotation={[0, -0.46, 0]}>
              <mesh position={[0.42, 1.62, 0]} castShadow>
                <boxGeometry args={[0.82, 3.24, 0.06]} />
                <meshStandardMaterial color="#ECE5DB" roughness={0.65} />
              </mesh>
              <mesh position={[0.42, 1.66, 0]}>
                <boxGeometry args={[0.62, 2.52, 0.07]} />
                <meshStandardMaterial
                  color="#CBE6F4"
                  transparent
                  opacity={0.55}
                  roughness={0.2}
                />
              </mesh>
            </group>
          )}
        </group>
      </group>
    )
  }

  // Pencere Türleri
  const winBottom =
    opening.type === 'window_large'
      ? 0.65
      : opening.type === 'window_round'
        ? 1.4
        : 1.18
  const winTop =
    opening.type === 'window_large'
      ? 3.72
      : opening.type === 'window_round'
        ? 3.1
        : 3.38
  const winHeight = winTop - winBottom
  const winCenterY = winBottom + winHeight / 2

  return (
    <group position={[wx, 0, wz]} rotation={[0, rotY, 0]}>
      {/* Alt Duvar */}
      <mesh position={[0, winBottom / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[totalLen, winBottom, WALL_THICKNESS]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      {/* Üst Duvar */}
      <mesh
        position={[0, winTop + (wallBodyHeight - winTop) / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry
          args={[totalLen, wallBodyHeight - winTop, WALL_THICKNESS]}
        />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <mesh
        position={[0, wallBodyHeight + 0.03, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[totalLen, 0.06, WALL_THICKNESS]} />
        <meshStandardMaterial color={capColor} roughness={0.85} />
      </mesh>

      {/* Pencere Çerçevesi */}
      <group position={[localShiftX, winCenterY, 0]}>
        {opening.type === 'window_round' ? (
          <>
            {[-0.44, 0.44].map((sx, i) => (
              <mesh key={i} position={[sx, 0, 0]} castShadow>
                <boxGeometry args={[0.12, winHeight, WALL_THICKNESS]} />
                <meshStandardMaterial color={wallColor} roughness={0.88} />
              </mesh>
            ))}
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, WALL_THICKNESS + 0.04, 20]} />
              <meshStandardMaterial color="#D8C7B4" roughness={0.78} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.34, 0.34, WALL_THICKNESS + 0.06, 20]} />
              <meshStandardMaterial
                color={glass.color}
                emissive={glass.emissive}
                emissiveIntensity={glass.intensity}
                roughness={0.22}
              />
            </mesh>
          </>
        ) : (
          <>
            {[-0.47, 0.47].map((fx, i) => (
              <mesh key={i} position={[fx, 0, 0]} castShadow>
                <boxGeometry args={[0.06, winHeight, WALL_THICKNESS + 0.04]} />
                <meshStandardMaterial color="#D8C7B4" roughness={0.78} />
              </mesh>
            ))}
            <mesh position={[0, winHeight / 2 - 0.03, 0]} castShadow>
              <boxGeometry args={[1, 0.06, WALL_THICKNESS + 0.04]} />
              <meshStandardMaterial color="#D8C7B4" roughness={0.78} />
            </mesh>
            <mesh position={[0, -winHeight / 2 + 0.03, 0]} castShadow>
              <boxGeometry args={[1, 0.08, WALL_THICKNESS + 0.14]} />
              <meshStandardMaterial color="#CEBA9F" roughness={0.78} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.88, winHeight - 0.08, 0.06]} />
              <meshStandardMaterial
                color={glass.color}
                emissive={glass.emissive}
                emissiveIntensity={glass.intensity}
                transparent
                opacity={0.78}
                roughness={0.22}
              />
            </mesh>
            {opening.type === 'window_classic' && (
              <>
                <mesh castShadow>
                  <boxGeometry args={[0.05, winHeight - 0.08, 0.08]} />
                  <meshStandardMaterial color="#E6D9CA" roughness={0.75} />
                </mesh>
                <mesh position={[0, 0.08, 0]} castShadow>
                  <boxGeometry args={[0.88, 0.05, 0.08]} />
                  <meshStandardMaterial color="#E6D9CA" roughness={0.75} />
                </mesh>
              </>
            )}
          </>
        )}
      </group>
    </group>
  )
}

interface FloorInstancesProps {
  cells: { gx: number; gz: number }[]
  roomWidth: number
  roomDepth: number
  texture?: THREE.CanvasTexture
  fallbackColor: string
  onClick: (e: ThreeEvent<MouseEvent>) => void
}

function FloorStyleInstances({
  cells,
  roomWidth,
  roomDepth,
  texture,
  fallbackColor,
  onClick,
}: FloorInstancesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh || cells.length === 0) return
    const dummy = new THREE.Object3D()
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i]
      dummy.position.set(
        cell.gx - roomWidth / 2 + 0.5,
        -FLOOR_THICKNESS / 2,
        cell.gz - roomDepth / 2 + 0.5,
      )
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [cells, roomWidth, roomDepth])

  if (cells.length === 0) return null

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, cells.length]}
      receiveShadow
      frustumCulled={false}
      onClick={onClick}
    >
      <boxGeometry args={[1, FLOOR_THICKNESS, 1]} />
      <meshStandardMaterial
        map={texture ?? undefined}
        color={texture ? '#FFFFFF' : fallbackColor}
        roughness={0.82}
        metalness={0.02}
      />
    </instancedMesh>
  )
}

function PlinthInstances({
  cells,
  roomWidth,
  roomDepth,
}: {
  cells: { gx: number; gz: number }[]
  roomWidth: number
  roomDepth: number
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh || cells.length === 0) return
    const dummy = new THREE.Object3D()
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i]
      dummy.position.set(
        cell.gx - roomWidth / 2 + 0.5,
        -FLOOR_THICKNESS - 0.12,
        cell.gz - roomDepth / 2 + 0.5,
      )
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [cells, roomWidth, roomDepth])

  if (cells.length === 0) return null

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, cells.length]}
      receiveShadow
      frustumCulled={false}
    >
      <boxGeometry args={[1.28, 0.24, 1.28]} />
      <meshStandardMaterial color="#D5C9BA" roughness={0.9} metalness={0.02} />
    </instancedMesh>
  )
}

export function RoomShell() {
  const room = useRoomStore((s) => s.room)
  const showGrid = useRoomStore((s) => s.showGrid)
  const photoMode = useRoomStore((s) => s.photoMode)
  const timeOfDay = useRoomStore((s) => s.timeOfDay)
  const wallVisibilityMode = useRoomStore((s) => s.wallVisibilityMode)
  const isPlacingOrMoving = useRoomStore(
    (s) => Boolean(s.placingCatalogId || s.movingItemId || s.buildTool),
  )
  const selectItem = useRoomStore((s) => s.selectItem)

  const { width, depth, wallColor, floorColor, floorPattern } = room

  // Aktif hücre listesi ve benzersiz zemin stilleri
  const { activeCells, uniqueStyles, styleBuckets } = useMemo(() => {
    const cells: { gx: number; gz: number; styleKey: string; color: string; pattern: FloorPattern }[] = []
    const styles = new Map<string, { color: string; pattern: FloorPattern }>()
    const buckets = new Map<
      string,
      { color: string; cells: { gx: number; gz: number }[] }
    >()

    for (let gz = 0; gz < depth; gz++) {
      for (let gx = 0; gx < width; gx++) {
        if (!isCellActive(room, gx, gz)) continue
        const ov = room.tileOverrides?.[cellKey(gx, gz)]
        const c = ov?.floorColor ?? floorColor
        const p = ov?.floorPattern ?? floorPattern
        const sk = `${c}|${p}`
        if (!styles.has(sk)) styles.set(sk, { color: c, pattern: p })
        let bucket = buckets.get(sk)
        if (!bucket) {
          bucket = { color: c, cells: [] }
          buckets.set(sk, bucket)
        }
        bucket.cells.push({ gx, gz })
        cells.push({ gx, gz, styleKey: sk, color: c, pattern: p })
      }
    }
    return { activeCells: cells, uniqueStyles: styles, styleBuckets: buckets }
  }, [room, width, depth, floorColor, floorPattern])

  const styleSignature = useMemo(
    () => Array.from(uniqueStyles.keys()).sort().join(';'),
    [uniqueStyles],
  )

  const [textureMap, setTextureMap] = useState<Record<string, THREE.CanvasTexture>>({})

  useEffect(() => {
    const nextMap: Record<string, THREE.CanvasTexture> = {}
    for (const [key, style] of uniqueStyles.entries()) {
      nextMap[key] = createFloorTexture(style.color, style.pattern)
    }
    setTextureMap(nextMap)
    return () => {
      for (const tex of Object.values(nextMap)) {
        tex.dispose()
      }
    }
  }, [styleSignature])

  // Aktif hücrelere göre grid çizgileri
  const [gridGeometry, setGridGeometry] = useState<THREE.BufferGeometry | null>(null)
  const activeSignature = useMemo(
    () => `${width}x${depth}:${(room.excludedCells ?? []).join(',')}`,
    [width, depth, room.excludedCells],
  )

  useEffect(() => {
    const positions: number[] = []
    const edgeSeen = new Set<string>()

    const addSeg = (x1: number, z1: number, x2: number, z2: number) => {
      const key = `${x1},${z1},${x2},${z2}`
      if (edgeSeen.has(key)) return
      edgeSeen.add(key)
      positions.push(x1, 0, z1, x2, 0, z2)
    }

    for (const cell of activeCells) {
      const x0 = cell.gx - width / 2
      const x1 = x0 + 1
      const z0 = cell.gz - depth / 2
      const z1 = z0 + 1
      addSeg(x0, z0, x1, z0)
      addSeg(x0, z1, x1, z1)
      addSeg(x0, z0, x0, z1)
      addSeg(x1, z0, x1, z1)
    }

    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    setGridGeometry(geom)
    return () => {
      geom.dispose()
    }
  }, [activeSignature])

  const segments = useMemo(() => computeWallSegments(room), [room])
  const openingMap = useMemo(() => {
    const map = new Map<string, WallOpening>()
    for (const o of room.openings ?? []) {
      map.set(o.edgeKey, o)
    }
    return map
  }, [room.openings])

  const groupedWalls = useMemo(() => {
    const groups: Record<WallFacing, { seg: WallSegment; leftExt: number; rightExt: number }[]> = {
      north: [],
      south: [],
      west: [],
      east: [],
      interior: [],
    }

    for (const seg of segments) {
      let leftExt = 0
      let rightExt = 0
      if (seg.orientation === 'h' && seg.kind === 'exterior') {
        if (seg.facing === 'north') {
          if (!isCellActive(room, seg.x - 1, seg.z) && !isCellActive(room, seg.x - 1, seg.z - 1)) {
            leftExt = WALL_THICKNESS
          }
          if (!isCellActive(room, seg.x + 1, seg.z) && !isCellActive(room, seg.x + 1, seg.z - 1)) {
            rightExt = WALL_THICKNESS
          }
        } else if (seg.facing === 'south') {
          if (!isCellActive(room, seg.x - 1, seg.z - 1) && !isCellActive(room, seg.x - 1, seg.z)) {
            leftExt = WALL_THICKNESS
          }
          if (!isCellActive(room, seg.x + 1, seg.z - 1) && !isCellActive(room, seg.x + 1, seg.z)) {
            rightExt = WALL_THICKNESS
          }
        }
      }
      groups[seg.facing].push({ seg, leftExt, rightExt })
    }
    return groups
  }, [segments, room])

  const northWallRef = useRef<THREE.Group>(null)
  const southWallRef = useRef<THREE.Group>(null)
  const westWallRef = useRef<THREE.Group>(null)
  const eastWallRef = useRef<THREE.Group>(null)
  const interiorWallRef = useRef<THREE.Group>(null)
  const cameraDirRef = useRef(new THREE.Vector3())

  useFrame((state, delta) => {
    const dir = state.camera.getWorldDirection(cameraDirRef.current)

    const hideNorth = wallVisibilityMode !== 'full' && dir.z > 0.02
    const hideSouth = wallVisibilityMode !== 'full' && dir.z < -0.02
    const hideWest = wallVisibilityMode !== 'full' && dir.x > 0.02
    const hideEast = wallVisibilityMode !== 'full' && dir.x < -0.02

    const backTarget = wallVisibilityMode === 'half' ? 0.24 : 1

    const animateGroup = (group: THREE.Group | null, target: number) => {
      if (!group) return
      group.scale.y = THREE.MathUtils.damp(group.scale.y, target, 14, delta)
      group.visible = group.scale.y > 0.015
    }

    animateGroup(northWallRef.current, hideNorth ? 0.001 : backTarget)
    animateGroup(southWallRef.current, hideSouth ? 0.001 : backTarget)
    animateGroup(westWallRef.current, hideWest ? 0.001 : backTarget)
    animateGroup(eastWallRef.current, hideEast ? 0.001 : backTarget)
    animateGroup(interiorWallRef.current, backTarget)
  })

  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    if (isPlacingOrMoving || photoMode) return
    if (e.delta > 6) return
    e.stopPropagation()
    selectItem(null)
  }

  const renderWallList = (
    list: { seg: WallSegment; leftExt: number; rightExt: number }[],
    part: 'base' | 'upper',
  ) =>
    list.map(({ seg, leftExt, rightExt }) => (
      <WallSegmentMesh
        key={`${seg.edgeKey}-${part}`}
        seg={seg}
        roomWidth={width}
        roomDepth={depth}
        wallColor={wallColor}
        opening={openingMap.get(seg.edgeKey)}
        timeOfDay={timeOfDay}
        leftExt={leftExt}
        rightExt={rightExt}
        part={part}
      />
    ))

  return (
    <group>
      {/* Aktif Zemin Kareleri ve Diorama Kaidesi (InstancedMesh) */}
      <group>
        {Array.from(styleBuckets.entries()).map(([styleKey, bucket]) => (
          <FloorStyleInstances
            key={`${styleKey}-${bucket.cells.length}`}
            cells={bucket.cells}
            roomWidth={width}
            roomDepth={depth}
            texture={textureMap[styleKey]}
            fallbackColor={bucket.color}
            onClick={handleFloorClick}
          />
        ))}
        <PlinthInstances
          key={`plinth-${activeCells.length}`}
          cells={activeCells}
          roomWidth={width}
          roomDepth={depth}
        />
      </group>

      {/* İç Alan Grid Çizgileri */}
      {showGrid && !photoMode && gridGeometry && (
        <lineSegments geometry={gridGeometry} position={[0, 0.008, 0]}>
          <lineBasicMaterial color="#6F6050" transparent opacity={0.28} />
        </lineSegments>
      )}

      {/* Sabit Süpürgelik / Eşik Katmanı */}
      {renderWallList(groupedWalls.north, 'base')}
      {renderWallList(groupedWalls.south, 'base')}
      {renderWallList(groupedWalls.west, 'base')}
      {renderWallList(groupedWalls.east, 'base')}
      {renderWallList(groupedWalls.interior, 'base')}

      {/* Cutaway Kontrollü Üst Duvar Grupları */}
      <group ref={northWallRef} position={[0, BASEBOARD_HEIGHT, 0]}>
        {renderWallList(groupedWalls.north, 'upper')}
      </group>
      <group ref={southWallRef} position={[0, BASEBOARD_HEIGHT, 0]}>
        {renderWallList(groupedWalls.south, 'upper')}
      </group>
      <group ref={westWallRef} position={[0, BASEBOARD_HEIGHT, 0]}>
        {renderWallList(groupedWalls.west, 'upper')}
      </group>
      <group ref={eastWallRef} position={[0, BASEBOARD_HEIGHT, 0]}>
        {renderWallList(groupedWalls.east, 'upper')}
      </group>
      <group ref={interiorWallRef} position={[0, BASEBOARD_HEIGHT, 0]}>
        {renderWallList(groupedWalls.interior, 'upper')}
      </group>
    </group>
  )
}
