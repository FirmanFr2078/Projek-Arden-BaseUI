# Architecture and Feature Flow

> Baca bersama [00-START-HERE.md](./00-START-HERE.md). Status pola di bawah: **AKTIF** kecuali diberi label lain.

## 1. Tanggung jawab tiap lapisan

| Lapisan | Lokasi | Tanggung jawab | Tidak boleh berisi |
|---|---|---|---|
| Kontrak | `src/types/` | Type lintas server/client, literal role/capability | Prisma, JWT secret, browser state |
| Aturan murni | `src/engine/` | Policy, normalisasi, validasi aturan bisnis | JSX, query UI, state React |
| Database service | `src/database/` | Query Prisma per domain dan mapping record | Component/UI |
| Route/API | `src/app/api/**/route.ts` | Parsing request, auth, HTTP status/response | Business rule besar yang dapat dipakai ulang |
| Hook | `src/hooks/` | State React, request API, UX loading/error | Secret, Prisma, capability sebagai security final |
| Component | `src/components/` | Render UI dan event ke hook | Query Prisma, cookie, JWT, aturan bisnis panjang |
| Config | `src/config/` | Definisi statis visual/menu | Security final atau state runtime |
| Lib | `src/lib/` | Instance/infrastruktur teknis | Policy domain tersembunyi |

Contoh pembagian yang aktif:

```text
src/types/auth.ts                 → AppRole, AuthenticatedUser
src/engine/access-engine.ts       → role/capability/surface policy
src/database/auth.service.ts      → tbl_users dan lifecycle auth
src/app/api/auth/login/route.ts   → HTTP login
src/hooks/auth/use-login.ts       → state form login
src/components/auth/login-form.tsx→ render form
```

## 2. Tiga pola halaman dashboard

Setiap halaman baru HARUS ditentukan dulu masuk pola yang mana sebelum menulis file apa pun. Salah pilih pola di awal berarti nanti harus dipindah ulang — lihat riwayat migrasi Planning/Phases di [04](./04-PROJECT-RECAP-AND-V3-MIGRATION.md) sebagai contoh nyata perubahan ini pernah terjadi.

### Pola A — Section beranak-rute (contoh: Directory)

Dipakai kalau anak-anaknya butuh URL sendiri DAN hak akses sendiri-sendiri — ada skenario boleh buka satu anak tapi tidak anak lain.

- Routing: setiap anak punya `page.tsx` dan URL sendiri —
  `/dashboard/directory/classes`, `/dashboard/directory/students`, `/dashboard/directory/users`.
- Capability: **satu pasang per anak**, bukan satu capability untuk seluruh section —
  `student.view`/`student.manage`, `user.view`/`user.manage`. Tidak ada `directory.view`.
- `database/`, `engine/`, `types/`, `app/api/` tetap **flat per anak**, TIDAK ikut nested pakai nama section:
  `database/student.service.ts`, `app/api/students/route.ts`, `app/api/users/route.ts`.
- Yang ikut nested cuma lapisan UI (karena memang itu yang membuatnya jadi sub-menu di sidebar):
  `components/dashboard/directory/students/`, `hooks/desktop/directory/students/`.

### Pola B — Section satu-rute berisi beberapa fitur (contoh: Globals, Phases, Planning)

Dipakai kalau anak-anaknya SELALU dibuka/dikelola bareng oleh orang yang sama — tidak ada skenario "boleh kelola fitur A tapi tidak fitur B" di dalam section yang sama.

- Routing: **hanya satu** `page.tsx` untuk seluruh section —
  `/dashboard/globals`, `/dashboard/phases`, `/dashboard/planning`.
- Capability: **satu pasang untuk seluruh section**, dipakai bersama oleh semua fitur di dalamnya —
  `globals.view`/`globals.manage` dipakai baik oleh Geographic maupun QR. Tidak ada `qr.view` atau `geographic.view` terpisah.
- `page.tsx` merender satu atau lebih view component yang di-stack:

  ```tsx
  // src/app/(dekstop)/dashboard/globals/page.tsx
  export default async function GlobalsPage() {
    await requirePageCapability("globals.view")

    return (
      <div className="flex flex-1 flex-col gap-8 py-6">
        <GeographicView />
        <QRGeneratorView />
      </div>
    )
  }
  ```

  Phases dan Planning saat ini baru punya satu fitur anak (Flow, Routine), tetapi strukturnya sudah disiapkan bercabang sejak awal — supaya kalau nanti ditambah fitur sejenis, tinggal tambah folder sejajar tanpa membongkar ulang section yang sudah ada.
- `components/` dan `hooks/` nested **dua tingkat** — section lalu fitur:
  `components/dashboard/globals/geographic/`, `components/dashboard/phases/flow/`, `components/dashboard/planning/routine/`
  `hooks/desktop/globals/geographic/`, `hooks/desktop/phases/flow/`, `hooks/desktop/planning/routine/`
- `database/`, `engine/`, `types/`, `app/api/` tetap **flat per fitur** (bukan per section), persis seperti Pola A:
  `database/geographic.service.ts`, `database/qr.service.ts`, `database/flow.service.ts`, `database/routine.service.ts`
  `app/api/geographic/route.ts`, `app/api/qr/route.ts`, `app/api/flow/route.ts`, `app/api/routine/route.ts`

### Cakupan tanggung jawab tiap section Pola B

Section Pola B bukan wadah bebas — tiap section punya **cakupan tanggung jawab sendiri** yang menentukan fitur mana boleh masuk ke situ:

| Section | Cakupan |
|---|---|
| **Globals** | Utilitas yang dipakai LINTAS banyak halaman/fitur lain (QR generator dipakai di banyak tempat, Geographic jadi acuan lokasi untuk fitur lain) |
| **Phases** | Konfigurasi ambang/fase terkait siklus menstruasi |
| **Planning** | Segala jenis penjadwalan rutin |
| **Bridges** | Integrasi ke sistem/API di LUAR aplikasi (provider pihak ketiga) |

Kalau satu fitur MEMBACA data dari section lain, itu cuma **dependency**, bukan berarti fitur itu pindah scope. Contoh: Prayer Integration (di Bridges) membaca setting kota dari Geographic (di Globals) untuk menentukan koordinat sinkronisasi — itu tidak membuat Prayer Integration jadi bagian Globals. Tentukan section berdasarkan APA fiturnya (sifat/fungsi fitur itu sendiri), bukan DARI MANA ia mengambil data.

### Pola C — Halaman polos berdiri sendiri (contoh: Home, Akademik, Rekapitulasi)

Dipakai kalau fiturnya cuma satu, berdiri sendiri, dan tidak dibayangkan akan punya "saudara" di bawah payung yang sama.

- Routing: satu `page.tsx`, bukan bagian dari section manapun — `/dashboard` (Home), nanti `/dashboard/academic`, `/dashboard/rekapitulasi`.
- Capability: satu pasang khusus fitur itu sendiri — misalnya `rekapitulasi.view`/`rekapitulasi.manage`.
- Tidak ada nesting tambahan di layer mana pun — rata satu kata di semua tempat:
  `components/dashboard/rekapitulasi/rekapitulasi-view.tsx`
  `hooks/desktop/rekapitulasi/use-rekapitulasi.ts`
  `database/rekapitulasi.service.ts`, `engine/rekapitulasi-engine.ts`, `types/rekapitulasi.ts`
  `app/api/rekapitulasi/route.ts`

### Cara memutuskan Pola A vs B vs C

1. Apakah fiturnya berdiri sendiri, tidak akan punya anak? → **Pola C**.
2. Kalau akan ada anak: apakah hak akses tiap anak perlu bisa beda-beda? → **Pola A** (anak jadi route + capability sendiri).
3. Kalau tidak — semua anak selalu dibuka/dikelola orang yang sama → **Pola B** (satu route, satu capability section, anak cuma nested di layer UI).

Berlaku di SEMUA pola: nama section hanya eksis di `app/` (folder route), `components/`, dan `hooks/`. Layer `database/`, `engine/`, `types/`, dan `app/api/` selalu flat per nama fitur, tidak pernah memakai nama section sebagai folder pembungkus.

## 3. Alur feature target

Gunakan urutan berikut sebagai pola utama. Beberapa domain lama belum memilikinya secara lengkap; jangan menyatakan feature selesai sebelum jalur yang diperlukan benar-benar ada.

```text
UI component
  → hook React
  → Route Handler API
  → requireUser / requireCapability
  → validasi request
  → engine / database service
  → Prisma / PostgreSQL
  → ActivityService bila event perlu diaudit
  → respons HTTP terstruktur
  → hook memperbarui UI
```

Urutan dapat sedikit berbeda untuk server-rendered read page: page/layout boleh memanggil `requireUser()` dan database service di server. Tetapi component client tetap tidak boleh mengimpor Prisma atau auth engine Node.

## 4. Contoh aktual: login lokal

### UI dan hook

`src/components/auth/login-form.tsx` hanya merender field dan meneruskan submit ke `useLogin()`:

```tsx
<form onSubmit={(event) => {
  event.preventDefault()
  void login()
}}>
```

`src/hooks/auth/use-login.ts` memegang state `username`, `password`, loading, dan pesan error; lalu mengirim `POST /api/auth/login`. Hook menentukan redirect UX memakai `getDefaultRouteForRole()`, tetapi ini **bukan** security boundary.

### API dan service

`src/app/api/auth/login/route.ts`:

1. Memastikan JSON dan `username/password` berbentuk string.
2. Memanggil `AuthService.loginWithPassword()`.
3. Membuat JWT melalui `createSessionToken()`.
4. Menetapkan cookie lewat `setSessionCookie()`.
5. Mengembalikan data user tanpa password/token.

`src/database/auth.service.ts` melakukan pekerjaan domain:

```ts
const user = await prisma.tbl_users.findUnique({
  where: { username },
})

const isPasswordValid = user
  ? await verifyPassword(input.password, user.password)
  : false
```

Sesudah password dan `is_active` valid, service memakai transaction untuk memperbarui `last_login`, `last_seen_at`, dan menulis audit login. Ini contoh yang harus diikuti jika satu aksi bisnis membutuhkan perubahan data dan audit yang harus konsisten.

## 5. Cara membuat database service baru

Buat satu service per domain (per fitur — lihat bagian 2 untuk kapan ini punya pembungkus section di UI dan kapan tidak), bukan query Prisma langsung dari API/component.

Tanggung jawab service:

- Mengubah input yang sudah valid menjadi query Prisma.
- Menjaga operasi terkait tetap atomik dengan `prisma.$transaction()` bila diperlukan.
- Mengembalikan bentuk data domain yang aman untuk dipakai layer di atasnya.
- Memanggil `ActivityService.create()` bila audit adalah bagian dari transaksi domain.

Pola aktual audit dalam transaction, disederhanakan dari `AuthService.loginWithPassword()`:

```ts
return prisma.$transaction(async (database) => {
  const updated = await database.tbl_users.updateMany({
    where: { id_user: userId, is_active: true },
    data: { last_login: new Date() },
  })

  if (updated.count !== 1) {
    throw new AuthEngineError("ACCOUNT_DISABLED", "...")
  }

  await ActivityService.create(
    {
      actor: { type: "USER", id: userId, name, role },
      category: "AUTH",
      scope: "auth.login",
      action: "auth.local-login",
      outcome: "SUCCESS",
      summary: "Berhasil login menggunakan username dan password.",
    },
    database,
  )
})
```

Jangan menggunakan transaction untuk heartbeat atau operasi sangat sering bila audit tidak diperlukan. `AuthService.recordHeartbeat()` sengaja hanya melakukan update presence.

## 6. Cara membuat API baru

Lokasi SELALU flat per nama fitur, mengikuti App Router — **termasuk untuk fitur yang UI-nya nested di bawah section Pola B**, misalnya:

```text
src/app/api/geographic/route.ts     (bukan src/app/api/globals/geographic/route.ts)
src/app/api/routine/route.ts        (bukan src/app/api/planning/routine/route.ts)
```

Urutan Route Handler:

1. Tetapkan `export const runtime = "nodejs"` bila memakai Prisma, bcrypt, atau library Node.
2. Verifikasi user dengan `requireUser()` atau `requireCapability("...")`.
3. Parse JSON/form request dengan `try/catch`.
4. Validasi bentuk dan batas value sebelum service dipanggil.
5. Panggil engine/service domain.
6. Kembalikan response JSON stabil dan `Cache-Control: no-store` untuk data session/dinamis.
7. Jangan kirim password hash, token, secret, raw database error, atau detail internal ke browser.

Contoh bentuk response aktual dari login route:

```ts
return NextResponse.json(
  { success: true, data: { user: safeUser } },
  { headers: { "Cache-Control": "no-store" } },
)
```

### Otorisasi bukan hanya proxy

`proxy.ts` hanya redirect awal di Edge. API baru tetap harus memanggil server authorization. Untuk fitur di dalam section Pola B, capability yang dipakai adalah milik SECTION-nya, bukan nama fiturnya:

```ts
// di dalam src/app/api/geographic/route.ts
const user = await requireCapability("globals.manage")
```

Jangan membaca role dari body request, localStorage, atau UI preview untuk mengambil keputusan keamanan.

## 7. Cara membuat hook baru

Hook wajib berawalan `use-`. Lokasinya mengikuti pola halaman di bagian 2:

```text
Pola C (flat):
src/hooks/desktop/rekapitulasi/use-rekapitulasi.ts

Pola B (section + fitur):
src/hooks/desktop/globals/geographic/use-geographic-settings.ts
src/hooks/desktop/planning/routine/use-routine-schedule.ts

Pola A (section + anak, satu anak satu hook domain):
src/hooks/desktop/directory/students/use-students-page.ts
```

Hook bertanggung jawab atas:

- State form/list/data hasil request.
- Loading dan error yang aman ditampilkan ke user.
- Pemanggilan endpoint internal melalui `fetch`.
- Refresh data setelah mutation berhasil.

Referensi yang aktif:

- `src/hooks/auth/use-login.ts`: form submit dan redirect UX.
- `src/hooks/desktop/globals/geographic/use-geographic-settings.ts`: initial state terisi default (bukan kosong) supaya UI tidak pernah blank di render pertama, plus `cancelDraft()` untuk batal balik ke draft tersimpan.
- `src/hooks/desktop/planning/routine/use-routine-schedule.ts`: pola yang sama persis, untuk fitur Pola B lain.

Hook tidak boleh menjadi sumber authorization final. UI/hook boleh menyembunyikan tombol berdasarkan capability untuk UX, tetapi API/server tetap penentu akses.

## 8. Cara membuat component UI

Component presentasional menerima data dan callback; ia tidak memanggil Prisma maupun menyimpan aturan bisnis yang sulit diuji.

Contoh pemisahan yang aktif:

```text
LoginForm
  → memakai useLogin
  → tidak mengetahui bcrypt, Prisma, atau JWT

DashboardNavGroup
  → menerima navigation yang sudah resolved
  → tidak menentukan capability sendiri

useDashboardNavigation
  → menyaring config menu dari preview role/capability UI
```

Untuk dashboard, jangan letakkan data fetch kompleks di `page.tsx` hanya karena tampilan mudah dibuat di sana. Buat component domain dan hook domain ketika data nyata mulai dihubungkan.

## 9. Checklist feature sebelum dianggap selesai

### Read feature

- [ ] Route/page ada dan tidak hanya menu config.
- [ ] Pola halaman (A/B/C, lihat bagian 2) sudah ditentukan dan diikuti konsisten di semua lapisan.
- [ ] Server/API memeriksa user/capability sesuai kebutuhan.
- [ ] Database service terpisah dari UI.
- [ ] Empty/loading/error state tersedia.
- [ ] Tidak membocorkan data lintas role.

### Mutation feature

- [ ] Semua checklist read terpenuhi bila relevan.
- [ ] Input tervalidasi di server.
- [ ] Capability spesifik dipakai pada API.
- [ ] Perubahan multi-tabel memakai transaction bila perlu.
- [ ] Audit activity dibuat bila aksi memiliki dampak operasional/administratif.
- [ ] Respons API tidak mengandung secret atau raw error.
- [ ] `pnpm lint`, `pnpm exec tsc --noEmit`, dan `pnpm exec prisma validate` lulus.

## 10. Status domain saat ini

| Domain | Pola | Engine | Database service | API | Hook/UI nyata |
|---|---|---:|---:|---:|---:|
| Auth lokal | — | Ada | Ada | Ada | Ada |
| Activity audit | — | Ada | Ada | Belum ada API/list UI | Dipakai fitur lain saja |
| Directory — classes/students/users | A | Ada | Ada | Ada | Aktif penuh |
| Globals — Geographic | B | Ada | Ada | Ada (`/api/geographic`) | Aktif |
| Globals — QR generator | B | Ada | Ada | Ada (`/api/qr`, `/api/qr/logo`) | Aktif |
| Phases — Flow | B | Ada | Ada | Ada (`/api/flow`) | Aktif |
| Planning — Routine | B | Ada | Ada | Ada (`/api/routine`) | Aktif |
| Bridges — Prayer Integration | B (rencana) | Schema siap (`tbl_prayers`) | Belum | Belum | Belum |
| Profile/Connections | C (rencana) | Schema siap | Belum | Belum | Belum |
| Attendance | C (rencana) | Schema siap | Belum | Belum | Belum |
| Akademik | C (rencana) | Schema siap | Belum | Belum | Belum |