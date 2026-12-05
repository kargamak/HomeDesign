import { type ComponentRef, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  OrbitControls,
  OrthographicCamera,
  PerspectiveCamera,
} from '@react-three/drei'
import * as THREE from 'three'
import { useRoomStore } from '../store/useRoomStore'

const ISO_ELEVATION = Math.atan(1 / Math.SQRT2)
const ISO_RADIUS = 60
const DEFAULT_TARGET: [number, number, number] = [0, 1.4, 0]

function quarterToAzimuth(quarter: number): number {
  return Math.PI / 4 + quarter * (Math.PI / 2)
}

export function CameraRig() {
  const roomWidth = useRoomStore((s) => s.room.width)
  const roomDepth = useRoomStore((s) => s.room.depth)
  const viewMode = useRoomStore((s) => s.viewMode)
  const isoQuarter = useRoomStore((s) => s.isoQuarter)
  const buildTool = useRoomStore((s) => s.buildTool)
  const photoMode = useRoomStore((s) => s.photoMode)

  const isDragBuildTool =
    !photoMode &&
    (buildTool === 'floor_toggle' ||
      buildTool === 'wall_toggle' ||
      buildTool === 'room_draw')

  const mouseButtons = isDragBuildTool
    ? {
        LEFT: -1 as THREE.MOUSE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      }
    : {
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      }

  const orthoRef = useRef<THREE.OrthographicCamera>(null)
  const perspRef = useRef<THREE.PerspectiveCamera>(null)
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)

  const azimuthRef = useRef(quarterToAzimuth(isoQuarter))

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return

    if (viewMode === 'iso' && orthoRef.current) {
      const quarter = useRoomStore.getState().isoQuarter
      const az = quarterToAzimuth(quarter)
      azimuthRef.current = az
      const t = controls.target
      orthoRef.current.position.set(
        t.x + ISO_RADIUS * Math.cos(ISO_ELEVATION) * Math.sin(az),
        t.y + ISO_RADIUS * Math.sin(ISO_ELEVATION),
        t.z + ISO_RADIUS * Math.cos(ISO_ELEVATION) * Math.cos(az),
      )
      controls.update()
    } else if (viewMode === '3d' && perspRef.current) {
      const quarter = useRoomStore.getState().isoQuarter
      const az = quarterToAzimuth(quarter)
      const radius = 20
      const elevation = 0.52
      const t = controls.target
      perspRef.current.position.set(
        t.x + radius * Math.cos(elevation) * Math.sin(az),
        t.y + radius * Math.sin(elevation) + 1.5,
        t.z + radius * Math.cos(elevation) * Math.cos(az),
      )
      controls.update()
    }
  }, [viewMode])

  useFrame((_, delta) => {
    const controls = controlsRef.current
    if (!controls || viewMode !== 'iso' || !orthoRef.current) return

    const maxPanX = Math.max(12, roomWidth * 0.65)
    const maxPanZ = Math.max(12, roomDepth * 0.65)
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -maxPanX, maxPanX)
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0, 4)
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -maxPanZ, maxPanZ)

    const targetAz = quarterToAzimuth(isoQuarter)
    let diff =
      ((targetAz - azimuthRef.current + Math.PI) % (Math.PI * 2)) - Math.PI
    if (diff < -Math.PI) diff += Math.PI * 2

    if (Math.abs(diff) > 0.0005) {
      azimuthRef.current += diff * (1 - Math.exp(-12 * delta))
    } else {
      azimuthRef.current = targetAz
    }

    const az = azimuthRef.current
    const t = controls.target
    orthoRef.current.position.set(
      t.x + ISO_RADIUS * Math.cos(ISO_ELEVATION) * Math.sin(az),
      t.y + ISO_RADIUS * Math.sin(ISO_ELEVATION),
      t.z + ISO_RADIUS * Math.cos(ISO_ELEVATION) * Math.cos(az),
    )
    controls.update()
  })

  if (viewMode === 'iso') {
    return (
      <>
        <OrthographicCamera
          ref={orthoRef}
          makeDefault
          zoom={42}
          near={-200}
          far={350}
        />
        <OrbitControls
          key="iso"
          ref={controlsRef}
          makeDefault
          enableRotate={false}
          enableZoom
          enablePan
          mouseButtons={mouseButtons}
          minZoom={8}
          maxZoom={95}
          target={DEFAULT_TARGET}
        />
      </>
    )
  }

  return (
    <>
      <PerspectiveCamera
        ref={perspRef}
        makeDefault
        fov={42}
        near={0.1}
        far={350}
      />
      <OrbitControls
        key="3d"
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enableRotate
        enableZoom
        enablePan
        mouseButtons={mouseButtons}
        minDistance={5}
        maxDistance={95}
        maxPolarAngle={Math.PI / 2 - 0.06}
        target={DEFAULT_TARGET}
      />
    </>
  )
}
