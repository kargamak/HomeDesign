import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import type { TimeOfDay } from '../../shared/types'
import { getCatalogItem } from '../data/catalog'
import { getEffectiveSize, itemToWorldCenter } from '../data/placement'
import { useRoomStore } from '../store/useRoomStore'
import { BuildOverlay } from './BuildOverlay'
import { CameraRig } from './CameraRig'
import { FurnitureMesh } from './FurnitureMesh'
import {
  CoopSceneOverlays,
  LocalCursorTracker,
  PartnerCursors,
} from './PartnerCursor'
import { PlacementGhost } from './PlacementGhost'
import { RoomShell } from './RoomShell'

interface LightingPreset {
  bg: string
  ambient: number
  hemiSky: string
  hemiGround: string
  hemiIntensity: number
  sunColor: string
  sunIntensity: number
  fillColor: string
  fillIntensity: number
}

const LIGHTING_PRESETS: Record<TimeOfDay, LightingPreset> = {
  day: {
    bg: '#ECE6DC',
    ambient: 0.52,
    hemiSky: '#FFFDF8',
    hemiGround: '#D2C0AA',
    hemiIntensity: 0.55,
    sunColor: '#FFF7E8',
    sunIntensity: 1.35,
    fillColor: '#DDEAF8',
    fillIntensity: 0.35,
  },
  sunset: {
    bg: '#F3D6C4',
    ambient: 0.4,
    hemiSky: '#FFD2A6',
    hemiGround: '#876363',
    hemiIntensity: 0.5,
    sunColor: '#FFA463',
    sunIntensity: 1.45,
    fillColor: '#A193C9',
    fillIntensity: 0.38,
  },
  night: {
    bg: '#1A2033',
    ambient: 0.28,
    hemiSky: '#6C84B5',
    hemiGround: '#211E2B',
    hemiIntensity: 0.38,
    sunColor: '#9DB8FF',
    sunIntensity: 0.85,
    fillColor: '#475982',
    fillIntensity: 0.25,
  },
}

export function SceneCanvas() {
  const room = useRoomStore((s) => s.room)
  const items = useRoomStore((s) => s.items)
  const selectedItemId = useRoomStore((s) => s.selectedItemId)
  const placingCatalogId = useRoomStore((s) => s.placingCatalogId)
  const movingItemId = useRoomStore((s) => s.movingItemId)
  const buildTool = useRoomStore((s) => s.buildTool)
  const photoMode = useRoomStore((s) => s.photoMode)
  const timeOfDay = useRoomStore((s) => s.timeOfDay)
  const selectItem = useRoomStore((s) => s.selectItem)
  const cancelPlacing = useRoomStore((s) => s.cancelPlacing)
  const cancelMoving = useRoomStore((s) => s.cancelMoving)

  const rightDownPosRef = useRef<{ x: number; y: number } | null>(null)

  const preset = LIGHTING_PRESETS[timeOfDay]
  const isEditingMode = Boolean(placingCatalogId || movingItemId || buildTool)

  const shadowExtent = Math.max(
    20,
    Math.ceil(Math.max(room.width, room.depth) * 0.72),
  )
  const sunPosition: [number, number, number] =
    timeOfDay === 'sunset'
      ? [shadowExtent * 0.9, shadowExtent * 0.65, shadowExtent * 0.65]
      : [shadowExtent * 0.75, shadowExtent * 1.15, shadowExtent * 0.65]

  return (
    <div
      className="h-full w-full"
      data-room-canvas="true"
      onPointerDown={(e) => {
        if (e.button === 2) {
          rightDownPosRef.current = { x: e.clientX, y: e.clientY }
        }
      }}
      onContextMenu={(e) => {
        e.preventDefault()
        // Yapı araçları (oda ekleme, zemin, duvar, kapı, boya) sağ tıkla kapanmaz
        if (buildTool) return

        const start = rightDownPosRef.current
        rightDownPosRef.current = null
        const moved = start
          ? Math.hypot(e.clientX - start.x, e.clientY - start.y)
          : 0
        if (moved > 5) return

        if (placingCatalogId) {
          cancelPlacing()
        } else if (movingItemId) {
          cancelMoving()
        }
      }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <color attach="background" args={[preset.bg]} />

        <ambientLight intensity={preset.ambient} />
        <hemisphereLight
          args={[preset.hemiSky, preset.hemiGround, preset.hemiIntensity]}
        />

        <directionalLight
          castShadow
          position={sunPosition}
          color={preset.sunColor}
          intensity={preset.sunIntensity}
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-shadowExtent}
          shadow-camera-right={shadowExtent}
          shadow-camera-top={shadowExtent}
          shadow-camera-bottom={-shadowExtent}
          shadow-camera-near={1}
          shadow-camera-far={160}
          shadow-bias={-0.0005}
          shadow-normalBias={0.02}
        />

        <directionalLight
          position={[-shadowExtent * 0.7, shadowExtent * 0.6, -shadowExtent * 0.6]}
          color={preset.fillColor}
          intensity={preset.fillIntensity}
        />

        <CameraRig />
        <RoomShell />

        {items.map((item) => {
          if (item.id === movingItemId && !photoMode) return null
          const catalogItem = getCatalogItem(item.catalogId)
          if (!catalogItem) return null
          const eff = getEffectiveSize(catalogItem, item.rotation)
          const center = itemToWorldCenter(
            item.x,
            item.z,
            eff.width,
            eff.depth,
            room.width,
            room.depth,
          )
          return (
            <FurnitureMesh
              key={item.id}
              catalogId={item.catalogId}
              color={item.color}
              rotation={item.rotation}
              timeOfDay={timeOfDay}
              position={[center.x, 0, center.z]}
              isSelected={!photoMode && item.id === selectedItemId}
              disablePointer={isEditingMode || photoMode}
              onSelect={() => selectItem(item.id)}
            />
          )
        })}

        {!photoMode && <PlacementGhost />}
        {!photoMode && <BuildOverlay />}
        {!photoMode && <LocalCursorTracker />}
        {!photoMode && <PartnerCursors />}
        {!photoMode && <CoopSceneOverlays />}
      </Canvas>
    </div>
  )
}
