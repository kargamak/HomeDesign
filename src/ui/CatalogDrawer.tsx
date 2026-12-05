import { useEffect, useState } from 'react'
import {
  Archive,
  Armchair,
  Bath,
  BedDouble,
  BrickWall,
  ChevronLeft,
  Combine,
  DoorOpen,
  Eraser,
  Frame,
  Gamepad2,
  Grid2x2Plus,
  Hammer,
  LampFloor,
  PaintBucket,
  Paintbrush,
  PanelLeftOpen,
  Palette,
  PlusSquare,
  Search,
  Sparkles,
  Table,
  Trash2,
  UtensilsCrossed,
  Wand2,
  X,
} from 'lucide-react'
import {
  CATALOG_CATEGORIES,
  CATALOG_ITEMS,
  type CatalogCategory,
  DESIGN_STYLES,
  type DesignStyle,
  FLOOR_COLOR_PALETTE,
  FLOOR_PATTERN_OPTIONS,
  ROOM_SIZE_PRESETS,
  WALL_COLOR_PALETTE,
  WALL_OPENING_OPTIONS,
} from '../data/catalog'
import { ROOM_PRESETS, instantiatePreset } from '../data/presets'
import {
  type BuildTool,
  type RoomConnector,
  useRoomStore,
} from '../store/useRoomStore'
import { CatalogThumbnail } from './CatalogThumbnail'

const CATEGORY_ICONS: Record<CatalogCategory, typeof Armchair> = {
  seating: Armchair,
  bed: BedDouble,
  table: Table,
  kitchen: UtensilsCrossed,
  bath: Bath,
  storage: Archive,
  lighting: LampFloor,
  decor: Sparkles,
  hobby: Gamepad2,
  wall: Frame,
}

export function CatalogDrawer() {
  const [isOpen, setIsOpen] = useState(true)
  const [tab, setTab] = useState<'furniture' | 'build' | 'style'>('furniture')
  const [category, setCategory] = useState<CatalogCategory | 'all'>('all')
  const [styleFilter, setStyleFilter] = useState<DesignStyle | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [visibleLimit, setVisibleLimit] = useState(48)
  const [manualDir, setManualDir] = useState<'east' | 'west' | 'south' | 'north'>('east')
  const [manualW, setManualW] = useState(5)
  const [manualD, setManualD] = useState(5)
  const [manualConn, setManualConn] = useState<RoomConnector>('door_wood')

  const room = useRoomStore((s) => s.room)
  const [customW, setCustomW] = useState(room.width)
  const [customD, setCustomD] = useState(room.depth)

  useEffect(() => {
    setVisibleLimit(48)
  }, [category, styleFilter, searchQuery])

  useEffect(() => {
    setCustomW(room.width)
    setCustomD(room.depth)
  }, [room.width, room.depth])
  const items = useRoomStore((s) => s.items)
  const placingCatalogId = useRoomStore((s) => s.placingCatalogId)
  const buildTool = useRoomStore((s) => s.buildTool)
  const roomDrawConnector = useRoomStore((s) => s.roomDrawConnector)
  const selectedOpeningType = useRoomStore((s) => s.selectedOpeningType)
  const paintFloorColor = useRoomStore((s) => s.paintFloorColor)
  const paintFloorPattern = useRoomStore((s) => s.paintFloorPattern)

  const startPlacing = useRoomStore((s) => s.startPlacing)
  const cancelPlacing = useRoomStore((s) => s.cancelPlacing)
  const setBuildTool = useRoomStore((s) => s.setBuildTool)
  const setRoomDrawConnector = useRoomStore((s) => s.setRoomDrawConnector)
  const setSelectedOpeningType = useRoomStore((s) => s.setSelectedOpeningType)
  const setPaintBrush = useRoomStore((s) => s.setPaintBrush)
  const addManualRoom = useRoomStore((s) => s.addManualRoom)
  const mergeAllRooms = useRoomStore((s) => s.mergeAllRooms)
  const updateRoomConfig = useRoomStore((s) => s.updateRoomConfig)
  const resizeRoom = useRoomStore((s) => s.resizeRoom)
  const loadSnapshot = useRoomStore((s) => s.loadSnapshot)
  const clearItems = useRoomStore((s) => s.clearItems)

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed top-20 left-4 z-20 flex items-center gap-2 rounded-2xl border border-stone-200/80 bg-white/85 px-3.5 py-2.5 text-xs font-bold text-stone-800 shadow-sm backdrop-blur-md transition hover:bg-white"
      >
        <PanelLeftOpen className="h-4 w-4 text-amber-700" />
        Katalog ({CATALOG_ITEMS.length})
      </button>
    )
  }

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('tr-TR')
  const filteredItems = CATALOG_ITEMS.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category
    const matchesStyle = styleFilter === 'all' || item.style === styleFilter
    const matchesSearch =
      normalizedQuery.length === 0 ||
      item.name.toLocaleLowerCase('tr-TR').includes(normalizedQuery) ||
      item.styleLabel.toLocaleLowerCase('tr-TR').includes(normalizedQuery)
    return matchesCategory && matchesStyle && matchesSearch
  })
  const visibleItems = filteredItems.slice(0, visibleLimit)

  const toggleTool = (tool: Exclude<BuildTool, null>) => {
    setBuildTool(buildTool === tool ? null : tool)
  }

  const hasInteriorWalls = (room.interiorWalls?.length ?? 0) > 0

  return (
    <aside className="fixed top-20 bottom-14 left-4 z-20 flex w-80 flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white/88 shadow-sm backdrop-blur-md">
      {/* Üst 3 Sekme ve Kapat */}
      <div className="flex items-center justify-between gap-1.5 border-b border-stone-200/70 p-2">
        <div className="flex flex-1 rounded-xl bg-stone-100/90 p-0.5">
          <button
            type="button"
            onClick={() => setTab('furniture')}
            className={`flex flex-1 items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition ${
              tab === 'furniture'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Armchair className="h-3.5 w-3.5" />
            Mobilyalar
          </button>
          <button
            type="button"
            onClick={() => setTab('build')}
            className={`flex flex-1 items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition ${
              tab === 'build'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Hammer className="h-3.5 w-3.5" />
            Yapı
          </button>
          <button
            type="button"
            onClick={() => setTab('style')}
            className={`flex flex-1 items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition ${
              tab === 'style'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Paintbrush className="h-3.5 w-3.5" />
            Stil
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="rounded-xl p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
          title="Kataloğu Gizle"
          aria-label="Kataloğu gizle"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {tab === 'furniture' && (
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Arama Kutusu */}
          <div className="flex items-center gap-2 border-b border-stone-200/60 px-2.5 py-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Mobilya ara..."
                className="w-full rounded-xl border border-stone-200 bg-white/90 py-1.5 pr-7 pl-8 text-xs text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                  aria-label="Aramayı temizle"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <span className="shrink-0 rounded-lg bg-stone-100 px-2 py-1 text-[10px] font-bold text-stone-600 tabular-nums">
              {filteredItems.length} parça
            </span>
          </div>

          {/* Tarz Filtresi */}
          <div className="flex items-center gap-1 overflow-x-auto border-b border-stone-200/60 px-2.5 py-1.5">
            <button
              type="button"
              onClick={() => setStyleFilter('all')}
              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition ${
                styleFilter === 'all'
                  ? 'bg-amber-600 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200/80'
              }`}
            >
              Tüm Tarzlar
            </button>
            {DESIGN_STYLES.map((st) => {
              const active = styleFilter === st.id
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStyleFilter(st.id)}
                  className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                    active
                      ? 'bg-amber-600 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200/80'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full border border-black/15"
                    style={{ backgroundColor: st.swatch }}
                  />
                  {st.label}
                </button>
              )
            })}
          </div>

          {/* Kategori Filtre Hapları */}
          <div className="flex flex-wrap gap-1 border-b border-stone-200/60 px-2.5 py-2">
            {CATALOG_CATEGORIES.map((cat) => {
              const active = category === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    active
                      ? 'bg-stone-800 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200/80'
                  }`}
                >
                  {cat.label}
                </button>
              )
            })}
          </div>

          {/* 2 Sütunlu Mobilya Kartları */}
          <div className="grid flex-1 grid-cols-2 content-start gap-2 overflow-y-auto p-2.5">
            {visibleItems.map((item) => {
              const Icon = CATEGORY_ICONS[item.category]
              const isActive = placingCatalogId === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    isActive ? cancelPlacing() : startPlacing(item.id)
                  }
                  className={`flex flex-col items-start gap-1.5 rounded-xl border p-2 text-left transition ${
                    isActive
                      ? 'border-amber-500 bg-amber-50/90 ring-2 ring-amber-400/30'
                      : 'border-stone-200/80 bg-white/80 hover:border-stone-300 hover:bg-white'
                  }`}
                >
                  <div className="relative w-full">
                    <CatalogThumbnail
                      item={item}
                      fallbackIcon={<Icon className="h-6 w-6 text-stone-400" />}
                    />
                    <span
                      className="absolute top-1.5 left-1.5 h-3 w-3 rounded-full border border-white/80 shadow-xs"
                      style={{ backgroundColor: item.defaultColor }}
                    />
                    <span className="absolute right-1.5 bottom-1.5 rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-semibold text-stone-700 shadow-xs backdrop-blur-xs">
                      {item.styleLabel}
                    </span>
                  </div>
                  <div className="w-full truncate text-xs font-semibold text-stone-800">
                    {item.name}
                  </div>
                  <div className="flex w-full items-center justify-between text-[10px] font-medium text-stone-500">
                    <span>
                      {item.width}×{item.depth}
                    </span>
                    {item.layer === 'wall' && (
                      <span className="rounded bg-stone-100 px-1 py-0.5 text-[9px] text-stone-600">
                        Duvar
                      </span>
                    )}
                    {item.layer === 'rug' && (
                      <span className="rounded bg-stone-100 px-1 py-0.5 text-[9px] text-stone-600">
                        Altlık
                      </span>
                    )}
                    {item.layer === 'ceiling' && (
                      <span className="rounded bg-amber-100/90 px-1 py-0.5 text-[9px] text-amber-800">
                        Tavan
                      </span>
                    )}
                    {item.isLightSource &&
                      item.layer !== 'wall' &&
                      item.layer !== 'ceiling' && (
                        <span className="rounded bg-amber-100/80 px-1 py-0.5 text-[9px] text-amber-800">
                          Işık
                        </span>
                      )}
                  </div>
                </button>
              )
            })}
            {filteredItems.length > visibleLimit && (
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 48)}
                className="col-span-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
              >
                Daha Fazla Göster (+48 · Kalan: {filteredItems.length - visibleLimit})
              </button>
            )}
            {filteredItems.length === 0 && (
              <div className="col-span-2 py-8 text-center text-xs text-stone-500">
                Aramanıza uygun mobilya bulunamadı.
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'build' && (
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-3.5">
          {/* Mimari Araçlar */}
          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold text-stone-700">
              Özel Kat Planı & Bölme
            </h3>

            <button
              type="button"
              onClick={() => toggleTool('room_draw')}
              className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                buildTool === 'room_draw'
                  ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-400/30'
                  : 'border-stone-200 bg-white hover:bg-stone-50'
              }`}
            >
              <PlusSquare className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <div className="text-xs font-semibold text-stone-800">
                  Manuel Oda Çiz (Sürükle)
                </div>
                <div className="text-[10px] text-stone-500">
                  İçeride veya dış kenarda sürükleyerek yeni duvarlı oda çiz
                </div>
              </div>
            </button>

            {buildTool === 'room_draw' && (
              <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-2">
                <div className="mb-1.5 text-[10px] font-bold text-stone-600">
                  Oda Bağlantı Tipi
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'door_wood', label: 'Ahşap Kapı' },
                      { id: 'archway', label: 'Kemer' },
                      { id: 'open', label: 'Açık' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRoomDrawConnector(opt.id)}
                      className={`rounded-lg px-2 py-1.5 text-[10px] font-semibold transition ${
                        roomDrawConnector === opt.id
                          ? 'bg-stone-800 text-white'
                          : 'bg-white text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => toggleTool('floor_toggle')}
              className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                buildTool === 'floor_toggle'
                  ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-400/30'
                  : 'border-stone-200 bg-white hover:bg-stone-50'
              }`}
            >
              <Grid2x2Plus className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <div className="text-xs font-semibold text-stone-800">
                  Zemin Ekle / Oy
                </div>
                <div className="text-[10px] text-stone-500">
                  Tıkla veya sürükle: kare ekle ya da oyarak özel kat planı yap
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => toggleTool('wall_toggle')}
              className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                buildTool === 'wall_toggle'
                  ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-400/30'
                  : 'border-stone-200 bg-white hover:bg-stone-50'
              }`}
            >
              <BrickWall className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <div className="text-xs font-semibold text-stone-800">
                  İç Duvar Çiz / Birleştir
                </div>
                <div className="text-[10px] text-stone-500">
                  Tıkla veya sürükle: düz iç duvar çek ya da silip birleştir
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => toggleTool('opening_place')}
              className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                buildTool === 'opening_place'
                  ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-400/30'
                  : 'border-stone-200 bg-white hover:bg-stone-50'
              }`}
            >
              <DoorOpen className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <div className="text-xs font-semibold text-stone-800">
                  Kapı & Pencere Yerleştir
                </div>
                <div className="text-[10px] text-stone-500">
                  Dış veya iç duvarlara kapı, kemerli geçit ya da pencere ekle
                </div>
              </div>
            </button>

            {buildTool === 'opening_place' && (
              <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-2">
                <div className="mb-1.5 text-[10px] font-bold text-stone-600">
                  Açıklık Türü Seç
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {WALL_OPENING_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedOpeningType(opt.id)}
                      className={`rounded-lg px-2 py-1.5 text-left text-[10px] font-semibold transition ${
                        selectedOpeningType === opt.id
                          ? 'bg-stone-800 text-white'
                          : 'bg-white text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setSelectedOpeningType('remove')}
                    className={`col-span-2 flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-semibold transition ${
                      selectedOpeningType === 'remove'
                        ? 'bg-rose-600 text-white'
                        : 'bg-white text-rose-700 hover:bg-rose-50'
                    }`}
                  >
                    <Eraser className="h-3 w-3" />
                    Kapı / Pencere Sil
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => toggleTool('room_paint')}
              className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                buildTool === 'room_paint'
                  ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-400/30'
                  : 'border-stone-200 bg-white hover:bg-stone-50'
              }`}
            >
              <PaintBucket className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <div className="text-xs font-semibold text-stone-800">
                  Oda Zemini Boya
                </div>
                <div className="text-[10px] text-stone-500">
                  Tıklanan kapalı odanın zemin rengini ve desenini değiştir
                </div>
              </div>
            </button>

            {buildTool === 'room_paint' && (
              <div className="flex flex-col gap-2 rounded-xl border border-amber-200/80 bg-amber-50/50 p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-stone-600">
                    Fırça Rengi
                  </span>
                  <input
                    type="color"
                    value={paintFloorColor}
                    onChange={(e) =>
                      setPaintBrush({ floorColor: e.target.value })
                    }
                    className="h-5 w-8 cursor-pointer rounded border border-stone-200 bg-white"
                  />
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {FLOOR_COLOR_PALETTE.map((swatch) => (
                    <button
                      key={swatch.color}
                      type="button"
                      onClick={() => setPaintBrush({ floorColor: swatch.color })}
                      title={swatch.label}
                      className={`h-6 w-6 rounded-full border border-black/10 ${
                        paintFloorColor === swatch.color
                          ? 'ring-2 ring-amber-500 ring-offset-1'
                          : ''
                      }`}
                      style={{ backgroundColor: swatch.color }}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {FLOOR_PATTERN_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaintBrush({ floorPattern: opt.id })}
                      className={`rounded-lg px-2 py-1 text-[10px] font-semibold ${
                        paintFloorPattern === opt.id
                          ? 'bg-stone-800 text-white'
                          : 'bg-white text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Manuel Ölçü ile Oda Ekleme ve Birleştirme */}
          <section className="flex flex-col gap-2 border-t border-stone-200/70 pt-3">
            <h3 className="text-xs font-bold text-stone-700">
              Manuel Ölçü ile Oda Ekle
            </h3>
            <div className="flex flex-col gap-2 rounded-xl border border-stone-200/90 bg-white/80 p-2.5">
              <div className="grid grid-cols-4 gap-1">
                {(
                  [
                    { id: 'east', label: 'Sağa' },
                    { id: 'west', label: 'Sola' },
                    { id: 'south', label: 'Aşağı' },
                    { id: 'north', label: 'Yukarı' },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setManualDir(d.id)}
                    className={`rounded-lg py-1 text-[10px] font-semibold transition ${
                      manualDir === d.id
                        ? 'bg-stone-800 text-white'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200/70'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <label className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-2 py-1 text-[10px] font-semibold text-stone-600">
                  <span>En</span>
                  <input
                    type="number"
                    min={3}
                    max={20}
                    value={manualW}
                    onChange={(e) =>
                      setManualW(
                        Math.max(3, Math.min(20, Number(e.target.value) || 3)),
                      )
                    }
                    className="w-10 text-right font-bold text-stone-800 focus:outline-none"
                  />
                </label>
                <label className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-2 py-1 text-[10px] font-semibold text-stone-600">
                  <span>Boy</span>
                  <input
                    type="number"
                    min={3}
                    max={20}
                    value={manualD}
                    onChange={(e) =>
                      setManualD(
                        Math.max(3, Math.min(20, Number(e.target.value) || 3)),
                      )
                    }
                    className="w-10 text-right font-bold text-stone-800 focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { id: 'door_wood', label: 'Kapı' },
                    { id: 'archway', label: 'Kemer' },
                    { id: 'open', label: 'Açık' },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setManualConn(c.id)}
                    className={`rounded-lg py-1 text-[10px] font-semibold transition ${
                      manualConn === c.id
                        ? 'bg-amber-600 text-white'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200/70'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  addManualRoom({
                    direction: manualDir,
                    width: manualW,
                    depth: manualD,
                    connector: manualConn,
                  })
                }
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-stone-800 px-3 py-2 text-xs font-semibold text-white transition hover:bg-stone-900"
              >
                <PlusSquare className="h-3.5 w-3.5 text-emerald-400" />
                Oda Ekle ({manualW}×{manualD})
              </button>
            </div>

            <button
              type="button"
              onClick={mergeAllRooms}
              disabled={!hasInteriorWalls}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Combine className="h-3.5 w-3.5 text-amber-700" />
              Tüm Odaları Birleştir
            </button>
          </section>
        </div>
      )}

      {tab === 'style' && (
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-3.5">
          {/* Oda Boyutu */}
          <section>
            <h3 className="mb-2 text-xs font-bold text-stone-700">
              Oda / Ev Boyutu (48×48'e kadar)
            </h3>
            <div className="grid grid-cols-2 gap-1.5">
              {ROOM_SIZE_PRESETS.map((size) => {
                const selected =
                  room.width === size.width && room.depth === size.depth
                return (
                  <button
                    key={size.label}
                    type="button"
                    onClick={() => resizeRoom(size.width, size.depth)}
                    className={`rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition ${
                      selected
                        ? 'border-stone-800 bg-stone-800 text-white'
                        : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    {size.label}
                  </button>
                )
              })}
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <input
                type="number"
                min={8}
                max={48}
                value={customW}
                onChange={(e) =>
                  setCustomW(
                    Math.max(8, Math.min(48, Number(e.target.value) || 8)),
                  )
                }
                aria-label="Özel Genişlik"
                className="w-14 rounded-lg border border-stone-200 bg-white px-2 py-1 text-center text-xs font-bold text-stone-800 focus:border-amber-500 focus:outline-none"
              />
              <span className="text-xs font-bold text-stone-400">×</span>
              <input
                type="number"
                min={8}
                max={48}
                value={customD}
                onChange={(e) =>
                  setCustomD(
                    Math.max(8, Math.min(48, Number(e.target.value) || 8)),
                  )
                }
                aria-label="Özel Derinlik"
                className="w-14 rounded-lg border border-stone-200 bg-white px-2 py-1 text-center text-xs font-bold text-stone-800 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => resizeRoom(customW, customD)}
                className="flex-1 rounded-lg bg-stone-800 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-stone-900"
              >
                Uygula
              </button>
            </div>
          </section>

          {/* Duvar Rengi */}
          <section>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-bold text-stone-700">Duvar Rengi</h3>
              <label
                className="flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-stone-600 hover:bg-stone-50"
                title="Özel duvar rengi seç"
              >
                <Palette className="h-3 w-3" />
                Özel
                <input
                  type="color"
                  value={room.wallColor}
                  onChange={(e) =>
                    updateRoomConfig({ wallColor: e.target.value })
                  }
                  className="sr-only"
                />
              </label>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {WALL_COLOR_PALETTE.map((swatch) => {
                const selected = room.wallColor === swatch.color
                return (
                  <button
                    key={swatch.color}
                    type="button"
                    onClick={() =>
                      updateRoomConfig({ wallColor: swatch.color })
                    }
                    title={swatch.label}
                    className={`flex flex-col items-center gap-1 rounded-xl p-1 transition ${
                      selected
                        ? 'bg-stone-100 ring-2 ring-amber-500'
                        : 'hover:bg-stone-50'
                    }`}
                  >
                    <span
                      className="h-6 w-6 rounded-full border border-black/10 shadow-xs"
                      style={{ backgroundColor: swatch.color }}
                    />
                    <span className="w-full truncate text-center text-[9px] font-medium text-stone-600">
                      {swatch.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Zemin Rengi */}
          <section>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-bold text-stone-700">
                Genel Zemin Rengi
              </h3>
              <label
                className="flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-stone-600 hover:bg-stone-50"
                title="Özel zemin rengi seç"
              >
                <Palette className="h-3 w-3" />
                Özel
                <input
                  type="color"
                  value={room.floorColor}
                  onChange={(e) =>
                    updateRoomConfig({ floorColor: e.target.value })
                  }
                  className="sr-only"
                />
              </label>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {FLOOR_COLOR_PALETTE.map((swatch) => {
                const selected = room.floorColor === swatch.color
                return (
                  <button
                    key={swatch.color}
                    type="button"
                    onClick={() =>
                      updateRoomConfig({ floorColor: swatch.color })
                    }
                    title={swatch.label}
                    className={`flex flex-col items-center gap-1 rounded-xl p-1 transition ${
                      selected
                        ? 'bg-stone-100 ring-2 ring-amber-500'
                        : 'hover:bg-stone-50'
                    }`}
                  >
                    <span
                      className="h-6 w-6 rounded-full border border-black/10 shadow-xs"
                      style={{ backgroundColor: swatch.color }}
                    />
                    <span className="w-full truncate text-center text-[9px] font-medium text-stone-600">
                      {swatch.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Zemin Deseni */}
          <section>
            <h3 className="mb-2 text-xs font-bold text-stone-700">
              Genel Zemin Deseni
            </h3>
            <div className="grid grid-cols-2 gap-1.5">
              {FLOOR_PATTERN_OPTIONS.map((opt) => {
                const selected = room.floorPattern === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateRoomConfig({ floorPattern: opt.id })}
                    className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? 'border-stone-800 bg-stone-800 text-white'
                        : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </section>

          {/* Hazır Oda Şablonları */}
          <section>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-stone-700">
              <Wand2 className="h-3.5 w-3.5 text-amber-700" />
              Hazır Oda Şablonları
            </h3>
            <div className="flex flex-col gap-1.5">
              {ROOM_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => loadSnapshot(instantiatePreset(preset))}
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-left transition hover:border-amber-400 hover:bg-amber-50/40"
                >
                  <div className="text-xs font-semibold text-stone-800">
                    {preset.name}
                  </div>
                  <div className="text-[10px] text-stone-500">
                    {preset.description}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Odayı Temizle */}
          {items.length > 0 && (
            <div className="border-t border-stone-200/70 pt-3">
              <button
                type="button"
                onClick={clearItems}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Odayı Temizle ({items.length})
              </button>
            </div>
          )}
        </div>
      )}
    </aside>
  )
}
