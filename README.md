# web-natal — Pohon Harapan & Kasih (3D Interaktif)

Hadiah web Natal 3D interaktif untuk keluarga: putar pohon, gantung doa real-time, buka kado, refleksi, dan kuis keluarga.

- **Backend**: Express + PostgreSQL (`pg`) + Server-Sent Events (SSE) + autentikasi PIN (token HMAC)
- **Frontend**: Next.js App Router + Tailwind CSS v4 + Three.js

## Prasyarat

- Node.js 18+ (disarankan 20+)
- PostgreSQL 14+ yang sedang berjalan (lokal atau cloud seperti Neon/Supabase/Railway)
  - Proyek ini **tidak memakai MySQL** (Laragon bawaan MySQL tidak cukup; perlu PostgreSQL).
- npm

## Setup Pertama Kali

1. Install semua dependensi (backend + frontend):
   ```bash
   npm run install:all
   ```
2. Salin konfigurasi backend lalu edit:
   ```bash
   copy backend\.env.example backend\.env   # Windows
   # atau: cp backend/.env.example backend/.env
   ```
3. Isi variabel wajib di `backend/.env` (lihat tabel di bawah):
   - `DATABASE_URL` → sesuaikan user/password/host/nama database PostgreSQL.
   - `FAMILY_PIN` → PIN yang nanti dibagikan ke keluarga.
   - `TOKEN_SECRET` → string acak panjang, generate dengan:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
4. Buat database PostgreSQL (contoh nama `db_web_natal`), misalnya lewat pgAdmin atau:
   ```bash
   createdb -U postgres db_web_natal
   ```
   Tabel (`wishes`, `site_settings`) **dibuat otomatis** saat backend pertama kali jalan
   (`db/schema.sql` bersifat idempoten). Bisa juga dijalankan manual:
   ```bash
   npm run db:init
   ```
5. (Opsional) Migrasi doa lama dari `backend/data/store.json` ke PostgreSQL:
   ```bash
   npm run migrate:json
   ```
   Saat database masih kosong, backend juga otomatis melakukan seed dari `store.json`.
6. Jalankan backend + frontend sekaligus:
   ```bash
   npm run dev
   ```
7. Buka **http://localhost:3000**, lalu masukkan `FAMILY_PIN`.
   Cek kesehatan backend via proxy di **http://localhost:3000/api/health** (atau langsung **http://localhost:4000/api/health**).

## Variabel `backend/.env`

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `PORT` | tidak | Port backend (default `4000`) |
| `NODE_ENV` | tidak | Set `production` saat deploy |
| `CLIENT_ORIGIN` / `ALLOWED_ORIGINS` | tidak | Origin frontend yang diizinkan, pisahkan dengan koma. Keduanya digabung (union). Default `http://localhost:3000,http://127.0.0.1:3000` |
| `DATABASE_URL` | **ya** | Connection string PostgreSQL, mis. `postgresql://postgres:postgres@localhost:5432/db_web_natal` |
| `DATABASE_SSL` | tidak | `true` jika database cloud mewajibkan SSL |
| `FAMILY_PIN` | **ya** | PIN keluarga untuk membuka situs & menambah doa |
| `ADMIN_PIN` | tidak | PIN admin untuk menghapus doa. Jika kosong, semua pemegang `FAMILY_PIN` bisa menghapus |
| `TOKEN_SECRET` | **ya** | Secret HMAC untuk token sesi (acak & panjang) |

Frontend memanggil `/api/...` dari origin yang sama (port 3000). `frontend/next.config.mjs`
mem-proxy semua request `/api/:path*` ke backend Express di `http://127.0.0.1:4000`, jadi
`frontend/.env.local` **tidak wajib diisi**. Override opsional:
```env
# BACKEND_ORIGIN=http://127.0.0.1:4000   # tujuan proxy sisi server Next.js
# NEXT_PUBLIC_API_URL=                   # isi hanya jika ingin memanggil backend langsung
```

## Akses dari HP Keluarga (1 Wi-Fi)

1. Cek IPv4 laptop (`ipconfig` di Windows, `ifconfig`/`hostname -I` di macOS/Linux). Contoh: `192.168.1.15`.
2. Tambahkan origin LAN di `backend/.env`:
   ```env
   CLIENT_ORIGIN=http://localhost:3000,http://127.0.0.1:3000,http://192.168.1.15:3000
   ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://192.168.1.15:3000
   ```
3. Jalankan `npm run dev:lan`, lalu buka `http://192.168.1.15:3000` dari HP keluarga.
   Request `/api` otomatis diteruskan proxy Next.js ke backend di laptop, jadi
   `NEXT_PUBLIC_API_URL` tidak perlu diubah. (Jika ingin browser memanggil backend
   langsung tanpa proxy, isi `NEXT_PUBLIC_API_URL=http://192.168.1.15:4000` di `frontend/.env.local`.)

## Reset Data Doa

Data sekarang tersimpan di PostgreSQL (bukan lagi `store.json`). Hentikan server, lalu jalankan:

```sql
DELETE FROM wishes;
DELETE FROM site_settings; -- opsional: agar seed awal dari store.json dijalankan lagi saat restart
```

Jalankan `npm run dev` lagi. Jika hanya ingin menghapus semua doa tanpa seed ulang, cukup `DELETE FROM wishes;`.

## Testing & Pemeriksaan

- Unit test backend (node:test, tanpa dependensi tambahan):
  ```bash
  npm test
  ```
- Build frontend untuk memastikan kompilasi bersih:
  ```bash
  npm run build:frontend
  ```
- Checklist manual singkat:
  1. `http://localhost:3000/api/health` (via proxy) atau `http://localhost:4000/api/health` → `ok: true`, `db: "connected"`.
  2. PIN salah ditolak, PIN keluarga berhasil masuk.
  3. Tambah doa, lalu buka browser kedua/incognito dengan PIN yang sama → ornamen muncul real-time (badge **Live**).
  4. Ubah suasana/tema di Studio, muat ulang halaman → perubahan tersimpan.
  5. Matikan backend → UI tetap berjalan dalam mode lokal (`Lokal`).

## Struktur Folder

```
web-natal/
├─ start.mjs                 # Launcher backend + frontend dalam satu terminal
├─ backend/
│  ├─ server.js              # Entry point: load .env, init schema, seed, listen
│  ├─ app.js                 # Express app, CORS, Helmet, pemasangan route, error handler
│  ├─ config.js              # Env & konstanta validasi
│  ├─ routes/                # auth, health, state (REST + SSE), wishes, settings
│  ├─ middleware/            # familyAuth (PIN, token HMAC, rate limit)
│  ├─ realtime/sse.js        # Registry klien SSE, broadcast, keep-alive
│  ├─ lib/                   # text util, default data, mapping state
│  ├─ db/                    # pool, ensureSchema, seed, schema.sql
│  ├─ scripts/               # init-db, migrate-from-json
│  ├─ test/                  # unit test node:test
│  └─ data/store.json        # Sumber seed awal
└─ frontend/
   ├─ app/                   # layout, page, globals.css
   ├─ components/            # AppHeader, BottomBar, ChristmasApp, Tree3D, StudioDrawer, Modals, PinGate, studio/*
   ├─ hooks/                 # useAudio, useConfetti, useToasts, useTreeState
   └─ lib/                   # api, constants, christmasScene, treeSceneUtils
```

## Catatan Keamanan & Perilaku

- `backend/.env` berisi rahasia dan sudah masuk `.gitignore`; jangan dibagikan.
- Jika `ADMIN_PIN` kosong, siapa pun yang tahu `FAMILY_PIN` dapat menghapus doa.
- Mode offline (badge **Lokal**) menyimpan perubahan di `localStorage` browser dan tidak tersinkron ke server sampai backend aktif kembali.
- Token sesi disimpan di `localStorage`; pada jaringan publik gunakan HTTPS/reverse proxy.
