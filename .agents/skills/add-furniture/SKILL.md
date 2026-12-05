---
name: add-furniture
description: Ev Tasarım Oyunu kataloğuna yeni bir stilize low-poly mobilya veya dekorasyon parçası eklemek için standart akış.
---

# Mobilya Ekleme Rehberi (Faz 2+ için Hazır Şablon)

1. **Veri Tanımı (`src/data/catalog.ts`):**
   - Her parça için benzersiz `catalogId`, Türkçe görünen ad, kategori (`seating`, `table`, `bed`, `storage`, `lighting`, `decor`, `wall`), grid kaplama boyutu (`width`, `depth` — `1 birim = 0.5m` kuralına göre tam/yarım grid uyumu), varsayılan renk ve renk paleti tanımla.
2. **Geometri Bileşeni (`src/scene/FurnitureMesh.tsx`):**
   - `y = 0` zemin üst yüzeyi olacak şekilde mobilyayı yerel orijin merkezli çiz.
   - Gölge kalitesi için tüm ana mesh'lere `castShadow` ve `receiveShadow` ekle.
   - Lamba/abajur türlerinde `timeOfDay === 'night'` iken sıcak `pointLight` ve hafif `emissive` kullan.
3. **Etkileşim & Çakışma Kontrolü:**
   - Parça `rotation` (`0 | 90 | 180 | 270`) değerine göre `width` ve `depth` eksenlerini döndürerek oda sınırları ve diğer mobilyalarla çakışmayı kontrol et.
4. **Doğrulama:**
   - `npx tsc --noEmit` ve `npm run build` çalıştır, ardından tarayıcıda 2.5D ve 3D modlarında yerleştirme/döndürme kontrolü yap.
