import { Canvas, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { getCatalogItem } from '../data/catalog'
import { FurnitureMesh } from './FurnitureMesh'
import {
  dequeueNextThumbnail,
  publishThumbnail,
  subscribeQueueWake,
} from './thumbnailStore'

const THUMB_SIZE = 144
const ISO_DIR = new THREE.Vector3(1, 0.82, 1).normalize()

function ThumbnailCapturer() {
  const { gl, scene, camera, size } = useThree()
  const subjectRef = useRef<THREE.Group>(null)
  const activeIdRef = useRef<string | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)

  const advanceQueue = useCallback(() => {
    const nextId = dequeueNextThumbnail() ?? null
    activeIdRef.current = nextId
    setActiveId(nextId)
  }, [])

  useEffect(() => {
    if (activeIdRef.current === null) {
      advanceQueue()
    }
    return subscribeQueueWake(() => {
      if (activeIdRef.current === null) {
        advanceQueue()
      }
    })
  }, [advanceQueue])

  useEffect(() => {
    if (!activeId) return

    const item = getCatalogItem(activeId)
    if (!item) {
      advanceQueue()
      return
    }

    let cancelled = false
    const rafId = requestAnimationFrame(() => {
      if (cancelled) return
      const group = subjectRef.current
      if (!group) {
        advanceQueue()
        return
      }

      group.updateMatrixWorld(true)
      const box = new THREE.Box3().setFromObject(group)
      const center = new THREE.Vector3(0, 0.8, 0)
      if (!box.isEmpty()) {
        box.getCenter(center)
      }

      const ortho = camera as THREE.OrthographicCamera
      ortho.position.copy(center).addScaledVector(ISO_DIR, 22)
      ortho.lookAt(center)
      ortho.updateMatrixWorld(true)

      if (box.isEmpty()) {
        ortho.zoom = 38
      } else {
        const min = box.min
        const max = box.max
        let minX = Infinity
        let maxX = -Infinity
        let minY = Infinity
        let maxY = -Infinity
        const corner = new THREE.Vector3()

        for (let ix = 0; ix < 2; ix++) {
          for (let iy = 0; iy < 2; iy++) {
            for (let iz = 0; iz < 2; iz++) {
              corner.set(
                ix === 0 ? min.x : max.x,
                iy === 0 ? min.y : max.y,
                iz === 0 ? min.z : max.z,
              )
              corner.applyMatrix4(ortho.matrixWorldInverse)
              if (corner.x < minX) minX = corner.x
              if (corner.x > maxX) maxX = corner.x
              if (corner.y < minY) minY = corner.y
              if (corner.y > maxY) maxY = corner.y
            }
          }
        }

        const spanX = Math.max(maxX - minX, 0.35)
        const spanY = Math.max(maxY - minY, 0.35)
        const padding = 0.78
        const zoomX = (size.width * padding) / spanX
        const zoomY = (size.height * padding) / spanY
        ortho.zoom = Math.max(14, Math.min(150, Math.min(zoomX, zoomY)))
      }

      ortho.updateProjectionMatrix()
      gl.setClearColor(0x000000, 0)
      gl.render(scene, ortho)

      const dataUrl = gl.domElement.toDataURL('image/png')
      publishThumbnail(activeId, dataUrl)

      if (!cancelled) {
        advanceQueue()
      }
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(rafId)
    }
  }, [activeId, advanceQueue, camera, gl, scene, size.height, size.width])

  const activeItem = activeId ? getCatalogItem(activeId) : undefined

  if (!activeItem) return null

  return (
    <group ref={subjectRef}>
      <FurnitureMesh
        catalogId={activeItem.id}
        color={activeItem.defaultColor}
        rotation={0}
        timeOfDay={activeItem.isLightSource ? 'night' : 'day'}
        isThumbnail
        disablePointer
      />
    </group>
  )
}

/**
 * Single hidden offscreen WebGL studio that lazily renders isometric PNG
 * thumbnails for catalog furniture cards on demand.
 */
export function ThumbnailStudio() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: -9999,
        top: -9999,
        width: THUMB_SIZE,
        height: THUMB_SIZE,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <Canvas
        dpr={1}
        frameloop="demand"
        orthographic
        camera={{ near: 0.1, far: 100, position: [12, 10, 12], zoom: 40 }}
        gl={{
          alpha: true,
          antialias: true,
          preserveDrawingBuffer: true,
          powerPreference: 'low-power',
        }}
      >
        <ambientLight intensity={0.95} />
        <hemisphereLight args={['#fffdf7', '#cbd5e1', 0.55]} />
        <directionalLight position={[8, 14, 10]} intensity={1.35} />
        <directionalLight
          position={[-8, 6, -6]}
          intensity={0.45}
          color="#e0e7ff"
        />
        <ThumbnailCapturer />
      </Canvas>
    </div>
  )
}
