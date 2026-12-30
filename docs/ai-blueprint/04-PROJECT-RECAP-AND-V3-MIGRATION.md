# ARDEN V.4 — Project Recap and V3 Migration

> Dokumen audit baca-saja. Snapshot ini dibuat dari repository `arden-v.4`, repository lokal `Arden-v.3`, status Git, dan isi source yang tersedia saat rekap.

## 1. Kesimpulan singkat

V4 bukan salinan lengkap V3. V4 adalah fondasi baru yang memindahkan dan menata ulang bagian yang paling penting terlebih dahulu: auth lokal, role/capability, activity audit, dashboard desktop, Directory classes/students/users, dan Globals QR generator.

Schema Prisma V4 masih memuat semua model domain yang ada di V3. Itu berarti struktur data sudah disiapkan, tetapi bukan berarti feature tersebut sudah operasional. V4 memisahkan `types → engine → database → API → hooks → components`, sedangkan banyak feature V3 masih berupa route, hook, service, dan UI yang terikat pada pola lama.

## 2. Kondisi V4 saat audit

### Sudah menjadi fondasi V4

- Next.js 16 + React 19 + TypeScript strict.
- Prisma 7 + PostgreSQL adapter.
- Login lokal berbasis bcrypt, JWT `jose`, cookie `httpOnly`, dan revoke melalui `session_version`.
- Validasi user aktif di server melalui `requireUser()` dan capability melalui `requireCapability()`.
- Access engine untuk role, capability, surface, route policy, dan UI preview.
- Activity engine/service untuk bootstrap, auth, dan event Directory yang sudah dipakai.
- Dashboard desktop: shell, sidebar, breadcrumb, identity, logout, serta preview Admin → Pemantau.
- Directory classes: schema, service, API, hook, form/table UI, normalisasi, validasi, slug, dan audit.
- Directory students: schema, service, API, hook, form/table UI, import/export, dan transfer antar kelas.
- Directory users: schema, service, API, hook, form/table UI, reset password, revoke session, dan delete dengan alasan lock dari server. Sudah committed (commit `eca2ebe`, "perbaruan fitur generate qr").
- Globals QR generator: engine (`qr-engine`), service (`qr.service`), API (`/api/qr`, `/api/qr/logo`), hook (`src/hooks/desktop/globals/qr`), dan UI generator studio di `dashboard/globals`.
- Globals Geographic: engine (`geographic-engine`), service (`geographic.service`), API (`/api/geographic`), hook (`src/hooks/desktop/globals/geographic`), satu halaman dengan QR generator.
- Phases Flow: engine (`flow-engine`), service (`flow.service`), API (`/api/flow`), hook (`src/hooks/desktop/phases/flow`), UI di `dashboard/phases`.
- Planning Routine: engine (`routine-engine`), service (`routine.service`), API (`/api/routine`), hook (`src/hooks/desktop/planning/routine`), UI di `dashboard/planning`. Section (`planning.*`) dan feature (`Routine`) sengaja punya identitas berbeda — lihat [01](./01-ARCHITECTURE-AND-FEATURE-FLOW.md#2-tiga-pola-halaman-dashboard) Pola B.
- Heartbeat auth: API route, service helper, hook, serta presence UI.

### Riwayat: perubahan lokal yang sempat belum committed

Audit sebelumnya mencatat bahwa implementasi Users (page, `user-actions-menu.tsx`, `users-summary-cards.tsx`, `users-view.tsx`, dan perubahan normalisasi di `class-rules.ts`) masih berupa perubahan lokal yang belum di-push. Status itu sudah tidak berlaku — semua berkas tersebut sudah ter-commit dan tampil di branch default repository. Implementasi Users mengikuti pola V4: page memasang `requirePageCapability("user.view")`, tampilan memakai hook domain Directory, aksi dikirim ke API, dan menu hanya mencerminkan flag dari server.

## 3. Blueprint lama yang sudah tertinggal

| Dokumen | Bagian yang tertinggal | Koreksi |
|---|---|---|
| `00-START-HERE.md` | Directory dan heartbeat masih disebut belum diterapkan | Classes/students/users aktif; heartbeat aktif |
| `01-ARCHITECTURE-AND-FEATURE-FLOW.md` | Tabel domain menyebut Directory belum ada | Directory sekarang memiliki rules/engine, database, API, hooks, dan UI untuk classes/students/users |
| `02-SECURITY-ACTIVITY-AND-DATA.md` | Catatan route policy menyatakan prefix umum selalu menang | `getRoutePolicy()` sudah memilih prefix terpanjang; policy Directory spesifik efektif |
| `02-SECURITY-ACTIVITY-AND-DATA.md` | Activity disebut hanya dipakai Auth/seed | Audit sudah tersedia untuk Directory; UI activity tetap belum ada |
| `03-CONFIGURATION-UI-AND-DECISIONS.md` | `next.config.ts` belum diverifikasi | File ada dan merupakan konfigurasi aktif; PWA/mobile V3 tetap belum dipindahkan ke V4 |
| `00-START-HERE.md`, `01-ARCHITECTURE-AND-FEATURE-FLOW.md` | Directory Users dan Globals QR generator sempat tercatat "belum committed"/"belum diterapkan" | Keduanya sudah committed dan operasional (engine+database+API+hook+UI); diperbarui pada audit lanjutan ini |
| `00-START-HERE.md`, `02-SECURITY-ACTIVITY-AND-DATA.md`, `03-CONFIGURATION-UI-AND-DECISIONS.md` | Geographic, Flow (Phases), dan Routine (Planning) sempat tercatat "belum diterapkan"; Storage helper sempat tercatat belum dipakai | Ketiga fitur sudah operasional penuh (engine+database+API+hook+UI); Storage sudah dipagari `server-only` dan dipakai upload logo QR |
| `01-ARCHITECTURE-AND-FEATURE-FLOW.md` | Belum ada penjelasan pola Section (beranak-rute vs satu-rute-multi-fitur) vs halaman polos | Ditambahkan bagian 2 "Tiga pola halaman dashboard" (Pola A/B/C) |
| `00-START-HERE.md`, `04-PROJECT-RECAP-AND-V3-MIGRATION.md` | Prayer sync sempat dicatat sebagai bagian Globals, dan "bridges" sempat disamakan statusnya dengan domain lama yang belum jelas (dispatch/gatekeeper) | Prayer sync (rencana: Prayer Integration) adalah section Bridges tersendiri (Pola B) — baca setting dari Geographic cuma dependency data, bukan perpindahan scope; lihat [01](./01-ARCHITECTURE-AND-FEATURE-FLOW.md#2-tiga-pola-halaman-dashboard) untuk definisi cakupan tiap section |
| Semua dokumen | Tidak ada snapshot Git atau pemisahan committed vs uncommitted | Dokumen ini menjadi catatan rekap terpisah |

## 4. Perbandingan langsung V3 → V4

### Sudah dipindahkan atau punya padanan V4

| Area V3 | Posisi V4 |
|---|---|
| Login lokal dan logout | Dipindahkan dengan engine auth/session baru |
| User identity dan role | Dipindahkan ke `tbl_users`, access engine, authorization server, dan dashboard identity |
| Dashboard shell | Dipindahkan dan ditata ulang dengan Base UI |
| Directory classes | Dipindahkan ke service/API/hooks/components V4 |
| Directory students | Dipindahkan ke service/API/hooks/components V4, termasuk import/export |
| Directory users | Dipindahkan ke service/API/hooks/components V4, termasuk reset password/revoke session |
| Globals QR generator | Dipindahkan ke engine/service/API/hooks/UI V4 |
| Session revoke/heartbeat/presence | Sudah ada sebagai bagian auth/session V4 |
| Activity log core | Dipindahkan sebagai engine + database service; halaman feed audit belum ada |
| Model Prisma | Semua model V3 masih ada di schema V4; model bukan bukti feature selesai |

### Belum dipindahkan sebagai feature path operasional V4

Berikut ada di V3 sebagai route atau source, tetapi tidak muncul sebagai jalur operasional lengkap di V4:

- Academic: halaman academic, kartu identitas, QR print/scanner, dan detail siswi berbasis `slug`/`nanoId`.
- Mobile Pelaksana: `/go`, `/me`, queue, history, guide, settings, bottom dock, status card, dan input manual.
- Offline/PWA: service worker, manifest, cache attendance/history/student/profile, offline gatekeeper, dan sync queue.
- Attendance dan menstrual: route API, service, mobile hook/UI, periode menstruasi, dan feedback operasional.
- Bridges (section baru, belum ada padanan Pola B-nya sendiri di V3): Prayer Integration — sinkronisasi jadwal sholat ke Aladhan.com, padanan V3-nya `sync.service.ts` (`src/app/api/prayers/sync`, `src/app/api/prayers/copy-fallback`, dependency baca ke `src/app/api/prayers/geographic`). Sempat salah dicatat sebagai bagian Globals; sudah dikoreksi — lihat baris koreksi di bagian 3.
- Dashboard domain lama yang belum jelas pemetaannya: dispatch, gatekeeper, rekapitulasi, dan chart/home analytics. (Phases dan Planning sudah terpindah sebagai Flow dan Routine; Bridges sudah dipisah di atas sebagai section baru yang jelas statusnya, bukan lagi bagian "domain lama" yang belum dipetakan.)
- Upload/profile/connections: upload route, profile settings, Supabase Storage flow, OAuth callback/linking, dan connection management.
- Supporting assets: icon PWA, manifest, banner/background, serta beberapa asset visual V3.

Catatan: model untuk area tersebut masih ada di `prisma/schema.prisma` V4 (`tbl_attendance`, `tbl_prayers`, `tbl_geographic`, `tbl_qr_generator`, `tbl_routine`, `tbl_menstruation_periods`, serta recap/warning/notification). Status yang benar adalah **schema tersedia, feature path belum dipindahkan**, bukan "fitur sudah selesai".

## 5. Urutan migrasi yang disarankan

### Tahap A — Menutup Directory V4

1. ~~Review dan commit perubahan Users lokal.~~ Selesai — sudah committed.
2. Verifikasi semua API Users memakai authorization capability, validasi server, dan activity audit.
3. Tambahkan/update test untuk class rules, student rules, user access, serta route policy.
4. Pastikan menu tidak membuka route tanpa page atau menandainya sebagai `comingSoon`.

### Tahap B — Profile dan audit visibility

1. Implementasikan profile read/update dengan `profile.view`/`profile.manage`.
2. Pasang `server-only` pada storage helper sebelum flow upload dipakai.
3. Tambahkan activity list API/UI dengan pagination dan filter aman.
4. Putuskan apakah connections dimulai dari linking provider atau read-only card.

### Tahap C — Globals dan domain operasional

1. ~~Verifikasi duplikasi `qr-engine.ts`.~~ Selesai — `src/engine/qr-engine.ts` (fungsi murni validasi/normalize/buildQrRendererOptions) dan `src/lib/qr-engine.ts` (class `QREngine` pembungkus `qr-code-styling`) memang punya tanggung jawab berbeda, bukan file nyasar.
2. ~~Geographic dan Routine.~~ Selesai — lihat fondasi V4 di bagian 2.
3. Lanjutkan ke attendance record/view → menstruation/warning/recap. Setiap mutation perlu validasi server, capability spesifik, transaction bila perlu, dan audit event.

### Tahap C.1 — Bridges (section baru, Pola B)

Prayer sync BUKAN bagian Globals — ia punya section Pola B sendiri bernama Bridges, khusus integrasi ke sistem/API di luar aplikasi (lihat definisi cakupan section di [01](./01-ARCHITECTURE-AND-FEATURE-FLOW.md#2-tiga-pola-halaman-dashboard)). Fitur pertamanya tampil sebagai **"Prayer Integration"**, tapi slug file/fitur di semua layer cukup **`integration`** (bukan `prayer-integration` — nama section "Bridges" sudah cukup kasih konteks, dan nama pendek ini juga lebih netral kalau nanti Bridges nampung integrasi lain di luar Aladhan). Padanan `sync.service.ts`/`copy-fallback` di V3 (`src/app/api/prayers/sync`, `src/app/api/prayers/copy-fallback`). Dependency baca-saja ke `geographic.service` V4 — toggle on/off Prayer Integration TIDAK numpang ke kolom `is_api_active` milik Geographic seperti di V3, tapi pakai field miliknya sendiri di tabel Bridges.

Rancangan path (ikut Pola B):

| Jenis | Path |
|---|---|
| Halaman | **tidak ada file baru di level route lain** — route `/dashboard/bridges` baru, satu `page.tsx` merender `<IntegrationView />` |
| Capability baru | `bridges.view` / `bridges.manage` (di `types/access.ts` + `access-engine.ts`, pola sama seperti saat bikin `phases.*`) |
| Komponen | `src/components/dashboard/bridges/integration/integration-view.tsx` |
| Hook | `src/hooks/desktop/bridges/integration/use-integration.ts` |
| Database | `src/database/integration.service.ts` |
| Engine | `src/engine/integration-engine.ts` |
| Types | `src/types/integration.ts` |
| API | `src/app/api/integration/route.ts` (cache harian) + `src/app/api/integration/fallback/route.ts` (copy fallback) |

Belum dikerjakan sama sekali — baru keputusan nama, section, dan path. Catatan: fitur "routine" V3 di `src/app/api/prayers/routine/route.ts` BUKAN bagian Prayer Integration (tidak dipakai oleh `use-aladhan.ts` V3) — kemungkinan fitur terpisah, belum ada keputusan masuk section mana.

### Tahap D — Mobile Pelaksana dan offline

Mobile jangan dipindahkan hanya dengan menyalin layout V3. Tetapkan ulang kontrak API V4, capability `attendance.record`, model queue/retry, idempotency, konflik sync, serta batas data yang boleh disimpan di browser. Setelah itu baru port UI dan PWA/service worker.

### Tahap E — Academic dan analytics

Academic membutuhkan keputusan identitas publik (`nanoId`/`icode`), hak akses detail siswa, QR lifecycle, dan audit. Dashboard analytics sebaiknya dibangun setelah attendance dan recap memiliki sumber data V4 yang stabil.

## 6. Jangan dianggap selesai

- Menu/sidebar bukan bukti route sudah ada.
- Schema/migration bukan bukti service/API/UI sudah ada.
- UI preview role bukan authorization.
- Hook bukan security boundary.
- File lokal yang belum committed bukan baseline V4.
- Source V3 di zip/backup bukan bagian dari V4 sampai kontraknya dipindahkan dan diverifikasi.

## 7. Keputusan untuk pekerjaan berikutnya

- Pertahankan Base UI; jangan menyalin `asChild` atau state attribute Radix dari V3.
- Pertahankan `requireUser()`/`requireCapability()` di server/API.
- Gunakan `ActivityService` untuk mutation administratif/operasional.
- Sebelum memindahkan domain V3, buat kontrak types dan access policy V4 dahulu.
- Setelah feature path lengkap, perbarui dokumen blueprint terkait pada pekerjaan yang sama.