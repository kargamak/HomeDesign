import { Copy, Lock, Move, Palette, RotateCw, Trash2, X } from 'lucide-react'
import { DESIGN_STYLES, getCatalogItem } from '../data/catalog'
import { useCoopStore } from '../store/useCoopStore'
import { useRoomStore } from '../store/useRoomStore'

export function InspectorPanel() {
  const items = useRoomStore((s) => s.items)
  const selectedItemId = useRoomStore((s) => s.selectedItemId)
  const movingItemId = useRoomStore((s) => s.movingItemId)
  const remotePlayers = useCoopStore((s) => s.remotePlayers)

  const selectItem = useRoomStore((s) => s.selectItem)
  const rotateSelectedItem = useRoomStore((s) => s.rotateSelectedItem)
  const startMoving = useRoomStore((s) => s.startMoving)
  const startPlacing = useRoomStore((s) => s.startPlacing)
  const updateItemColor = useRoomStore((s) => s.updateItemColor)
  const updateItemStyle = useRoomStore((s) => s.updateItemStyle)
  const updateItemNote = useRoomStore((s) => s.updateItemNote)
  const deleteItem = useRoomStore((s) => s.deleteItem)

  const item = selectedItemId
    ? items.find((entry) => entry.id === selectedItemId)
    : undefined
  const catalogItem = item ? getCatalogItem(item.catalogId) : undefined

  if (!item || !catalogItem) return null

  const isMoving = movingItemId === item.id
  const lockOwner =
    remotePlayers.find((player) => player.selectedItemId === item.id) ?? null
  const isLocked = Boolean(lockOwner)

  return (
    <aside className="fixed top-20 right-4 z-20 flex w-64 flex-col gap-3.5 rounded-2xl border border-stone-200/80 bg-white/88 p-3.5 shadow-sm backdrop-blur-md">
      {/* Başlık */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-stone-800">
            {catalogItem.name}
          </h2>
          <p className="text-[11px] font-medium text-stone-500">
            {catalogItem.width}×{catalogItem.depth} kare · {item.rotation}°
          </p>
        </div>
        <button
          type="button"
          onClick={() => selectItem(null)}
          className="rounded-lg p-1 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
          aria-label="Seçimi kapat"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {lockOwner && (
        <div
          className="flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-semibold"
          style={{
            borderColor: `${lockOwner.color}55`,
            backgroundColor: `${lockOwner.color}16`,
            color: lockOwner.color,
          }}
        >
          <Lock className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{lockOwner.name} bu eşyayı düzenliyor</span>
        </div>
      )}

      {/* Hızlı İşlemler */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={rotateSelectedItem}
          disabled={isMoving || isLocked}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
          title="90° Döndür (R)"
        >
          <RotateCw className="h-3.5 w-3.5" />
          Döndür (R)
        </button>

        <button
          type="button"
          onClick={() => startMoving(item.id)}
          disabled={isLocked}
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
            isMoving
              ? 'border-amber-500 bg-amber-50 text-amber-900'
              : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
          }`}
          title="Taşı (M)"
        >
          <Move className="h-3.5 w-3.5" />
          Taşı (M)
        </button>

        <button
          type="button"
          onClick={() =>
            startPlacing(item.catalogId, item.rotation, item.color)
          }
          className="flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
          title="Aynı özelliklerle kopyala"
        >
          <Copy className="h-3.5 w-3.5" />
          Kopyala
        </button>

        <button
          type="button"
          onClick={() => deleteItem(item.id)}
          disabled={isLocked}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40"
          title="Sil (Del)"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Sil
        </button>
      </div>

      {/* Tasarım Tarzı */}
      <div>
        <div className="mb-1.5 text-xs font-bold text-stone-700">
          Tasarım Tarzı
        </div>
        <div className="flex flex-wrap gap-1">
          {DESIGN_STYLES.map((st) => {
            const active = catalogItem.style === st.id
            return (
              <button
                key={st.id}
                type="button"
                disabled={isLocked}
                onClick={() => updateItemStyle(item.id, st.id)}
                className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                  active
                    ? 'bg-amber-600 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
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
      </div>

      {/* Renk / Kumaş Paleti */}
      <div>
        <div className="mb-2 text-xs font-bold text-stone-700">
          Renk / Kumaş
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {catalogItem.palette.map((swatch) => {
            const active = item.color === swatch
            return (
              <button
                key={swatch}
                type="button"
                disabled={isLocked}
                onClick={() => updateItemColor(item.id, swatch)}
                className={`h-7 w-7 rounded-full border border-black/10 transition disabled:cursor-not-allowed disabled:opacity-45 ${
                  active
                    ? 'scale-110 ring-2 ring-amber-500 ring-offset-2'
                    : 'hover:scale-105'
                }`}
                style={{ backgroundColor: swatch }}
                aria-label={`Renk ${swatch}`}
              />
            )
          })}
          <label
            className={`flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-stone-300 bg-stone-50 text-stone-600 transition ${
              isLocked
                ? 'cursor-not-allowed opacity-45'
                : 'cursor-pointer hover:border-amber-500 hover:text-amber-700'
            }`}
            title="Özel renk seç"
          >
            <Palette className="h-3.5 w-3.5" />
            <input
              type="color"
              disabled={isLocked}
              value={item.color}
              onChange={(e) => updateItemColor(item.id, e.target.value)}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {/* Not */}
      <div>
        <label
          htmlFor="item-note"
          className="mb-1.5 block text-xs font-bold text-stone-700"
        >
          Not
        </label>
        <textarea
          id="item-note"
          rows={2}
          disabled={isLocked}
          value={item.note ?? ''}
          onChange={(e) => updateItemNote(item.id, e.target.value)}
          placeholder="Örn. Buraya kahve köşesi..."
          className="w-full resize-none rounded-xl border border-stone-200 bg-white/90 px-2.5 py-2 text-xs text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-500"
        />
      </div>
    </aside>
  )
}
