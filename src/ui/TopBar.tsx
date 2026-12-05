import { useEffect, useRef, useState } from 'react'
import {
  Box,
  Camera,
  Check,
  Download,
  Eye,
  Grid3x3,
  Home,
  Link2,
  LogOut,
  Moon,
  Orbit,
  Redo2,
  RotateCcw,
  RotateCw,
  Sun,
  Sunset,
  Undo2,
  Upload,
  Users,
  X,
} from 'lucide-react'
import { TILE_METERS, type TimeOfDay, type WallVisibilityMode } from '../../shared/types'
import { getCatalogItem } from '../data/catalog'
import { downloadRoomJson, parseRoomJsonFile } from '../data/persistence'
import {
  COOP_PLAYER_COLORS,
  type CoopConnectionStatus,
  useCoopStore,
} from '../store/useCoopStore'
import { type BuildTool, useRoomStore } from '../store/useRoomStore'

const TIME_OPTIONS: {
  id: TimeOfDay
  label: string
  icon: typeof Sun
}[] = [
  { id: 'day', label: 'Gündüz', icon: Sun },
  { id: 'sunset', label: 'Gün Batımı', icon: Sunset },
  { id: 'night', label: 'Gece', icon: Moon },
]

const WALL_MODE_LABELS: Record<WallVisibilityMode, string> = {
  auto: 'Otomatik',
  half: 'Yarım',
  full: 'Tam',
}

const COOP_STATUS_STYLES: Record<
  CoopConnectionStatus,
  { label: string; dot: string; pill: string }
> = {
  offline: {
    label: 'Çevrimdışı',
    dot: 'bg-stone-400',
    pill: 'bg-stone-100 text-stone-700',
  },
  connecting: {
    label: 'Bağlanıyor...',
    dot: 'bg-amber-400 animate-pulse',
    pill: 'bg-amber-100 text-amber-900',
  },
  connected: {
    label: 'Bağlandı',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-100 text-emerald-900',
  },
  reconnecting: {
    label: 'Yeniden bağlanıyor...',
    dot: 'bg-amber-500 animate-pulse',
    pill: 'bg-amber-100 text-amber-900',
  },
}

const BUILD_TOOL_HINTS: Record<Exclude<BuildTool, null>, string> = {
  room_draw: 'Manuel Oda Çiz · Sol tık sürükle: Çiz · Sağ tık sürükle: Kamera · Esc: Çık',
  floor_toggle: 'Zemin Ekle / Oy · Sol tık sürükle: Uygula · Sağ tık sürükle: Kamera · Esc: Çık',
  wall_toggle: 'İç Duvar Çiz / Birleştir · Sol tık sürükle · Sağ tık sürükle: Kamera · Esc: Çık',
  opening_place: 'Kapı & Pencere · Duvara tıkla · Sağ tık sürükle: Kamera · Esc: Çık',
  room_paint: 'Oda Zemini Boya · Odaya tıkla · Sağ tık sürükle: Kamera · Esc: Çık',
}

export function TopBar() {
  const room = useRoomStore((s) => s.room)
  const items = useRoomStore((s) => s.items)
  const viewMode = useRoomStore((s) => s.viewMode)
  const isoQuarter = useRoomStore((s) => s.isoQuarter)
  const showGrid = useRoomStore((s) => s.showGrid)
  const wallVisibilityMode = useRoomStore((s) => s.wallVisibilityMode)
  const photoMode = useRoomStore((s) => s.photoMode)
  const timeOfDay = useRoomStore((s) => s.timeOfDay)
  const pastCount = useRoomStore((s) => s.past.length)
  const futureCount = useRoomStore((s) => s.future.length)
  const placingCatalogId = useRoomStore((s) => s.placingCatalogId)
  const movingItemId = useRoomStore((s) => s.movingItemId)
  const buildTool = useRoomStore((s) => s.buildTool)
  const buildDragHint = useRoomStore((s) => s.buildDragHint)

  const setViewMode = useRoomStore((s) => s.setViewMode)
  const rotateIsoLeft = useRoomStore((s) => s.rotateIsoLeft)
  const rotateIsoRight = useRoomStore((s) => s.rotateIsoRight)
  const toggleGrid = useRoomStore((s) => s.toggleGrid)
  const cycleWallVisibilityMode = useRoomStore((s) => s.cycleWallVisibilityMode)
  const setTimeOfDay = useRoomStore((s) => s.setTimeOfDay)
  const setPhotoMode = useRoomStore((s) => s.setPhotoMode)
  const loadSnapshot = useRoomStore((s) => s.loadSnapshot)
  const undo = useRoomStore((s) => s.undo)
  const redo = useRoomStore((s) => s.redo)
  const cancelPlacing = useRoomStore((s) => s.cancelPlacing)
  const cancelMoving = useRoomStore((s) => s.cancelMoving)
  const setBuildTool = useRoomStore((s) => s.setBuildTool)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const coopContainerRef = useRef<HTMLDivElement>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [coopOpen, setCoopOpen] = useState(false)
  const [joinCodeInput, setJoinCodeInput] = useState('')
  const [copiedLink, setCopiedLink] = useState(false)

  const roomCode = useCoopStore((s) => s.roomCode)
  const coopStatus = useCoopStore((s) => s.status)
  const missingHost = useCoopStore((s) => s.missingHost)
  const selfName = useCoopStore((s) => s.selfName)
  const selfColor = useCoopStore((s) => s.selfColor)
  const remotePlayers = useCoopStore((s) => s.remotePlayers)
  const createRoom = useCoopStore((s) => s.createRoom)
  const joinRoom = useCoopStore((s) => s.joinRoom)
  const leaveRoom = useCoopStore((s) => s.leaveRoom)
  const setSelfName = useCoopStore((s) => s.setSelfName)
  const setSelfColor = useCoopStore((s) => s.setSelfColor)

  useEffect(() => {
    if (!coopOpen) return
    const handlePointerDown = (event: PointerEvent) => {
      if (!coopContainerRef.current?.contains(event.target as Node)) {
        setCoopOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCoopOpen(false)
      }
    }
    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [coopOpen])

  const showNotice = (message: string) => {
    setToast(message)
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current))
    }, 2400)
  }

  const copyInviteLink = async (notice: string) => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopiedLink(true)
      window.setTimeout(() => setCopiedLink(false), 1800)
      showNotice(notice)
    } catch {
      showNotice('Link adres çubuğunda hazır!')
    }
  }

  const handleCreateCoopRoom = () => {
    createRoom()
    void copyInviteLink('Co-op oda linki kopyalandı!')
  }

  const handleJoinCoopRoom = (event: React.FormEvent) => {
    event.preventDefault()
    if (!joinRoom(joinCodeInput)) {
      showNotice('Geçerli bir oda kodu gir (en az 4 harf/rakam).')
      return
    }
    setJoinCodeInput('')
    showNotice('Odaya katılınıyor...')
  }

  const handleDownloadPng = () => {
    const canvas = document.querySelector<HTMLCanvasElement>(
      '[data-room-canvas="true"] canvas',
    )
    if (!canvas) return
    const url = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    link.href = url
    link.download = 'ev-tasarim.png'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    showNotice('PNG indirildi!')
  }

  const handleImportJson = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const text = await file.text()
    const parsed = parseRoomJsonFile(text)
    if (!parsed) {
      showNotice('Geçersiz JSON oda dosyası.')
      return
    }
    loadSnapshot(parsed.snapshot, parsed.timeOfDay)
    showNotice('Oda tasarımı yüklendi.')
  }

  if (photoMode) {
    return (
      <div className="fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-stone-200/80 bg-white/90 p-2 shadow-lg backdrop-blur-md">
        <div className="flex items-center rounded-xl bg-stone-100 p-0.5">
          {TIME_OPTIONS.map(({ id, label, icon: Icon }) => {
            const active = timeOfDay === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTimeOfDay(id)}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-stone-800 text-white'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={handleDownloadPng}
          className="flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-amber-700"
        >
          <Camera className="h-3.5 w-3.5" />
          PNG İndir
        </button>

        <button
          type="button"
          onClick={() => setPhotoMode(false)}
          className="flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
        >
          <X className="h-3.5 w-3.5" />
          Çık (Esc)
        </button>

        {toast && (
          <span className="rounded-xl bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white">
            {toast}
          </span>
        )}
      </div>
    )
  }

  const widthMeters = room.width * TILE_METERS
  const depthMeters = room.depth * TILE_METERS
  const isIso = viewMode === 'iso'
  const isoAngle = isoQuarter * 90

  const placingItem = placingCatalogId
    ? getCatalogItem(placingCatalogId)
    : undefined
  const movingItem = movingItemId
    ? items.find((item) => item.id === movingItemId)
    : undefined
  const movingCatalog = movingItem
    ? getCatalogItem(movingItem.catalogId)
    : undefined

  const activeBannerText = buildDragHint
    ? buildDragHint
    : placingItem
      ? `Yerleştirme modu: ${placingItem.name} · R: Döndür · Esc / Sağ tık: Çık`
      : movingCatalog
        ? `Taşıma modu: ${movingCatalog.name} · R: Döndür · Esc / Sağ tık: İptal`
        : buildTool
          ? BUILD_TOOL_HINTS[buildTool]
          : null

  return (
    <>
      <header className="pointer-events-none fixed top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2">
        {/* Sol: Logo & Oda Ölçüsü */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-stone-200/80 bg-white/85 px-3.5 py-2 shadow-sm backdrop-blur-md">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <Home className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold text-stone-800">Ev Tasarım</div>
            <div className="text-[11px] font-medium text-stone-500">
              {room.width}×{room.depth} kare · {widthMeters}m×{depthMeters}m
            </div>
          </div>
        </div>

        {/* Orta: Kamera, Duvarlar, Izgara, Geri/İleri Al */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-2xl border border-stone-200/80 bg-white/85 p-1.5 shadow-sm backdrop-blur-md">
          <div className="flex items-center rounded-xl bg-stone-100/90 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('iso')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                isIso
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
              title="2.5D İzometrik Görünüm (V)"
            >
              <Box className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">2.5D</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                !isIso
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
              title="3D Serbest Kamera (V)"
            >
              <Orbit className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">3D</span>
            </button>
          </div>

          <div className="h-5 w-px bg-stone-200" />

          <div
            className="flex items-center gap-0.5"
            title={
              isIso
                ? 'İzometrik kamerayı 90° döndür (Q / E)'
                : '90° döndürme yalnızca 2.5D İzometrik modda aktiftir'
            }
          >
            <button
              type="button"
              onClick={rotateIsoLeft}
              disabled={!isIso}
              className="flex items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Sola 90° döndür"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Q</span>
            </button>

            <span className="min-w-[34px] text-center text-xs font-semibold text-stone-500 tabular-nums">
              {isIso ? `${isoAngle}°` : '3D'}
            </span>

            <button
              type="button"
              onClick={rotateIsoRight}
              disabled={!isIso}
              className="flex items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Sağa 90° döndür"
            >
              <span className="hidden md:inline">E</span>
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="h-5 w-px bg-stone-200" />

          <button
            type="button"
            onClick={cycleWallVisibilityMode}
            className="flex items-center gap-1.5 rounded-xl bg-stone-100/90 px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-200/80"
            title="Duvar Görünümü: Otomatik / Yarım / Tam"
          >
            <Eye className="h-3.5 w-3.5 text-amber-700" />
            <span>Duvar: {WALL_MODE_LABELS[wallVisibilityMode]}</span>
          </button>

          <button
            type="button"
            onClick={toggleGrid}
            className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
              showGrid
                ? 'bg-amber-100/90 text-amber-900'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
            title="Izgarayı Göster / Gizle (G)"
          >
            <Grid3x3 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Izgara</span>
          </button>

          <div className="h-5 w-px bg-stone-200" />

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={undo}
              disabled={pastCount === 0}
              className="rounded-xl p-1.5 text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-35"
              title="Geri Al (Ctrl+Z)"
              aria-label="Geri Al"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={futureCount === 0}
              className="rounded-xl p-1.5 text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-35"
              title="İleri Al (Ctrl+Y)"
              aria-label="İleri Al"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Sağ: Işıklandırma, Kayıt/Yükleme & Fotoğraf Modu */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="flex items-center rounded-2xl border border-stone-200/80 bg-white/85 p-1.5 shadow-sm backdrop-blur-md">
            {TIME_OPTIONS.map(({ id, label, icon: Icon }) => {
              const active = timeOfDay === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTimeOfDay(id)}
                  className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-stone-800 text-white shadow-xs'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">{label}</span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-1 rounded-2xl border border-stone-200/80 bg-white/85 p-1.5 shadow-sm backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                downloadRoomJson(room, items, timeOfDay)
                showNotice('JSON indirildi.')
              }}
              className="rounded-xl p-1.5 text-stone-700 transition hover:bg-stone-100"
              title="Tasarımı JSON olarak indir"
              aria-label="JSON Dışa Aktar"
            >
              <Download className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl p-1.5 text-stone-700 transition hover:bg-stone-100"
              title="JSON dosyasından oda yükle"
              aria-label="JSON İçe Aktar"
            >
              <Upload className="h-4 w-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            <div className="h-5 w-px bg-stone-200" />
            <button
              type="button"
              onClick={() => setPhotoMode(true)}
              className="flex items-center gap-1.5 rounded-xl bg-amber-100/90 px-2.5 py-1.5 text-xs font-semibold text-amber-950 transition hover:bg-amber-200/90"
              title="Fotoğraf Modu (P)"
            >
              <Camera className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Fotoğraf</span>
            </button>

            <div className="h-5 w-px bg-stone-200" />

            <div ref={coopContainerRef} className="relative">
              <button
                type="button"
                onClick={() => setCoopOpen((open) => !open)}
                className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                  roomCode
                    ? 'bg-emerald-100/95 text-emerald-950 hover:bg-emerald-200/90'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200/80'
                }`}
                title="Gerçek Zamanlı Ortak Tasarım (Co-op)"
              >
                {roomCode ? (
                  <>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        missingHost
                          ? 'bg-amber-500'
                          : COOP_STATUS_STYLES[coopStatus].dot
                      }`}
                    />
                    <span className="font-bold tracking-wide">{roomCode}</span>
                    <span className="text-[11px] font-medium opacity-80">
                      · {1 + remotePlayers.length} kişi
                    </span>
                  </>
                ) : (
                  <>
                    <Users className="h-3.5 w-3.5" />
                    <span>Co-op</span>
                  </>
                )}
              </button>

              {coopOpen && (
                <div className="absolute top-full right-0 z-30 mt-2 w-80 rounded-2xl border border-stone-200/90 bg-white/95 p-3.5 shadow-xl backdrop-blur-md">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800">
                      <Users className="h-4 w-4 text-amber-700" />
                      <span>Co-op Ortak Tasarım</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          missingHost
                            ? 'bg-amber-100 text-amber-900'
                            : COOP_STATUS_STYLES[coopStatus].pill
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            missingHost
                              ? 'bg-amber-500'
                              : COOP_STATUS_STYLES[coopStatus].dot
                          }`}
                        />
                        {missingHost
                          ? 'Sunucu gerekli'
                          : COOP_STATUS_STYLES[coopStatus].label}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCoopOpen(false)}
                        className="rounded-lg p-1 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
                        aria-label="Co-op panelini kapat"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Profil: Ad & İmleç Rengi */}
                  <div className="mb-3 rounded-xl border border-stone-200/80 bg-stone-50/70 p-2.5">
                    <label
                      htmlFor="coop-player-name"
                      className="mb-1 block text-[11px] font-bold text-stone-600"
                    >
                      Görünür Adın & Rengin
                    </label>
                    <input
                      id="coop-player-name"
                      type="text"
                      maxLength={24}
                      value={selfName}
                      onChange={(e) => setSelfName(e.target.value)}
                      placeholder="Adını yaz..."
                      className="mb-2 w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      {COOP_PLAYER_COLORS.map((color) => {
                        const active = selfColor === color
                        return (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setSelfColor(color)}
                            className={`h-5 w-5 rounded-full border border-black/10 transition ${
                              active
                                ? 'scale-110 ring-2 ring-stone-800 ring-offset-1'
                                : 'hover:scale-105'
                            }`}
                            style={{ backgroundColor: color }}
                            aria-label={`İmleç rengi ${color}`}
                          />
                        )
                      })}
                    </div>
                  </div>

                  {!roomCode ? (
                    <div className="flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={handleCreateCoopRoom}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-amber-700"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        Oda Oluştur & Linki Kopyala
                      </button>

                      <div className="flex items-center gap-2 text-[10px] font-semibold text-stone-400">
                        <span className="h-px flex-1 bg-stone-200" />
                        <span>veya kod ile katıl</span>
                        <span className="h-px flex-1 bg-stone-200" />
                      </div>

                      <form onSubmit={handleJoinCoopRoom} className="flex gap-1.5">
                        <input
                          type="text"
                          value={joinCodeInput}
                          onChange={(e) =>
                            setJoinCodeInput(e.target.value.toUpperCase())
                          }
                          placeholder="ABCD12"
                          maxLength={12}
                          className="min-w-0 flex-1 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold tracking-wider text-stone-800 uppercase placeholder:font-normal placeholder:tracking-normal placeholder:text-stone-400 focus:border-amber-500 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-stone-900"
                        >
                          Katıl
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2">
                        <div>
                          <div className="text-[10px] font-semibold text-stone-500">
                            Oda Kodu
                          </div>
                          <div className="text-sm font-extrabold tracking-widest text-stone-800">
                            {roomCode}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void copyInviteLink('Davet linki kopyalandı!')
                          }
                          className="flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 shadow-2xs ring-1 ring-stone-200 transition hover:bg-stone-100"
                        >
                          {copiedLink ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Link2 className="h-3.5 w-3.5" />
                          )}
                          {copiedLink ? 'Kopyalandı' : 'Linki Kopyala'}
                        </button>
                      </div>

                      {missingHost && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] leading-relaxed text-amber-950">
                          Canlı co-op için{' '}
                          <code className="font-mono font-semibold">
                            npx wrangler deploy
                          </code>{' '}
                          ile Cloudflare Worker'ı yayına alıp Vercel ayarlarına{' '}
                          <code className="font-mono font-semibold">
                            VITE_PARTYKIT_HOST
                          </code>{' '}
                          eklemelisin.
                        </div>
                      )}

                      <div>
                        <div className="mb-1.5 text-[11px] font-bold text-stone-600">
                          Katılımcılar ({1 + remotePlayers.length})
                        </div>
                        <div className="flex max-h-32 flex-col gap-1 overflow-y-auto">
                          <div className="flex items-center justify-between rounded-lg bg-stone-100/80 px-2 py-1.5 text-xs font-semibold text-stone-800">
                            <span className="flex items-center gap-1.5 truncate">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{ backgroundColor: selfColor }}
                              />
                              <span className="truncate">
                                {selfName.trim() || 'Misafir'} (Sen)
                              </span>
                            </span>
                            <span className="text-[10px] font-medium text-emerald-700">
                              Aktif
                            </span>
                          </div>
                          {remotePlayers.map((player) => (
                            <div
                              key={player.id}
                              className="flex items-center justify-between rounded-lg border border-stone-200/70 bg-white px-2 py-1.5 text-xs font-semibold text-stone-800"
                            >
                              <span className="flex items-center gap-1.5 truncate">
                                <span
                                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                                  style={{ backgroundColor: player.color }}
                                />
                                <span className="truncate">{player.name}</span>
                              </span>
                              <span
                                className={`text-[10px] font-medium ${
                                  player.selectedItemId
                                    ? 'text-amber-700'
                                    : 'text-stone-500'
                                }`}
                              >
                                {player.selectedItemId ? 'Düzenliyor' : 'Aktif'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          leaveRoom()
                          setCoopOpen(false)
                        }}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Odadan Ayrıl
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Aktif Yerleştirme / Taşıma / Yapı Modu Bandı */}
      {activeBannerText && (
        <div className="pointer-events-none fixed top-18 left-1/2 z-20 -translate-x-1/2">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-amber-300/80 bg-amber-50/95 px-4 py-1.5 text-xs font-semibold text-amber-950 shadow-sm backdrop-blur-md">
            <span>{activeBannerText}</span>
            <button
              type="button"
              onClick={() => {
                if (placingItem) cancelPlacing()
                else if (movingCatalog) cancelMoving()
                else setBuildTool(null)
              }}
              className="flex items-center gap-1 rounded-full bg-amber-200/80 px-2 py-0.5 text-[11px] font-bold text-amber-950 transition hover:bg-amber-300/80"
            >
              <X className="h-3 w-3" />
              İptal
            </button>
          </div>
        </div>
      )}

      {/* Bildirim Toast */}
      {toast && (
        <div className="pointer-events-none fixed bottom-16 left-1/2 z-30 -translate-x-1/2 rounded-full bg-stone-800/90 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md backdrop-blur-md">
          {toast}
        </div>
      )}

      {/* Sol Alt Kısayol İpucu Şeridi */}
      <div className="pointer-events-none fixed bottom-4 left-4 z-20 rounded-xl border border-stone-200/70 bg-white/75 px-3 py-1.5 text-[11px] font-medium text-stone-600 shadow-xs backdrop-blur-md">
        <span className="font-semibold text-stone-800">Q/E:</span> Kamera ·{' '}
        <span className="font-semibold text-stone-800">V:</span> 2.5D/3D ·{' '}
        <span className="font-semibold text-stone-800">R:</span> Döndür ·{' '}
        <span className="font-semibold text-stone-800">M:</span> Taşı ·{' '}
        <span className="font-semibold text-stone-800">P:</span> Fotoğraf ·{' '}
        <span className="font-semibold text-stone-800">Ctrl+Z:</span> Geri Al
      </div>
    </>
  )
}
