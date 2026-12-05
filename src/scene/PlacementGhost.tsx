import { useEffect, useState } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import type { RotationDeg } from '../../shared/types'
import { getCatalogItem } from '../data/catalog'
import {
  canPlaceItem,
  getEffectiveSize,
  itemToWorldCenter,
  snapFloorPlacement,
  snapWallPlacement,
} from '../data/placement'
import { useRoomStore } from '../store/useRoomStore'
import { FurnitureMesh } from './FurnitureMesh'

export function PlacementGhost() {
  const room = useRoomStore((s) => s.room)
  const items = useRoomStore((s) => s.items)
  const timeOfDay = useRoomStore((s) => s.timeOfDay)

  const placingCatalogId = useRoomStore((s) => s.placingCatalogId)
  const placingRotation = useRoomStore((s) => s.placingRotation)
  const placingColor = useRoomStore((s) => s.placingColor)
  const placeItem = useRoomStore((s) => s.placeItem)
  const cancelPlacing = useRoomStore((s) => s.cancelPlacing)

  const movingItemId = useRoomStore((s) => s.movingItemId)
  const movingRotation = useRoomStore((s) => s.movingRotation)
  const commitMove = useRoomStore((s) => s.commitMove)
  const cancelMoving = useRoomStore((s) => s.cancelMoving)

  const [hoverPoint, setHoverPoint] = useState<{
    wx: number
    wz: number
  } | null>(null)

  useEffect(() => {
    setHoverPoint(null)
  }, [placingCatalogId, movingItemId])

  const movingItem = movingItemId
    ? items.find((item) => item.id === movingItemId)
    : undefined

  const activeCatalogId = placingCatalogId ?? movingItem?.catalogId ?? null
  const activeCatalog = activeCatalogId
    ? getCatalogItem(activeCatalogId)
    : undefined

  if (!activeCatalog) return null

  const activeColor = placingCatalogId
    ? placingColor
    : (movingItem?.color ?? activeCatalog.defaultColor)
  const baseRotation: RotationDeg = placingCatalogId
    ? placingRotation
    : movingRotation
  const ignoreItemId = movingItem?.id

  let placement: { x: number; z: number; rotation: RotationDeg } | null = null

  if (hoverPoint) {
    if (activeCatalog.layer === 'wall') {
      placement = snapWallPlacement(
        hoverPoint.wx,
        hoverPoint.wz,
        activeCatalog,
        room,
      )
    } else {
      const snapped = snapFloorPlacement(
        hoverPoint.wx,
        hoverPoint.wz,
        activeCatalog,
        baseRotation,
        room,
      )
      placement = { ...snapped, rotation: baseRotation }
    }
  } else if (movingItem) {
    placement = {
      x: movingItem.x,
      z: movingItem.z,
      rotation: baseRotation,
    }
  }

  const valid = placement
    ? canPlaceItem(
        {
          catalogId: activeCatalog.id,
          x: placement.x,
          z: placement.z,
          rotation: placement.rotation,
        },
        room,
        items,
        ignoreItemId,
      )
    : false

  const eff = placement
    ? getEffectiveSize(activeCatalog, placement.rotation)
    : { width: activeCatalog.width, depth: activeCatalog.depth }

  const worldCenter = placement
    ? itemToWorldCenter(
        placement.x,
        placement.z,
        eff.width,
        eff.depth,
        room.width,
        room.depth,
      )
    : null

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHoverPoint({ wx: e.point.x, wz: e.point.z })
  }

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6) return
    e.stopPropagation()
    if (!placement || !valid) return
    if (placingCatalogId) {
      placeItem(placement.x, placement.z, placement.rotation)
    } else if (movingItemId) {
      commitMove(placement.x, placement.z, placement.rotation)
    }
  }

  const handleContextMenu = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    e.nativeEvent.preventDefault()
    if (placingCatalogId) cancelPlacing()
    else if (movingItemId) cancelMoving()
  }

  return (
    <group>
      {/* Görünmez Grid Raycast Düzlemi */}
      <mesh
        position={[0, 0.004, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerMove={handlePointerMove}
        onPointerOut={() => setHoverPoint(null)}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
      >
        <planeGeometry args={[room.width, room.depth]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      {placement && worldCenter && (
        <group>
          {/* Taban Grid Göstergesi */}
          <mesh
            position={[worldCenter.x, 0.014, worldCenter.z]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[eff.width - 0.04, eff.depth - 0.04]} />
            <meshBasicMaterial
              color={valid ? '#10B981' : '#EF4444'}
              transparent
              opacity={0.34}
              depthWrite={false}
            />
          </mesh>

          <FurnitureMesh
            catalogId={activeCatalog.id}
            color={activeColor}
            rotation={placement.rotation}
            timeOfDay={timeOfDay}
            position={[worldCenter.x, 0, worldCenter.z]}
            isGhost
            isValid={valid}
            disablePointer
          />
        </group>
      )}
    </group>
  )
}
