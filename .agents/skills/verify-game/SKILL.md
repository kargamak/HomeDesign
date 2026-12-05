---
name: verify-game
description: Ev Tasarım Oyunu'nu derleme, tip güvenliği ve tarayıcı içi görsel/etkileşim kontrolleriyle doğrulama prosedürü.
---

# Oyun Doğrulama Rehberi

Her değişiklikten sonra aşağıdaki adımları sırayla uygula:

1. **Statik Kontroller:**
   - `npx tsc --noEmit` — sıfır TypeScript hatası.
   - `npm run build` — Vite üretim derlemesinin hatasız tamamlanması.
2. **Tarayıcı Doğrulaması (`npm run dev`):**
   - Uygulamayı aç ve tarayıcı konsolunda hata veya uyarı olmadığını doğrula.
   - **2.5D İzometrik Mod:** Oda zemini, 12×12 grid çizgileri ve ön iki duvarın cutaway edildiğini gözlemle.
   - **90° Döndürme (`Q` / `E`):** Her çeyrek dönüşte arka iki duvarın görünür, ön iki duvarın cutaway olduğunu doğrula.
   - **3D Serbest Mod (`V`):** `PerspectiveCamera` + `OrbitControls` ile sahne etrafında dönme ve yakınlaştırmanın akıcı çalıştığını kontrol et.
   - **Atmosfer (`Gündüz / Gün Batımı / Gece`):** Işık ve arka plan renk geçişlerini kontrol et.
