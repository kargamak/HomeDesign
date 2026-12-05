# AGENTS.md — Ev Tasarım Oyunu (2.5D İzometrik + 3D + Co-op)

Bu dosya projede çalışan geliştiriciler ve yapay zeka ajanları için mimari kuralları, koordinat sistemini ve doğrulama komutlarını tanımlar.

## Teknoloji Yığını
- **Frontend:** React + Vite + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`)
- **3D / 2.5D Sahne:** `three`, `@react-three/fiber`, `@react-three/drei`
- **State & Undo/Redo:** `zustand`
- **Çok Oyunculu (Faz 4):** `partyserver` + Cloudflare Workers (`wrangler`)

## Grid & Koordinat Kuralları
- **Birim Ölçüsü:** `1 birim = 0.5 metre` (`TILE_METERS = 0.5`).
- **Varsayılan Oda Boyutu:** `12 x 12` kare (`6m x 6m`), `WALL_HEIGHT = 5` (`2.5m`), `WALL_THICKNESS = 0.35`, `FLOOR_THICKNESS = 0.3`, `BASEBOARD_HEIGHT = 0.22`.
- **Dünya Orijini:** `(0, 0, 0)` oda zemininin tam merkezinin **üst yüzeyidir** (`y = 0`).
- **Oynanabilir İç Alan:** `x ∈ [-width / 2, +width / 2]`, `z ∈ [-depth / 2, +depth / 2]`.
- **Duvar Yerleşimi:** Duvarlar iç alanın hemen **dışına** yerleştirilir, böylece `12 x 12` karenin tamamı mobilya yerleştirme için kullanılabilir.
- **Grid Dönüşümü (`shared/types.ts`):**
  - `gridToWorld(gx, gz, width, depth)` → `(gx - width / 2 + 0.5, 0, gz - depth / 2 + 0.5)`
  - `worldToGrid(wx, wz, width, depth)` → `(Math.floor(wx + width / 2), Math.floor(wz + depth / 2))`

## Kamera & Cutaway Sistemi
- **2.5D İzometrik Mod (`viewMode === 'iso'`):** `OrthographicCamera` (`near={-100}`), `Q / E` ile 90° dönüş (`isoQuarter: 0 | 1 | 2 | 3`), serbest dönme kapalı, pan ve zoom açık.
- **3D Serbest Mod (`viewMode === '3d'`):** `PerspectiveCamera` + `OrbitControls` ile tam orbit, pan ve yakın inceleme (`V` ile geçiş).
- **Cutaway Mantığı (`src/scene/RoomShell.tsx`):** Kameranın konumuna göre kameraya bakan ön iki duvarın üst gövdesi akıcı şekilde gizlenir; alçak süpürgelik (`BASEBOARD_HEIGHT`) sınır referansı olarak görünür kalır. Cutaway animasyonu `useFrame` içinde ref üzerinden yapılır (frame başı `setState` yasaktır).

## Klasör Yapısı
- `shared/types.ts`: Client ve PartyKit sunucusunun paylaşacağı ortak tipler, co-op WebSocket protokolü, çok odalı kat planı yardımcıları (`computeWallSegments`, `getFloodFilledRoomCells`) ve grid yardımcıları.
- `party/room.ts` & `wrangler.jsonc`: Çok oyunculu Cloudflare Workers + `partyserver` oda sunucusu (`state_sync`, `presence_update`, SQLite kalıcı oda storage).
- `src/data/`: 990 varyantlı (90 arketip × 11 tarz) mobilya kataloğu (`catalog.ts`), grid/çakışma yerleştirme matematiği (`placement.ts`), çok odalı dahil 4 hazır oda şablonu (`presets.ts`) ve `localStorage`/JSON kalıcılığı (`persistence.ts`).
- `src/store/`: Oda durumu (`useRoomStore.ts`) ve Co-op bağlantı/katılımcı/soft-lock durumu (`useCoopStore.ts`).
- `src/multiplayer/usePartySync.ts`: PartySocket WebSocket bağlantısı, anlık oda senkronizasyonu ve imleç throttle yönetimi.
- `src/scene/`: R3F sahne bileşenleri (`SceneCanvas.tsx`, `CameraRig.tsx`, `RoomShell.tsx`, `BuildOverlay.tsx`, `FurnitureMesh.tsx`, `PlacementGhost.tsx`, `PartnerCursor.tsx`, `ThumbnailStudio.tsx`) ve modüler mobilya modelleri (`src/scene/furniture/`).
- `src/ui/`: Yüzen arayüz bileşenleri (`TopBar.tsx`, `CatalogDrawer.tsx`, `CatalogThumbnail.tsx`, `InspectorPanel.tsx`).
- `.agents/skills/`: Tekrarlayan görevler için proje becerileri (`add-furniture`, `verify-game`).

## Geliştirme ve Doğrulama Komutları
- Geliştirme sunucusu: `npm run dev`
- Co-op sunucusu (yerel): `npm run party:dev` (`wrangler dev --port 1999`)
- Tip kontrolü: `npx tsc --noEmit` ve `npx tsc -p tsconfig.party.json --noEmit`
- Üretim derlemesi: `npm run build`
- Cloudflare Workers deploy: `npm run party:deploy` (`wrangler deploy`, ardından Vercel ortamında `VITE_PARTYKIT_HOST` tanımlanır)

## Faz Yol Haritası
- **Faz 1 (Tamamlandı):** İskelet, `AGENTS.md`, oda kabuğu, cutaway duvarlar, 2.5D ↔ 3D çift kamera, gündüz/gün batımı/gece atmosferi.
- **Faz 2 (Tamamlandı):** Low-poly mobilya kataloğu, `FurnitureMesh.tsx`, grid önizleme (`PlacementGhost.tsx`), taşıma/döndürme/boyama/silme/not, undo/redo, duvar/zemin paleti.
- **Faz 3+ (Tamamlandı):** 990 varyantlı katalog (11 tasarım tarzı, 3D önizleme stüdyosu), özel şekilli kat planı (48×48 arsa, zemin ekle/oy, sürükle-bırak oda çizimi), iç duvar çizme & birleştirme, kapı/kemer/pencere, oda bazlı zemin boyama, 4 hazır şablon, fotoğraf modu (PNG), `localStorage` + JSON içe/dışa aktarım.
- **Faz 4 (Tamamlandı):** Cloudflare Workers `partyserver` (`party/room.ts`, `wrangler.jsonc`, `src/multiplayer/usePartySync.ts`), canlı 3D imleçler, soft-lock koruması, yüzen mobilya notları ve oda linki paylaşım arayüzü.
- **Faz 5:** Cloudflare Workers + Vercel canlı deploy.
