import type { FloorPattern, WallOpeningType } from '../../shared/types'

export type CatalogCategory =
  | 'seating'
  | 'bed'
  | 'table'
  | 'kitchen'
  | 'bath'
  | 'storage'
  | 'lighting'
  | 'decor'
  | 'hobby'
  | 'wall'

export type PlacementLayer = 'floor' | 'rug' | 'wall' | 'ceiling'

export type DesignStyle =
  | 'scandi'
  | 'modern'
  | 'vintage'
  | 'boho'
  | 'japandi'
  | 'classic'
  | 'industrial'
  | 'pastel'
  | 'coastal'
  | 'cyber'
  | 'rustic'

export interface DesignStyleDef {
  id: DesignStyle
  label: string
  swatch: string
  palette: string[]
}

export const DESIGN_STYLES: DesignStyleDef[] = [
  {
    id: 'scandi',
    label: 'İskandinav',
    swatch: '#D9A79C',
    palette: ['#D9A79C', '#9EB7A5', '#A9BDD1', '#E3C79B', '#C9B6CE', '#EAE2D6'],
  },
  {
    id: 'modern',
    label: 'Modern',
    swatch: '#5E6572',
    palette: ['#5E6572', '#8B95A5', '#D6CFC7', '#7691A6', '#464B54', '#C4B3A3'],
  },
  {
    id: 'vintage',
    label: 'Retro',
    swatch: '#C97B53',
    palette: ['#C97B53', '#D9A95B', '#6F8F78', '#8C6248', '#B85D54', '#DFC69E'],
  },
  {
    id: 'boho',
    label: 'Bohem',
    swatch: '#D99E82',
    palette: ['#D99E82', '#DFBF8E', '#A8B899', '#C98A7B', '#E5D3BE', '#B89B82'],
  },
  {
    id: 'japandi',
    label: 'Japandi',
    swatch: '#8D7B68',
    palette: ['#8D7B68', '#C8B9A6', '#7A8B7B', '#594E44', '#DDD4C6', '#A18E7A'],
  },
  {
    id: 'classic',
    label: 'Klasik',
    swatch: '#8B5E5A',
    palette: ['#8B5E5A', '#587266', '#566A85', '#C2A06B', '#DED3C1', '#6E4C47'],
  },
  {
    id: 'industrial',
    label: 'Endüstriyel',
    swatch: '#4D5259',
    palette: ['#4D5259', '#9B654B', '#736559', '#677480', '#383C42', '#B59B82'],
  },
  {
    id: 'pastel',
    label: 'Pastel',
    swatch: '#F0B7C2',
    palette: ['#F0B7C2', '#B8DFD2', '#BDD5F0', '#F5DFAA', '#D8C2EB', '#F7D2BD'],
  },
  {
    id: 'coastal',
    label: 'Sahil',
    swatch: '#89B8C9',
    palette: ['#89B8C9', '#EAE4D8', '#A2CCBE', '#709CB8', '#E3CEB0', '#C5DFE8'],
  },
  {
    id: 'cyber',
    label: 'Neon',
    swatch: '#E86FA8',
    palette: ['#E86FA8', '#5ECBE8', '#A678E8', '#5EE09E', '#3A3E4C', '#F2C166'],
  },
  {
    id: 'rustic',
    label: 'Rustik',
    swatch: '#9E6E47',
    palette: ['#9E6E47', '#758A68', '#B87A56', '#7D5C43', '#D4BEA3', '#615349'],
  },
]

const STYLE_MAP = new Map<DesignStyle, DesignStyleDef>(
  DESIGN_STYLES.map((s) => [s.id, s]),
)

export function getDesignStyleDef(style: DesignStyle): DesignStyleDef {
  return STYLE_MAP.get(style) ?? DESIGN_STYLES[0]
}

export interface CatalogItem {
  id: string
  baseId: string
  name: string
  baseName: string
  style: DesignStyle
  styleLabel: string
  category: CatalogCategory
  width: number
  depth: number
  layer: PlacementLayer
  defaultColor: string
  palette: string[]
  isLightSource?: boolean
}

export const CATALOG_CATEGORIES: {
  id: CatalogCategory | 'all'
  label: string
}[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'seating', label: 'Oturma' },
  { id: 'bed', label: 'Yatak' },
  { id: 'table', label: 'Masa' },
  { id: 'kitchen', label: 'Mutfak' },
  { id: 'bath', label: 'Banyo' },
  { id: 'storage', label: 'Depolama' },
  { id: 'lighting', label: 'Aydınlatma' },
  { id: 'decor', label: 'Dekor' },
  { id: 'hobby', label: 'Hobi' },
  { id: 'wall', label: 'Duvar' },
]

interface BaseArchetype {
  id: string
  name: string
  category: CatalogCategory
  width: number
  depth: number
  layer: PlacementLayer
  defaultColor: string
  palette?: string[]
  isLightSource?: boolean
}

const P_WARM = ['#D9A79C', '#9EB7A5', '#A9BDD1', '#E3C79B', '#C9B6CE', '#8C949E']
const P_WOOD = ['#D4B48C', '#B68E65', '#EAE1D5', '#9FB3A4', '#9EB1C2', '#7E7268']
const P_SOFT = ['#E8C4B8', '#C3D3C4', '#BFCFE0', '#EAD4A8', '#D6C6DD', '#CFC7BC']
const P_KITCHEN = ['#ECE6DD', '#A7BFC0', '#D9A79C', '#E4C998', '#8FA2B2', '#646A73']
const P_LIGHT = ['#F3DEC0', '#EBC4B8', '#C6D7C3', '#C4D4E3', '#DFCEE3', '#E8D19F']

// 90 temel arketip × 11 tasarım tarzı = 990 benzersiz katalog parçası
const BASE_ARCHETYPES: BaseArchetype[] = [
  // OTURMA (12)
  { id: 'sofa', name: 'Koltuk', category: 'seating', width: 3, depth: 2, layer: 'floor', defaultColor: '#D9A79C', palette: P_WARM },
  { id: 'l_sofa', name: 'L Köşe Koltuk', category: 'seating', width: 4, depth: 3, layer: 'floor', defaultColor: '#9EB7A5', palette: P_WARM },
  { id: 'loveseat', name: 'İkili Kanepe', category: 'seating', width: 2, depth: 2, layer: 'floor', defaultColor: '#A9BDD1', palette: P_WARM },
  { id: 'armchair', name: 'Berjer', category: 'seating', width: 2, depth: 2, layer: 'floor', defaultColor: '#A8BFA8', palette: P_WARM },
  { id: 'beanbag', name: 'Armut Koltuk', category: 'seating', width: 2, depth: 2, layer: 'floor', defaultColor: '#E2B49A', palette: P_SOFT },
  { id: 'rocking_chair', name: 'Sallanan Sandalye', category: 'seating', width: 1, depth: 1, layer: 'floor', defaultColor: '#C99E76', palette: P_WOOD },
  { id: 'hanging_chair', name: 'Salıncak Koltuk', category: 'seating', width: 2, depth: 2, layer: 'floor', defaultColor: '#DFC9B4', palette: P_SOFT },
  { id: 'chair', name: 'Sandalye', category: 'seating', width: 1, depth: 1, layer: 'floor', defaultColor: '#E2C290', palette: P_WARM },
  { id: 'gaming_chair', name: 'Ofis Koltuğu', category: 'seating', width: 1, depth: 1, layer: 'floor', defaultColor: '#8A9BB0', palette: ['#8A9BB0', '#D58F89', '#8EB39E', '#C3B1D1', '#5D636E', '#E3C38F'] },
  { id: 'pouf', name: 'Puf', category: 'seating', width: 1, depth: 1, layer: 'floor', defaultColor: '#C9B6D4', palette: P_SOFT },
  { id: 'floor_cushion', name: 'Yer Minderi', category: 'seating', width: 1, depth: 1, layer: 'floor', defaultColor: '#E8BFA8', palette: P_SOFT },
  { id: 'bench', name: 'Puf Sedir', category: 'seating', width: 2, depth: 1, layer: 'floor', defaultColor: '#D6BEAA', palette: P_SOFT },

  // YATAK (8)
  { id: 'bed', name: 'Çift Kişilik Yatak', category: 'bed', width: 4, depth: 4, layer: 'floor', defaultColor: '#B7C9D9', palette: P_WARM },
  { id: 'single_bed', name: 'Tek Kişilik Yatak', category: 'bed', width: 2, depth: 4, layer: 'floor', defaultColor: '#DFB6AC', palette: P_SOFT },
  { id: 'bunk_bed', name: 'Ranza', category: 'bed', width: 2, depth: 4, layer: 'floor', defaultColor: '#C8A57E', palette: P_WOOD },
  { id: 'canopy_bed', name: 'Cibinlikli Yatak', category: 'bed', width: 4, depth: 4, layer: 'floor', defaultColor: '#E8D5CB', palette: P_SOFT },
  { id: 'crib', name: 'Bebek Beşiği', category: 'bed', width: 2, depth: 1, layer: 'floor', defaultColor: '#EFE6DA', palette: P_SOFT },
  { id: 'nightstand', name: 'Komodin', category: 'bed', width: 1, depth: 1, layer: 'floor', defaultColor: '#D8BC9B', palette: P_WOOD },
  { id: 'vanity', name: 'Makyaj Masası', category: 'bed', width: 2, depth: 1, layer: 'floor', defaultColor: '#EAE0D2', palette: P_WOOD },
  { id: 'dresser', name: 'Şifonyer', category: 'bed', width: 2, depth: 1, layer: 'floor', defaultColor: '#D4B694', palette: P_WOOD },

  // MASA (9)
  { id: 'desk', name: 'Çalışma Masası', category: 'table', width: 3, depth: 2, layer: 'floor', defaultColor: '#D4B48C', palette: P_WOOD },
  { id: 'l_desk', name: 'L Çalışma Masası', category: 'table', width: 3, depth: 3, layer: 'floor', defaultColor: '#CFA97E', palette: P_WOOD },
  { id: 'gaming_desk', name: 'Çift Ekran Masa', category: 'table', width: 3, depth: 2, layer: 'floor', defaultColor: '#8B8580', palette: ['#8B8580', '#EAE1D5', '#C7A683', '#7A8E9E', '#97A89A', '#5E626A'] },
  { id: 'coffee_table', name: 'Orta Sehpa', category: 'table', width: 2, depth: 2, layer: 'floor', defaultColor: '#C9A782', palette: P_WOOD },
  { id: 'dining_table', name: 'Yemek Masası', category: 'table', width: 3, depth: 2, layer: 'floor', defaultColor: '#CFA97E', palette: P_WOOD },
  { id: 'round_table', name: 'Yuvarlak Masa', category: 'table', width: 2, depth: 2, layer: 'floor', defaultColor: '#DFC39F', palette: P_WOOD },
  { id: 'console_table', name: 'Dresuar', category: 'table', width: 2, depth: 1, layer: 'floor', defaultColor: '#C8A37C', palette: P_WOOD },
  { id: 'folding_table', name: 'Bistro Masa', category: 'table', width: 1, depth: 1, layer: 'floor', defaultColor: '#E4D6C4', palette: P_WOOD },
  { id: 'side_table', name: 'Yan Sehpa', category: 'table', width: 1, depth: 1, layer: 'floor', defaultColor: '#D9BC98', palette: P_WOOD },

  // MUTFAK (11)
  { id: 'kitchen_counter', name: 'Mutfak Tezgahı', category: 'kitchen', width: 3, depth: 1, layer: 'floor', defaultColor: '#ECE6DD', palette: P_KITCHEN },
  { id: 'fridge', name: 'Retro Buzdolabı', category: 'kitchen', width: 2, depth: 1, layer: 'floor', defaultColor: '#A7C4BF', palette: P_KITCHEN },
  { id: 'stove', name: 'Fırınlı Ocak', category: 'kitchen', width: 2, depth: 1, layer: 'floor', defaultColor: '#E7E1D8', palette: P_KITCHEN },
  { id: 'dishwasher', name: 'Bulaşık Makinesi', category: 'kitchen', width: 1, depth: 1, layer: 'floor', defaultColor: '#E8E3DC', palette: P_KITCHEN },
  { id: 'microwave_cart', name: 'Mikrodalga Standı', category: 'kitchen', width: 1, depth: 1, layer: 'floor', defaultColor: '#D6B898', palette: P_WOOD },
  { id: 'coffee_bar', name: 'Kahve Köşesi', category: 'kitchen', width: 2, depth: 1, layer: 'floor', defaultColor: '#CEAA84', palette: P_WOOD },
  { id: 'kitchen_island', name: 'Mutfak Adası', category: 'kitchen', width: 3, depth: 2, layer: 'floor', defaultColor: '#E5DDD0', palette: P_KITCHEN },
  { id: 'bar_counter', name: 'Ev Barı', category: 'kitchen', width: 3, depth: 1, layer: 'floor', defaultColor: '#A97E5C', palette: P_WOOD },
  { id: 'dining_booth', name: 'Sedirli Köşe', category: 'kitchen', width: 3, depth: 2, layer: 'floor', defaultColor: '#D99B8C', palette: P_WARM },
  { id: 'wine_rack', name: 'İçecek Dolabı', category: 'kitchen', width: 1, depth: 1, layer: 'floor', defaultColor: '#9E7B5A', palette: P_WOOD },
  { id: 'bar_stool', name: 'Bar Taburesi', category: 'kitchen', width: 1, depth: 1, layer: 'floor', defaultColor: '#D8A699', palette: P_WARM },

  // BANYO (9)
  { id: 'bathtub', name: 'Küvet', category: 'bath', width: 3, depth: 2, layer: 'floor', defaultColor: '#F6F4F0', palette: ['#F6F4F0', '#DCE7EC', '#DFEAE2', '#F2DFDB', '#EAE2D6', '#D5D8DC'] },
  { id: 'jacuzzi', name: 'Jakuzi', category: 'bath', width: 3, depth: 3, layer: 'floor', defaultColor: '#EFECE6', palette: ['#EFECE6', '#DCE7EC', '#C9B39A', '#7A8794', '#E5D8D4', '#A6BEB5'], isLightSource: true },
  { id: 'shower_cabin', name: 'Duşakabin', category: 'bath', width: 2, depth: 2, layer: 'floor', defaultColor: '#CDE1EA', palette: ['#CDE1EA', '#DCE8E2', '#EAE6DF', '#D6DCE3', '#E8DFDC', '#BFC9D1'] },
  { id: 'bath_vanity', name: 'Lavabo Dolabı', category: 'bath', width: 2, depth: 1, layer: 'floor', defaultColor: '#B8C9C3', palette: P_KITCHEN },
  { id: 'toilet', name: 'Klozet', category: 'bath', width: 1, depth: 1, layer: 'floor', defaultColor: '#F5F3EF', palette: ['#F5F3EF', '#E4EAED', '#E5ECE6', '#F2E5E2', '#EAE4DA', '#D9DCDF'] },
  { id: 'washing_machine', name: 'Çamaşır Makinesi', category: 'bath', width: 1, depth: 1, layer: 'floor', defaultColor: '#F2EFEA', palette: P_KITCHEN },
  { id: 'towel_rack', name: 'Havluluk', category: 'bath', width: 1, depth: 1, layer: 'floor', defaultColor: '#C9A47C', palette: P_WOOD },
  { id: 'laundry_basket', name: 'Çamaşır Sepeti', category: 'bath', width: 1, depth: 1, layer: 'floor', defaultColor: '#D8B994', palette: P_WOOD },
  { id: 'bath_mat', name: 'Banyo Paspası', category: 'bath', width: 2, depth: 1, layer: 'rug', defaultColor: '#CBDAD4', palette: P_SOFT },

  // DEPOLAMA (8)
  { id: 'bookshelf', name: 'Kitaplık', category: 'storage', width: 2, depth: 1, layer: 'floor', defaultColor: '#C8A27A', palette: P_WOOD },
  { id: 'tv_unit', name: 'TV Ünitesi', category: 'storage', width: 3, depth: 1, layer: 'floor', defaultColor: '#D3B594', palette: P_WOOD },
  { id: 'wardrobe', name: 'Gardırop', category: 'storage', width: 2, depth: 1, layer: 'floor', defaultColor: '#E4D7C5', palette: P_WOOD },
  { id: 'record_player', name: 'Pikap Dolabı', category: 'storage', width: 2, depth: 1, layer: 'floor', defaultColor: '#C99B6E', palette: P_WOOD },
  { id: 'display_shelf', name: 'Merdiven Raf', category: 'storage', width: 2, depth: 1, layer: 'floor', defaultColor: '#DFC39F', palette: P_WOOD },
  { id: 'shoe_rack', name: 'Ayakkabılık', category: 'storage', width: 2, depth: 1, layer: 'floor', defaultColor: '#D4B593', palette: P_WOOD },
  { id: 'coat_rack', name: 'Portmanto', category: 'storage', width: 1, depth: 1, layer: 'floor', defaultColor: '#A9815C', palette: P_WOOD },
  { id: 'chest', name: 'Ahşap Sandık', category: 'storage', width: 2, depth: 1, layer: 'floor', defaultColor: '#BA9067', palette: P_WOOD },

  // AYDINLATMA (8)
  { id: 'floor_lamp', name: 'Lambader', category: 'lighting', width: 1, depth: 1, layer: 'floor', defaultColor: '#F3DEC0', palette: P_LIGHT, isLightSource: true },
  { id: 'table_lamp', name: 'Abajur', category: 'lighting', width: 1, depth: 1, layer: 'floor', defaultColor: '#EBC5B5', palette: P_LIGHT, isLightSource: true },
  { id: 'fireplace', name: 'Şömine', category: 'lighting', width: 2, depth: 1, layer: 'floor', defaultColor: '#EAE2D7', palette: ['#EAE2D7', '#D8B39D', '#B5C4BA', '#CBD4DC', '#9C8D82', '#7A7D82'], isLightSource: true },
  { id: 'paper_lantern', name: 'Kağıt Fener', category: 'lighting', width: 1, depth: 1, layer: 'floor', defaultColor: '#F7E7CE', palette: P_LIGHT, isLightSource: true },
  { id: 'chandelier', name: 'Tavan Avizesi', category: 'lighting', width: 2, depth: 2, layer: 'ceiling', defaultColor: '#F4DFC0', palette: P_LIGHT, isLightSource: true },
  { id: 'candle_cluster', name: 'Mum Köşesi', category: 'lighting', width: 1, depth: 1, layer: 'floor', defaultColor: '#F7ECD9', palette: P_LIGHT, isLightSource: true },
  { id: 'wall_sconce', name: 'Duvar Apliği', category: 'lighting', width: 1, depth: 1, layer: 'wall', defaultColor: '#F2DCBA', palette: P_LIGHT, isLightSource: true },
  { id: 'neon_sign', name: 'Neon Duvar Yazısı', category: 'lighting', width: 2, depth: 1, layer: 'wall', defaultColor: '#FF9EBB', palette: ['#FF9EBB', '#8CE8FF', '#FFE08A', '#B8FFAF', '#D3A6FF', '#FFAC8A'], isLightSource: true },

  // DEKOR (6)
  { id: 'rug', name: 'Halı', category: 'decor', width: 4, depth: 3, layer: 'rug', defaultColor: '#E5D2B8', palette: P_SOFT },
  { id: 'round_rug', name: 'Yuvarlak Halı', category: 'decor', width: 3, depth: 3, layer: 'rug', defaultColor: '#DFC5BA', palette: P_SOFT },
  { id: 'plant', name: 'Saksı Bitkisi', category: 'decor', width: 1, depth: 1, layer: 'floor', defaultColor: '#C97B5D', palette: ['#C97B5D', '#E2CFC1', '#A6B9AD', '#D9B67F', '#9BA9B8', '#7B746E'] },
  { id: 'tall_plant', name: 'Deve Tabanı', category: 'decor', width: 1, depth: 1, layer: 'floor', defaultColor: '#D6B89C', palette: ['#D6B89C', '#C97B5D', '#EAE2D6', '#A7B8AA', '#A5B6C4', '#7C746E'] },
  { id: 'cat_bed', name: 'Kedi Yatağı', category: 'decor', width: 1, depth: 1, layer: 'floor', defaultColor: '#E8C4B8', palette: P_SOFT },
  { id: 'gazebo_swing', name: 'Bahçe Kamelyası', category: 'decor', width: 3, depth: 3, layer: 'floor', defaultColor: '#E5D5C3', palette: P_SOFT, isLightSource: true },

  // HOBİ & BAHÇE (13)
  { id: 'piano', name: 'Piyano', category: 'hobby', width: 3, depth: 1, layer: 'floor', defaultColor: '#565A64', palette: ['#565A64', '#8D6649', '#EAE2D6', '#7A8E88', '#8391A1', '#A37B73'] },
  { id: 'drum_kit', name: 'Bateri Seti', category: 'hobby', width: 2, depth: 2, layer: 'floor', defaultColor: '#C97A70', palette: P_WARM },
  { id: 'pool_table', name: 'Bilardo Masası', category: 'hobby', width: 3, depth: 2, layer: 'floor', defaultColor: '#5E8D6F', palette: ['#5E8D6F', '#5E7C99', '#995E66', '#8A6F56', '#73658C', '#4D5259'] },
  { id: 'home_gym', name: 'Spor İstasyonu', category: 'hobby', width: 2, depth: 2, layer: 'floor', defaultColor: '#5B626D', palette: ['#5B626D', '#8C625B', '#5D7D72', '#64768A', '#8D7B68', '#3F444C'] },
  { id: 'easel', name: 'Şövale & Tuval', category: 'hobby', width: 1, depth: 1, layer: 'floor', defaultColor: '#D99E89', palette: P_WARM },
  { id: 'aquarium', name: 'Akvaryum', category: 'hobby', width: 2, depth: 1, layer: 'floor', defaultColor: '#87CBE2', palette: ['#87CBE2', '#9EDBD0', '#A4BFE0', '#D9C3B0', '#7B8B9A', '#EAE2D6'], isLightSource: true },
  { id: 'guitar_stand', name: 'Akustik Gitar', category: 'hobby', width: 1, depth: 1, layer: 'floor', defaultColor: '#C98A5B', palette: P_WOOD },
  { id: 'treadmill', name: 'Koşu Bandı', category: 'hobby', width: 2, depth: 1, layer: 'floor', defaultColor: '#676D78', palette: ['#676D78', '#8E99A6', '#D99B8C', '#8EB09F', '#B6A8C4', '#4B4F57'] },
  { id: 'yoga_mat', name: 'Yoga Matı', category: 'hobby', width: 2, depth: 1, layer: 'rug', defaultColor: '#A9C2B3', palette: P_SOFT },
  { id: 'arcade_machine', name: 'Atari Makinesi', category: 'hobby', width: 1, depth: 1, layer: 'floor', defaultColor: '#DF8B7C', palette: ['#DF8B7C', '#89A8C9', '#E0BE73', '#96BF9E', '#B79BC9', '#5A606B'], isLightSource: true },
  { id: 'dog_house', name: 'Evcil Hayvan Çadırı', category: 'hobby', width: 2, depth: 1, layer: 'floor', defaultColor: '#EAE0D2', palette: P_SOFT },
  { id: 'cactus', name: 'Büyük Kaktüs', category: 'hobby', width: 1, depth: 1, layer: 'floor', defaultColor: '#D19374', palette: ['#D19374', '#E4CFC0', '#9EB5A8', '#D8B97F', '#9AA9B8', '#78726C'] },
  { id: 'balcony_planter', name: 'Çiçeklik', category: 'hobby', width: 2, depth: 1, layer: 'floor', defaultColor: '#C99B74', palette: P_WOOD },

  // DUVAR (6)
  { id: 'wall_art', name: 'Duvar Tablosu', category: 'wall', width: 2, depth: 1, layer: 'wall', defaultColor: '#D9A589', palette: P_WARM },
  { id: 'gallery_wall', name: 'Üçlü Tablo Seti', category: 'wall', width: 3, depth: 1, layer: 'wall', defaultColor: '#9EB8A8', palette: P_WARM },
  { id: 'wall_mirror', name: 'Duvar Aynası', category: 'wall', width: 1, depth: 1, layer: 'wall', defaultColor: '#D4B082', palette: P_WOOD },
  { id: 'wall_shelf', name: 'Duvar Rafı', category: 'wall', width: 2, depth: 1, layer: 'wall', defaultColor: '#CEAA82', palette: P_WOOD },
  { id: 'wall_clock', name: 'Duvar Saati', category: 'wall', width: 1, depth: 1, layer: 'wall', defaultColor: '#8B6D52', palette: P_WOOD },
  { id: 'wall_tv', name: 'Duvar TV', category: 'wall', width: 3, depth: 1, layer: 'wall', defaultColor: '#2E323A', palette: ['#2E323A', '#474C56', '#706862', '#8C847C', '#3E4B5B', '#EAE2D6'] },
]

export function getStyleVariantId(baseId: string, style: DesignStyle): string {
  return style === 'scandi' ? baseId : `${baseId}__${style}`
}

export const CATALOG_ITEMS: CatalogItem[] = (() => {
  const list: CatalogItem[] = []
  for (let sIdx = 0; sIdx < DESIGN_STYLES.length; sIdx++) {
    const styleDef = DESIGN_STYLES[sIdx]
    for (let bIdx = 0; bIdx < BASE_ARCHETYPES.length; bIdx++) {
      const base = BASE_ARCHETYPES[bIdx]
      const isScandi = styleDef.id === 'scandi'
      const styleColor =
        styleDef.palette[(bIdx + sIdx) % styleDef.palette.length]
      list.push({
        id: getStyleVariantId(base.id, styleDef.id),
        baseId: base.id,
        name: isScandi ? base.name : `${styleDef.label} ${base.name}`,
        baseName: base.name,
        style: styleDef.id,
        styleLabel: styleDef.label,
        category: base.category,
        width: base.width,
        depth: base.depth,
        layer: base.layer,
        defaultColor: isScandi ? base.defaultColor : styleColor,
        palette: isScandi ? (base.palette ?? styleDef.palette) : styleDef.palette,
        isLightSource: base.isLightSource,
      })
    }
  }
  return list
})()

const CATALOG_MAP = new Map<string, CatalogItem>(
  CATALOG_ITEMS.map((item) => [item.id, item]),
)

export function getCatalogItem(catalogId: string): CatalogItem | undefined {
  return CATALOG_MAP.get(catalogId)
}

export const WALL_OPENING_OPTIONS: {
  id: WallOpeningType
  label: string
  kind: 'door' | 'window'
}[] = [
  { id: 'door_wood', label: 'Ahşap Kapı', kind: 'door' },
  { id: 'door_glass', label: 'Camlı Kapı', kind: 'door' },
  { id: 'archway', label: 'Kemerli Geçit', kind: 'door' },
  { id: 'window_classic', label: 'Klasik Pencere', kind: 'window' },
  { id: 'window_large', label: 'Panoramik Pencere', kind: 'window' },
  { id: 'window_round', label: 'Yuvarlak Pencere', kind: 'window' },
]

export const WALL_COLOR_PALETTE: { label: string; color: string }[] = [
  { label: 'Krem', color: '#F5EFE6' },
  { label: 'Sıcak Kum', color: '#EDE0CE' },
  { label: 'Adaçayı', color: '#DCE5DC' },
  { label: 'Pudra', color: '#F2E0DC' },
  { label: 'Bulut Mavisi', color: '#DCE7F0' },
  { label: 'Lavanta', color: '#E8E0EE' },
  { label: 'Tereyağı', color: '#F5EBCB' },
  { label: 'Şeftali', color: '#F4DFD0' },
  { label: 'Nane', color: '#D7EAE3' },
  { label: 'Gül Kurusu', color: '#E8D1D1' },
  { label: 'Taş Grisi', color: '#DFE1E3' },
  { label: 'Gece Mavisi', color: '#6E7F98' },
]

export const FLOOR_COLOR_PALETTE: { label: string; color: string }[] = [
  { label: 'Açık Meşe', color: '#DFC5A5' },
  { label: 'Bal Meşe', color: '#CFA67B' },
  { label: 'Ceviz', color: '#A57C58' },
  { label: 'Koyu Abanoz', color: '#6E5644' },
  { label: 'Beyaz Çam', color: '#EAE0D2' },
  { label: 'Terakota', color: '#D39E84' },
  { label: 'Adaçayı Karo', color: '#C6D2C5' },
  { label: 'Buz Mavisi', color: '#CBD6DF' },
  { label: 'Krem Mermer', color: '#ECE8E1' },
  { label: 'Kumtaşı', color: '#D8CEBE' },
  { label: 'Gri Taş', color: '#B4B6B8' },
  { label: 'Antrasit', color: '#7D7A77' },
]

export const FLOOR_PATTERN_OPTIONS: { id: FloorPattern; label: string }[] = [
  { id: 'wood', label: 'Ahşap' },
  { id: 'herringbone', label: 'Balıksırtı' },
  { id: 'parquet', label: 'Parke' },
  { id: 'tile', label: 'Karo' },
  { id: 'checker', label: 'Dama' },
  { id: 'terrazzo', label: 'Terrazzo' },
  { id: 'solid', label: 'Düz' },
]

export const ROOM_SIZE_PRESETS: {
  label: string
  width: number
  depth: number
}[] = [
  { label: '12×12 (Standart)', width: 12, depth: 12 },
  { label: '16×12 (Stüdyo)', width: 16, depth: 12 },
  { label: '20×16 (Geniş Daire)', width: 20, depth: 16 },
  { label: '28×22 (Villa)', width: 28, depth: 22 },
  { label: '36×28 (Büyük Villa)', width: 36, depth: 28 },
  { label: '48×36 (Malikane)', width: 48, depth: 36 },
]
