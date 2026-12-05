import { useRef } from 'react'
import { type ThreeEvent, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { RotationDeg, TimeOfDay } from '../../shared/types'
import { getCatalogItem } from '../data/catalog'
import { useRoomStore } from '../store/useRoomStore'
import { HobbyAndMoreModels } from './furniture/HobbyAndMoreModels'
import { KitchenAndBathModels } from './furniture/KitchenAndBathModels'
import { LightingDecorWallModels } from './furniture/LightingDecorWallModels'
import { SeatingAndBedModels } from './furniture/SeatingAndBedModels'
import { TableAndStorageModels } from './furniture/TableAndStorageModels'
import { getStylePalette } from './furniture/materials'

interface FurnitureMeshProps {
  catalogId: string
  color: string
  rotation: RotationDeg
  timeOfDay: TimeOfDay
  position?: [number, number, number]
  isGhost?: boolean
  isValid?: boolean
  isSelected?: boolean
  disablePointer?: boolean
  isThumbnail?: boolean
  onSelect?: () => void
}

export function FurnitureMesh({
  catalogId,
  color,
  rotation,
  timeOfDay,
  position = [0, 0, 0],
  isGhost = false,
  isValid = true,
  isSelected = false,
  disablePointer = false,
  isThumbnail = false,
  onSelect,
}: FurnitureMeshProps) {
  const catalogItem = getCatalogItem(catalogId)
  const wallVisibilityMode = useRoomStore((s) => s.wallVisibilityMode)
  const rootRef = useRef<THREE.Group>(null)
  const cameraDirRef = useRef(new THREE.Vector3())

  useFrame((state) => {
    const group = rootRef.current
    if (!group || !catalogItem) return

    if (
      isThumbnail ||
      catalogItem.layer !== 'wall' ||
      isGhost ||
      wallVisibilityMode === 'full'
    ) {
      group.visible = true
      return
    }

    const dir = state.camera.getWorldDirection(cameraDirRef.current)
    let hidden = false
    if (rotation === 0) hidden = dir.z > 0.02
    else if (rotation === 180) hidden = dir.z < -0.02
    else if (rotation === 90) hidden = dir.x > 0.02
    else if (rotation === 270) hidden = dir.x < -0.02

    group.visible = !hidden
  })

  if (!catalogItem) return null

  const theme = getStylePalette(catalogItem.style)

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (isGhost || disablePointer || isThumbnail) return
    if (e.delta > 6) return
    e.stopPropagation()
    onSelect?.()
  }

  const modelProps = {
    catalogId: catalogItem.baseId,
    color,
    style: catalogItem.style,
    isGhost,
    isValid,
    timeOfDay,
  }

  const renderCategoryModel = () => {
    switch (catalogItem.category) {
      case 'seating':
      case 'bed':
        return <SeatingAndBedModels {...modelProps} />
      case 'table':
      case 'storage':
        return <TableAndStorageModels {...modelProps} />
      case 'kitchen':
      case 'bath':
        return <KitchenAndBathModels {...modelProps} />
      case 'lighting':
      case 'decor':
      case 'wall':
        return <LightingDecorWallModels {...modelProps} />
      case 'hobby':
        return <HobbyAndMoreModels {...modelProps} />
    }
  }

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={[0, (rotation * Math.PI) / 180, 0]}
      onClick={isGhost || disablePointer || isThumbnail ? undefined : handleClick}
    >
      <group scale={catalogItem.layer === 'wall' ? [1, 1, 1] : theme.scale}>
        {renderCategoryModel()}
      </group>

      {theme.neonTrim && !isGhost && catalogItem.layer === 'floor' && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[
              Math.min(catalogItem.width, catalogItem.depth) * 0.36,
              Math.min(catalogItem.width, catalogItem.depth) * 0.42,
              20,
            ]}
          />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={timeOfDay === 'night' ? 0.65 : 0.3}
            depthWrite={false}
          />
        </mesh>
      )}

      {isSelected && !isGhost && !isThumbnail && (
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[catalogItem.width, catalogItem.depth]} />
          <meshBasicMaterial
            color="#F59E0B"
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  )
}
