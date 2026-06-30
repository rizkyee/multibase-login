# MultiBase Login — Platform Autentikasi & Manajemen Konten

> Proyek UAS Pemrograman Web  
> Arsitektur monorepo full-stack dengan pemisahan concern berbasis lapisan (layered architecture).

---

## Identitas Pengembang

| Atribut | Keterangan |
|---------|------------|
| Nama | Rizky Ramdani |
| NIM | 2402041205 |
| Kelas | Semester 4 — Kelas A |
| Program Studi | Informatika |

---

## Ringkasan Proyek

MultiBase Login adalah aplikasi web berbasis peran (*role-based*) yang menggabungkan sistem autentikasi JWT, manajemen pengguna, publikasi artikel, dan pencatatan aktivitas (*audit trail*). Proyek ini diorganisasi sebagai **monorepo** dengan dua paket independen — `backend` (REST API) dan `frontend` (SPA) — yang diorkestrasi dari direktori root.

### Tujuan Sistem

- Menyediakan mekanisme login/registrasi yang aman dengan token ganda (access + refresh).
- Mengontrol akses fitur berdasarkan peran: `admin`, `journalist`, dan `user`.
- Memvalidasi akun baru melalui alur persetujuan admin sebelum pengguna dapat masuk.
- Mencatat jejak aktivitas penting untuk keperluan audit dan monitoring.

---

## Arsitektur Sistem

```
┌──────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
│  Vue 3 SPA  ·  Vue Router  ·  Pinia  ·  Axios  ·  Tailwind v4   │
│                     http://localhost:5173                        │
└────────────────────────────┬─────────────────────────────────────┘
                             │  REST / JSON  (credentials: cookie)
                             ▼
┌──────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                           │
│  Express.js 5  ·  JWT Middleware  ·  RBAC Guard  ·  Validators   │
│                     http://localhost:3000/api                      │
└────────────────────────────┬─────────────────────────────────────┘
                             │  Prisma Client (ORM)
                             ▼
┌──────────────────────────────────────────────────────────────────┐
│                     PERSISTENCE LAYER                            │
│              MySQL / MariaDB  —  database: auth-project          │
└──────────────────────────────────────────────────────────────────┘
```

### Alur Autentikasi

1. Pengguna mengirim kredensial ke `POST /api/auth/login`.
2. Server memverifikasi password (bcrypt) dan status akun (`active` / `pending` / `suspended`).
3. Server mengeluarkan **access token** (JWT) dan **refresh token** (disimpan di database + HTTP-only cookie).
4. Frontend menyisipkan access token ke setiap request via Axios interceptor.
5. Saat access token kedaluwarsa, interceptor memanggil `POST /api/auth/refresh` secara otomatis (*silent refresh*).

---

## Struktur Direktori (Industry Standard)

Proyek ini mengikuti pola **modular monolith** di backend (`core` + `modules`) dan **feature-sliced design** di frontend (`features` + `shared`).

```
multibase-login/                    # Monorepo root
│
├── package.json                    # Orchestration scripts (install-all, dev)
│
├── backend/                        # ── API Server Package ──
│   ├── prisma/                     #   Database-as-Code
│   │   ├── schema.prisma           #     Entity definitions & relations
│   │   ├── migrations/             #     Version-controlled DDL history
│   │   └── seed.js                 #     Bootstrap data for development
│   │
│   ├── prisma.config.ts            #   Prisma 7 runtime configuration
│   ├── .env                        #   Runtime secrets (not committed)
│   │
│   └── src/
│       ├── server.js               #   Process entry — bootstrap & graceful shutdown
│       ├── app.js                  #   HTTP application factory (middleware stack)
│       │
│       ├── core/                   #   Shared infrastructure (cross-cutting)
│       │   ├── config/
│       │   │   └── database.js     #     Prisma client singleton
│       │   ├── middleware/
│       │   │   ├── auth.middleware.js
│       │   │   └── role.middleware.js
│       │   ├── utils/
│       │   │   ├── jwt.js
│       │   │   ├── hash.js
│       │   │   └── audit.js
│       │   └── routes/
│       │       └── index.js        #     Central API route aggregator
│       │
│       └── modules/                #   Domain modules (feature-based)
│           ├── auth/
│           │   ├── auth.routes.js
│           │   └── auth.controller.js
│           ├── users/
│           │   ├── user.routes.js
│           │   └── user.controller.js
│           ├── articles/
│           │   ├── article.routes.js
│           │   └── article.controller.js
│           └── audit/
│               ├── audit.routes.js
│               └── audit.controller.js
│
└── frontend/                       # ── Client Application Package ──
    ├── index.html                  #   SPA shell
    ├── vite.config.js              #   Build tooling configuration
    │
    └── src/
        ├── app/                    #   Application bootstrap layer
        │   ├── main.js
        │   └── App.vue
        │
        ├── core/                   #   Framework-level infrastructure
        │   ├── api/
        │   │   └── client.js       #     Axios instance + interceptors
        │   └── router/
        │       └── index.js        #     Routes & navigation guards
        │
        ├── features/               #   Domain features (vertical slices)
        │   ├── auth/
        │   │   ├── pages/          #     Login, Register
        │   │   ├── services/       #     Auth API calls
        │   │   └── stores/         #     Auth session state (Pinia)
        │   ├── dashboard/
        │   │   └── pages/          #     Dashboard, Profile
        │   ├── users/
        │   │   └── pages/          #     User management (admin)
        │   ├── articles/
        │   │   ├── pages/          #     Article management
        │   │   └── services/       #     Article API calls
        │   └── audit/
        │       └── pages/          #     Audit log viewer (admin)
        │
        ├── shared/                 #   Reusable cross-feature code
        │   ├── components/         #     Button, Card, Navbar, Sidebar
        │   └── layouts/            #     AuthLayout, DashboardLayout
        │
        ├── pages/                  #   Standalone system pages
        │   └── errors/             #     403 Forbidden, 404 Not Found
        │
        └── assets/
            └── styles/
                └── global.css      #   Global design tokens & Tailwind imports
```

### Pemetaan Lapisan (Layer Mapping)

| Lapisan | Lokasi Kode | Tanggung Jawab |
|---------|-------------|----------------|
| Presentation | `frontend/src/features/*/pages`, `shared/components` | Render UI per domain fitur |
| Application | `frontend/src/features/*/services`, `features/auth/stores` | Komunikasi API & state klien |
| Routing | `frontend/src/core/router`, `backend/src/core/routes` | Pemetaan URL ke handler |
| Business Logic | `backend/src/modules/*/controller` | Validasi & orkestrasi use-case |
| Security | `backend/src/core/middleware`, `core/utils/jwt.js` | Autentikasi & otorisasi |
| Persistence | `backend/prisma`, `core/config/database.js` | Akses database & migrasi |

---

## Stack Teknologi

| Komponen | Teknologi | Versi |
|----------|-----------|-------|
| Runtime | Node.js | 18+ |
| API Framework | Express.js | 5.x |
| ORM | Prisma | 7.x |
| Database | MySQL / MariaDB | — |
| UI Framework | Vue 3 (Composition API) | 3.x |
| Build Tool | Vite | 8.x |
| State Management | Pinia | — |
| HTTP Client | Axios | — |
| Styling | Tailwind CSS | v4 |
| Icons | Heroicons | — |

---

## Matriks Hak Akses (RBAC)

| Fitur | Admin | Journalist | User |
|-------|:-----:|:----------:|:----:|
| Login / Logout | ✓ | ✓ | ✓ |
| Baca artikel | ✓ | ✓ | ✓ |
| Kelola artikel sendiri | ✓ | ✓ | — |
| Kelola semua artikel | ✓ | — | — |
| Kelola pengguna (CRUD) | ✓ | — | — |
| Setujui / tangguhkan akun | ✓ | — | — |
| Lihat audit log | ✓ | — | — |

**Catatan status akun:** Registrasi mandiri menghasilkan status `pending`. Hanya akun `active` yang dapat login.

---

## Persiapan Lingkungan

**Dependensi wajib:**

- Node.js v18 atau lebih baru
- MySQL / MariaDB berjalan di port `3306`
- Manajer paket npm

---

## Instalasi & Menjalankan

### Langkah 1 — Clone & install dependensi

```bash
git clone <url-repositori>
cd multibase-login
npm run install-all
```

### Langkah 2 — Konfigurasi environment

Buat file `backend/.env`:

```env
DATABASE_URL="mysql://root:root@localhost:3306/auth-project"
JWT_SECRET="supersecretkey"
PORT=3000
FRONTEND_URL="http://localhost:5173"
```

> Sesuaikan `DATABASE_URL` dengan username, password, dan nama database lokal Anda.

### Langkah 3 — Inisialisasi database

```bash
cd backend
npx prisma migrate deploy
npx prisma db seed
cd ..
```

### Langkah 4 — Jalankan development server

```bash
npm run dev
```

| Layanan | URL |
|---------|-----|
| Frontend (Vite) | http://localhost:5173 |
| Backend API | http://localhost:3000 |
| Health check | http://localhost:3000/ |

---

## Kredensial Pengujian

Data berikut dihasilkan otomatis oleh `prisma db seed`. Password semua akun: **`password123`**

| Role | Email | Kemampuan |
|------|-------|-----------|
| admin | admin@gmail.com | Manajemen penuh sistem |
| journalist | jurnalis@gmail.com | CRUD artikel milik sendiri |
| user | budi@gmail.com | Akses baca konten dasbor |

---

## Endpoint API Utama

| Method | Endpoint | Keterangan |
|--------|----------|------------|
| POST | `/api/auth/register` | Registrasi akun baru |
| POST | `/api/auth/login` | Autentikasi pengguna |
| POST | `/api/auth/refresh` | Perpanjang access token |
| POST | `/api/auth/logout` | Hapus sesi & refresh token |
| GET/POST/PUT/DELETE | `/api/articles` | Operasi artikel |
| GET/POST/PUT/DELETE | `/api/users` | Manajemen pengguna (admin) |
| GET | `/api/audit-logs` | Riwayat aktivitas (admin) |

---

## Lisensi & Konteks Akademik

Dikembangkan sebagai pemenuhan **Tugas Akhir Semester (UAS) Mata Kuliah Pemrograman Web**, Program Studi Informatika.
