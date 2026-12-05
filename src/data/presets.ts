import {
  type PlacedItem,
  type RoomConfig,
  type RoomSnapshot,
  type TileFloorStyle,
  cellKey,
  makeEdgeKey,
} from '../../shared/types'

export interface RoomPreset {
  id: string
  name: string
  description: string
  room: RoomConfig
  items: Omit<PlacedItem, 'id'>[]
}

function fillRectTiles(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  style: TileFloorStyle,
  target: Record<string, TileFloorStyle>,
) {
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      target[cellKey(x, z)] = { ...style }
    }
  }
}

const multiRoomOverrides: Record<string, TileFloorStyle> = {}
fillRectTiles(7, 0, 15, 5, { floorColor: '#ECE8E1', floorPattern: 'terrazzo' }, multiRoomOverrides)
fillRectTiles(7, 6, 10, 11, { floorColor: '#C6D2C5', floorPattern: 'tile' }, multiRoomOverrides)
fillRectTiles(11, 6, 15, 11, { floorColor: '#EAE0D2', floorPattern: 'parquet' }, multiRoomOverrides)

const multiRoomInteriorWalls: string[] = [
  ...Array.from({ length: 12 }, (_, z) => makeEdgeKey('v', 7, z)),
  ...Array.from({ length: 9 }, (_, i) => makeEdgeKey('h', 7 + i, 6)),
  ...Array.from({ length: 6 }, (_, i) => makeEdgeKey('v', 11, 6 + i)),
]

export const ROOM_PRESETS: RoomPreset[] = [
  {
    id: 'multi_room_apartment',
    name: '2+1 Çok Odalı Daire',
    description: 'Salon, mutfak, banyo ve yatak odalı tam kat planı',
    room: {
      width: 16,
      depth: 12,
      wallColor: '#F5EFE6',
      floorColor: '#DFC5A5',
      floorPattern: 'herringbone',
      interiorWalls: multiRoomInteriorWalls,
      openings: [
        { id: 'mr-win-1', edgeKey: 'h:2:0', type: 'window_classic' },
        { id: 'mr-win-2', edgeKey: 'h:3:0', type: 'window_classic' },
        { id: 'mr-win-3', edgeKey: 'h:10:0', type: 'window_classic' },
        { id: 'mr-win-4', edgeKey: 'h:11:0', type: 'window_classic' },
        { id: 'mr-win-5', edgeKey: 'v:0:4', type: 'window_round' },
        { id: 'mr-arch-1', edgeKey: 'v:7:2', type: 'archway' },
        { id: 'mr-arch-2', edgeKey: 'v:7:3', type: 'archway' },
        { id: 'mr-door-bath', edgeKey: 'v:7:8', type: 'door_wood' },
        { id: 'mr-door-bed', edgeKey: 'h:13:6', type: 'door_wood' },
      ],
      tileOverrides: multiRoomOverrides,
    },
    items: [
      // Salon (x: 0..6, z: 0..11)
      { catalogId: 'rug', x: 2, z: 4, rotation: 0, color: '#E5D2B8' },
      { catalogId: 'chandelier', x: 3, z: 4, rotation: 0, color: '#F4DFC0' },
      { catalogId: 'tall_plant', x: 0, z: 1, rotation: 0, color: '#D6B89C' },
      { catalogId: 'aquarium', x: 4, z: 0, rotation: 0, color: '#87CBE2' },
      { catalogId: 'tv_unit', x: 0, z: 4, rotation: 90, color: '#D3B594' },
      { catalogId: 'coffee_table', x: 3, z: 4, rotation: 0, color: '#C9A782' },
      { catalogId: 'l_sofa', x: 2, z: 7, rotation: 180, color: '#9EB7A5' },
      { catalogId: 'floor_lamp', x: 1, z: 7, rotation: 0, color: '#F3DEC0' },
      { catalogId: 'cat_bed', x: 1, z: 9, rotation: 0, color: '#E8C4B8' },
      { catalogId: 'neon_sign', x: 0, z: 8, rotation: 90, color: '#FF9EBB' },

      // Mutfak (x: 7..15, z: 0..5)
      { catalogId: 'fridge', x: 7, z: 0, rotation: 0, color: '#A7C4BF' },
      { catalogId: 'stove', x: 13, z: 0, rotation: 0, color: '#E7E1D8' },
      { catalogId: 'kitchen_counter', x: 15, z: 2, rotation: 270, color: '#ECE6DD' },
      { catalogId: 'dining_table', x: 9, z: 2, rotation: 0, color: '#CFA97E' },
      { catalogId: 'chair', x: 10, z: 1, rotation: 0, color: '#E2C290' },
      { catalogId: 'chair', x: 10, z: 4, rotation: 180, color: '#E2C290' },
      { catalogId: 'wall_clock', x: 12, z: 0, rotation: 0, color: '#8B6D52' },

      // Banyo (x: 7..10, z: 6..11)
      { catalogId: 'bath_mat', x: 8, z: 8, rotation: 0, color: '#CBDAD4' },
      { catalogId: 'bath_vanity', x: 8, z: 6, rotation: 0, color: '#B8C9C3' },
      { catalogId: 'washing_machine', x: 10, z: 6, rotation: 0, color: '#F2EFEA' },
      { catalogId: 'shower_cabin', x: 9, z: 9, rotation: 0, color: '#CDE1EA' },
      { catalogId: 'toilet', x: 7, z: 10, rotation: 180, color: '#F5F3EF' },

      // Yatak Odası (x: 11..15, z: 6..11)
      { catalogId: 'round_rug', x: 12, z: 8, rotation: 0, color: '#DFC5BA' },
      { catalogId: 'wardrobe', x: 11, z: 7, rotation: 90, color: '#E4D7C5' },
      { catalogId: 'table_lamp', x: 15, z: 7, rotation: 0, color: '#EBC5B5' },
      { catalogId: 'nightstand', x: 15, z: 8, rotation: 270, color: '#D8BC9B' },
      { catalogId: 'single_bed', x: 12, z: 9, rotation: 270, color: '#DFB6AC' },
      { catalogId: 'wall_mirror', x: 11, z: 9, rotation: 90, color: '#D4B082' },
    ],
  },
  {
    id: 'cozy_living',
    name: 'Sıcak Oturma Odası',
    description: 'L koltuk, şömine, pikap ve okuma köşesi',
    room: {
      width: 12,
      depth: 12,
      wallColor: '#F5EFE6',
      floorColor: '#DFC5A5',
      floorPattern: 'herringbone',
      openings: [
        { id: 'cl-win-1', edgeKey: 'h:5:0', type: 'window_classic' },
        { id: 'cl-win-2', edgeKey: 'h:6:0', type: 'window_classic' },
      ],
    },
    items: [
      { catalogId: 'rug', x: 3, z: 4, rotation: 0, color: '#E5D2B8' },
      { catalogId: 'tall_plant', x: 0, z: 1, rotation: 0, color: '#D6B89C' },
      { catalogId: 'bookshelf', x: 0, z: 2, rotation: 90, color: '#C8A27A' },
      { catalogId: 'fireplace', x: 0, z: 5, rotation: 90, color: '#EAE2D7' },
      { catalogId: 'cat_bed', x: 1, z: 7, rotation: 0, color: '#E8C4B8' },
      { catalogId: 'record_player', x: 2, z: 0, rotation: 0, color: '#C99B6E' },
      { catalogId: 'tv_unit', x: 8, z: 0, rotation: 0, color: '#D3B594' },
      { catalogId: 'coffee_table', x: 4, z: 4, rotation: 0, color: '#C9A782' },
      { catalogId: 'armchair', x: 8, z: 4, rotation: 270, color: '#A8BFA8' },
      { catalogId: 'l_sofa', x: 3, z: 7, rotation: 180, color: '#9EB7A5' },
      { catalogId: 'floor_lamp', x: 8, z: 7, rotation: 0, color: '#F3DEC0' },
      { catalogId: 'gallery_wall', x: 1, z: 0, rotation: 0, color: '#9EB8A8' },
      { catalogId: 'wall_sconce', x: 0, z: 4, rotation: 90, color: '#F2DCBA' },
      { catalogId: 'wall_sconce', x: 0, z: 7, rotation: 90, color: '#F2DCBA' },
      { catalogId: 'wall_clock', x: 9, z: 0, rotation: 0, color: '#8B6D52' },
    ],
  },
  {
    id: 'bedroom_studio',
    name: 'Yatak & Çalışma',
    description: 'Çift kişilik yatak, makyaj masası ve çift ekran köşe',
    room: {
      width: 12,
      depth: 12,
      wallColor: '#DCE5DC',
      floorColor: '#EAE0D2',
      floorPattern: 'parquet',
      openings: [
        { id: 'bs-win-1', edgeKey: 'h:5:0', type: 'window_classic' },
        { id: 'bs-win-2', edgeKey: 'h:6:0', type: 'window_classic' },
      ],
    },
    items: [
      { catalogId: 'round_rug', x: 4, z: 5, rotation: 0, color: '#DFC5BA' },
      { catalogId: 'table_lamp', x: 0, z: 1, rotation: 0, color: '#EBC5B5' },
      { catalogId: 'wardrobe', x: 1, z: 0, rotation: 0, color: '#E4D7C5' },
      { catalogId: 'bed', x: 0, z: 2, rotation: 90, color: '#B7C9D9' },
      { catalogId: 'nightstand', x: 0, z: 6, rotation: 90, color: '#D8BC9B' },
      { catalogId: 'vanity', x: 8, z: 0, rotation: 0, color: '#EAE0D2' },
      { catalogId: 'pouf', x: 8, z: 1, rotation: 0, color: '#C9B6D4' },
      { catalogId: 'plant', x: 10, z: 1, rotation: 0, color: '#C97B5D' },
      { catalogId: 'gaming_chair', x: 8, z: 7, rotation: 0, color: '#8A9BB0' },
      { catalogId: 'gaming_desk', x: 7, z: 8, rotation: 180, color: '#8B8580' },
      { catalogId: 'paper_lantern', x: 10, z: 8, rotation: 0, color: '#F7E7CE' },
      { catalogId: 'wall_art', x: 0, z: 3, rotation: 90, color: '#D9A589' },
      { catalogId: 'wall_sconce', x: 0, z: 6, rotation: 90, color: '#F2DCBA' },
      { catalogId: 'wall_mirror', x: 9, z: 0, rotation: 0, color: '#D4B082' },
      { catalogId: 'wall_clock', x: 2, z: 0, rotation: 0, color: '#8B6D52' },
    ],
  },
  {
    id: 'kitchen_cafe',
    name: 'Mutfak & Kahve Stüdyosu',
    description: 'Retro buzdolabı, ada tezgah, kahve barı ve yemek alanı',
    room: {
      width: 12,
      depth: 12,
      wallColor: '#EDE0CE',
      floorColor: '#ECE8E1',
      floorPattern: 'terrazzo',
      openings: [
        { id: 'kc-win-1', edgeKey: 'h:5:0', type: 'window_classic' },
        { id: 'kc-win-2', edgeKey: 'h:6:0', type: 'window_classic' },
      ],
    },
    items: [
      { catalogId: 'round_rug', x: 7, z: 6, rotation: 0, color: '#E5D2B8' },
      { catalogId: 'fridge', x: 0, z: 0, rotation: 0, color: '#A7C4BF' },
      { catalogId: 'stove', x: 2, z: 0, rotation: 0, color: '#E7E1D8' },
      { catalogId: 'kitchen_counter', x: 0, z: 2, rotation: 90, color: '#ECE6DD' },
      { catalogId: 'coffee_bar', x: 0, z: 5, rotation: 90, color: '#CEAA84' },
      { catalogId: 'kitchen_island', x: 3, z: 3, rotation: 90, color: '#E5DDD0' },
      { catalogId: 'bar_stool', x: 5, z: 3, rotation: 90, color: '#D8A699' },
      { catalogId: 'bar_stool', x: 5, z: 5, rotation: 90, color: '#D8A699' },
      { catalogId: 'round_table', x: 7, z: 6, rotation: 0, color: '#DFC39F' },
      { catalogId: 'chair', x: 9, z: 6, rotation: 270, color: '#E2C290' },
      { catalogId: 'chair', x: 6, z: 7, rotation: 90, color: '#E2C290' },
      { catalogId: 'display_shelf', x: 8, z: 0, rotation: 0, color: '#DFC39F' },
      { catalogId: 'tall_plant', x: 10, z: 1, rotation: 0, color: '#D6B89C' },
      { catalogId: 'paper_lantern', x: 1, z: 8, rotation: 0, color: '#F7E7CE' },
      { catalogId: 'wall_shelf', x: 0, z: 2, rotation: 90, color: '#CEAA82' },
      { catalogId: 'wall_clock', x: 9, z: 0, rotation: 0, color: '#8B6D52' },
    ],
  },
]

export function instantiatePreset(preset: RoomPreset): RoomSnapshot {
  return {
    room: {
      ...preset.room,
      excludedCells: preset.room.excludedCells
        ? [...preset.room.excludedCells]
        : undefined,
      interiorWalls: preset.room.interiorWalls
        ? [...preset.room.interiorWalls]
        : undefined,
      openings: preset.room.openings
        ? preset.room.openings.map((o) => ({ ...o }))
        : undefined,
      tileOverrides: preset.room.tileOverrides
        ? { ...preset.room.tileOverrides }
        : undefined,
    },
    items: preset.items.map((item) => ({
      ...item,
      id: crypto.randomUUID(),
    })),
  }
}
