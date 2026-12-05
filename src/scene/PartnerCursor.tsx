import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { PlayerPresence } from '../../shared/types'
import { getCatalogItem } from '../data/catalog'
import { getEffectiveSize, itemToWorldCenter } from '../data/placement'
import { useCoopStore } from '../store/useCoopStore'
import { useRoomStore } from '../store/useRoomStore'

const GROUND_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)

/**
 * Passively tracks local pointer ray intersections on the ground plane
 * without obstructing clicks, orbit controls, or build tools.
 */
export function LocalCursorTracker() {
  const { camera, gl } = useThree()
  const localCursorSender = useCoopStore((s) => s.localCursorSender)
  const raycasterRef = useRef(new THREE.Raycaster())
  const ndcRef = useRef(new THREE.Vector2())
  const hitRef = useRef(new THREE.Vector3())

  useEffect(() => {
    if (!localCursorSender) return
    const dom = gl.domElement

    const handlePointerMove = (event: PointerEvent) => {
      const rect = dom.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return

      ndcRef.current.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      )
      raycasterRef.current.setFromCamera(ndcRef.current, camera)
      const hit = raycasterRef.current.ray.intersectPlane(
        GROUND_PLANE,
        hitRef.current,
      )
      if (hit && Number.isFinite(hit.x) && Number.isFinite(hit.z)) {
        localCursorSender({
          x: Math.round(hit.x * 100) / 100,
          z: Math.round(hit.z * 100) / 100,
        })
      }
    }

    const handlePointerLeave = () => {
      localCursorSender(null)
    }

    dom.addEventListener('pointermove', handlePointerMove, { passive: true })
    dom.addEventListener('pointerleave', handlePointerLeave, { passive: true })
    return () => {
      dom.removeEventListener('pointermove', handlePointerMove)
      dom.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [camera, gl, localCursorSender])

  return null
}

function PartnerCursorMesh({ player }: { player: PlayerPresence }) {
  const groupRef = useRef<THREE.Group>(null)
  const coneRef = useRef<THREE.Mesh>(null)
  const targetRef = useRef<{ x: number; z: number }>({
    x: player.cursor?.x ?? 0,
    z: player.cursor?.z ?? 0,
  })
  const initializedRef = useRef(false)

  if (player.cursor) {
    targetRef.current = player.cursor
  }

  useEffect(() => {
    if (!initializedRef.current && groupRef.current && player.cursor) {
      groupRef.current.position.set(player.cursor.x, 0, player.cursor.z)
      initializedRef.current = true
    }
  }, [player.cursor])

  useFrame((state, delta) => {
    const group = groupRef.current
    if (group) {
      const alpha = Math.min(1, delta * 14)
      group.position.x = THREE.MathUtils.lerp(
        group.position.x,
        targetRef.current.x,
        alpha,
      )
      group.position.z = THREE.MathUtils.lerp(
        group.position.z,
        targetRef.current.z,
        alpha,
      )
    }
    const cone = coneRef.current
    if (cone) {
      const t = state.clock.elapsedTime
      cone.position.y = 0.52 + Math.sin(t * 3.5) * 0.06
      cone.rotation.y = t * 1.4
    }
  })

  if (!player.cursor) return null

  return (
    <group ref={groupRef}>
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.24, 0.34, 24]} />
        <meshBasicMaterial
          color={player.color}
          transparent
          opacity={0.85}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={coneRef} position={[0, 0.52, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.16, 0.36, 8]} />
        <meshStandardMaterial
          color={player.color}
          emissive={player.color}
          emissiveIntensity={0.35}
          roughness={0.35}
        />
      </mesh>
      <Html
        position={[0, 1.05, 0]}
        center
        zIndexRange={[10, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div className="flex items-center gap-1.5 rounded-full border border-white/80 bg-stone-900/90 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-white shadow-md backdrop-blur-xs">
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: player.color }}
          />
          <span>{player.name}</span>
        </div>
      </Html>
    </group>
  )
}

/**
 * Renders live 3D cursors and name tags for all connected remote partners.
 */
export function PartnerCursors() {
  const remotePlayers = useCoopStore((s) => s.remotePlayers)

  return (
    <>
      {remotePlayers
        .filter((player) => player.cursor !== null)
        .map((player) => (
          <PartnerCursorMesh key={player.id} player={player} />
        ))}
    </>
  )
}

/**
 * Renders soft-lock highlights held by partners and floating sticky notes
 * attached to placed furniture items inside the main 3D scene.
 */
export function CoopSceneOverlays() {
  const room = useRoomStore((s) => s.room)
  const items = useRoomStore((s) => s.items)
  const remotePlayers = useCoopStore((s) => s.remotePlayers)

  const lockByItemId = new Map<string, PlayerPresence>()
  for (const player of remotePlayers) {
    if (player.selectedItemId) {
      lockByItemId.set(player.selectedItemId, player)
    }
  }

  return (
    <>
      {items.map((item) => {
        const lockOwner = lockByItemId.get(item.id)
        const noteText = item.note?.trim()
        if (!lockOwner && !noteText) return null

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
          <group key={`overlay-${item.id}`} position={[center.x, 0, center.z]}>
            {lockOwner && (
              <>
                <mesh position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[eff.width + 0.14, eff.depth + 0.14]} />
                  <meshBasicMaterial
                    color={lockOwner.color}
                    transparent
                    opacity={0.28}
                    depthWrite={false}
                  />
                </mesh>
                <Html
                  position={[0, 2.1, 0]}
                  center
                  zIndexRange={[10, 0]}
                  style={{ pointerEvents: 'none' }}
                >
                  <div
                    className="flex items-center gap-1 rounded-full border border-white/80 px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-white shadow-md"
                    style={{ backgroundColor: lockOwner.color }}
                  >
                    <span>🔒 {lockOwner.name}</span>
                  </div>
                </Html>
              </>
            )}

            {noteText && (
              <Html
                position={[0, 1.55, 0]}
                center
                zIndexRange={[10, 0]}
                style={{ pointerEvents: 'none' }}
              >
                <div className="max-w-[140px] truncate rounded-lg border border-amber-300/90 bg-amber-50/95 px-2 py-0.5 text-[10px] font-semibold text-amber-950 shadow-sm backdrop-blur-xs">
                  📝 {noteText}
                </div>
              </Html>
            )}
          </group>
        )
      })}
    </>
  )
}
