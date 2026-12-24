# Peyek Enak — Aplikasi Web UMKM

Aplikasi web pemesanan dan manajemen toko UMKM **Peyek Enak** berbasis Node.js, Express, PostgreSQL, dan EJS. Aplikasi ini mencakup katalog produk dengan pencarian, keranjang belanja, pemesanan langsung, dashboard admin, asisten AI berbasis Google Gemini, serta integrasi notifikasi dan command Telegram Bot.

---

## Fitur Utama

- **Katalog & Pencarian Produk**: Menampilkan daftar produk peyek beserta varian, harga, sisa stok, dan deskripsi, dilengkapi pencarian berdasarkan nama atau varian (`GET /katalog?search=...`).
- **Detail Produk & Review**: Halaman informasi lengkap produk beserta fitur ulasan pembeli.
- **Keranjang Belanja & Pemesanan Langsung**: Mendukung penambahan produk ke keranjang, ubah jumlah, hapus item, checkout banyak produk sekaligus, maupun beli langsung per produk.
- **Manajemen Stok Otomatis**: Memvalidasi jumlah pesanan terhadap sisa stok di database PostgreSQL, menolak pembelian jika melebihi stok, dan otomatis mengurangi stok saat pesanan berhasil dibuat.
- **Dashboard Admin**: Autentikasi admin (login/register dengan `express-session`), CRUD produk, pembaruan stok, pengelolaan status pesanan, dan pembacaan pesan dari pelanggan.
- **Asisten AI Peyek Enak (`/chat`)**: Chatbot berbasis Google Gemini (`gemini-2.5-flash`) yang terhubung ke data produk database dengan *guardrail* konteks, validasi pesan kosong di frontend & backend, penanganan error API key/kuota, serta pencatatan *latency* dan metadata token.
- **Integrasi Telegram Bot (*Long Polling*)**:
  - Notifikasi otomatis ke admin saat ada pesanan baru masuk (melalui beli langsung maupun checkout keranjang).
  - Peringatan otomatis saat stok produk menipis (`<= 3` bungkus) atau habis (`0`).
  - Command bot: `/start` (info bot), `/stok` (cek stok real-time dari PostgreSQL), dan `/pesanan` (5 pesanan terbaru, dibatasi khusus `TELEGRAM_CHAT_ID` admin).
  - Pengiriman notifikasi bersifat *non-blocking* terhadap transaksi sehingga pesanan tetap tersimpan meski Telegram gagal mengirim pesan.
- **Keamanan Aplikasi**:
  - Security headers (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).
  - Cookie session dengan `httpOnly: true` dan `sameSite: 'lax'`.
  - Validasi input server-side (format nama, nomor HP Indonesia, minimal panjang alamat, batas angka bulat positif harga Rp 1 – Rp 100.000.000, stok 0 – 100.000, serta validasi chat kosong).
  - Sanitasi input (`trim()` dan penghapusan tag HTML pada controller produk).
  - Pencegahan XSS menggunakan *auto-escaping* EJS (`<%= %>`) dan penggunaan `.textContent` pada `views/chat.ejs`.
  - Pencegahan SQL Injection menggunakan *Parameterized Query* (`$1, $2, ...`) PostgreSQL (`pg`).

---

## Teknologi & Dependency

| Kategori | Teknologi / Package |
| :--- | :--- |
| Runtime & Framework | Node.js (`v24.15.0`), Express.js |
| Database | PostgreSQL (`pg`) |
| Template Engine & UI | EJS, Tailwind CSS (CDN) |
| Session & Konfigurasi | `express-session`, `dotenv` |
| Integrasi AI | `@google/generative-ai` (`gemini-2.5-flash`) |
| Integrasi Telegram | `node-telegram-bot-api` (`0.66.0`) |
| Pengujian | Vitest, Supertest, Coverage Reporting |

---

## Struktur Folder Project

```text
PAW-Project-PeyekEnak/
├── config/
│   ├── database.js            # Konfigurasi koneksi PostgreSQL (pg)
│   └── gemini.js              # Konfigurasi Google Gemini
├── controllers/
│   ├── AuthController.js      # Autentikasi login/register admin
│   ├── CartController.js      # Logika keranjang belanja & checkout
│   ├── chat.controller.js     # Handler endpoint POST /api/chat
│   ├── OrderController.js     # Pemesanan langsung, validasi & API order
│   ├── ProductController.js   # CRUD produk, pencarian, sanitasi & stok
│   └── WebController.js       # Halaman umum (home, gallery, kontak, dashboard)
├── middlewares/
│   ├── authMiddleware.js      # Proteksi route admin & setAdminLocals
│   ├── logger.js              # Logging request HTTP
│   └── validateChatInput.js   # Validasi input kosong pada POST /api/chat
├── models/
│   ├── AdminModel.js          # Query akun admin
│   ├── MessageModel.js        # Query pesan kontak
│   ├── OrderModel.js          # Query pesanan
│   └── ProductModel.js        # Query produk, pencarian ILIKE & update stok
├── routes/
│   ├── apiRoutes.js           # Endpoint REST API
│   ├── chat.routes.js         # Route POST /api/chat
│   └── webRoutes.js           # Route halaman web EJS
├── services/
│   ├── gemini.service.js      # Integrasi Gemini, konteks DB, guardrail & metrics
│   └── telegram.service.js    # Long polling bot, command & notifikasi Telegram
├── tests/                     # Unit & integration test (Vitest & Supertest)
├── coverage/                  # Laporan code coverage pengujian
├── tugas/                     # Dokumentasi laporan praktikum (Markdown)
├── utils/
│   └── timeFormatter.js       # Helper format waktu
├── views/
│   ├── partials/
│   │   └── navbar.ejs
│   ├── chat.ejs               # Antarmuka Asisten AI
│   ├── dashboard.ejs          # Dashboard Admin
│   ├── detail-produk.ejs      # Detail produk & review
│   ├── form-edit.ejs          # Form edit produk
│   ├── form-pesan.ejs         # Form beli langsung
│   ├── form-tambah.ejs        # Form tambah produk
│   ├── gallery.ejs
│   ├── home.ejs
│   ├── katalog.ejs            # Katalog & form pencarian
│   ├── keranjang.ejs          # Keranjang belanja
│   ├── kontak.ejs
│   ├── login.ejs
│   └── register.ejs
├── .env                       # Konfigurasi environment lokal (tidak di-commit)
├── .gitignore
├── app.js                     # Entry point Express server & inisialisasi Telegram Bot
├── package.json
├── package-lock.json
├── README.md
└── vitest.config.js
```

---

## Persyaratan & Konfigurasi Environment

### Persyaratan
- **Node.js** (diuji pada `v24.15.0`) dan `npm`.
- **PostgreSQL** aktif dengan database yang sesuai konfigurasi di `config/database.js`.
- **API Key Google Gemini** untuk fitur `/chat`.
- **Token Bot & Chat ID Telegram** (dibuat melalui `@BotFather`) untuk fitur notifikasi dan command admin.

### Konfigurasi `.env`
Buat file `.env` di root proyek dan sesuaikan nilainya (jangan mengunggah `.env` ke GitHub):

```env
PORT=3000
SESSION_SECRET=ganti_dengan_secret_yang_aman

# Database PostgreSQL (sesuaikan dengan variabel yang dipakai di config/database.js)

# Integrasi AI Google Gemini
GEMINI_API_KEY=isi_api_key_gemini_anda
# Opsional: set 'true' hanya saat ingin mensimulasikan error kuota habis (HTTP 429)
# SIMULATE_AI_QUOTA_ERROR=false

# Integrasi Telegram Bot
TELEGRAM_BOT_TOKEN=isi_token_dari_botfather
TELEGRAM_CHAT_ID=isi_chat_id_admin_anda
```

---

## Instalasi & Menjalankan Aplikasi

1. **Install dependency**:
   ```bash
   npm install
   ```
   > Catatan: Proyek ini menggunakan `node-telegram-bot-api@0.66.0` agar kompatibel dengan pola `new TelegramBot(...)` dan `bot.onText(...)`. Jika terjadi error `TelegramBot is not a constructor`, jalankan:
   > ```bash
   > npm uninstall node-telegram-bot-api
   > npm install node-telegram-bot-api@0.66.0
   > ```

2. **Jalankan server**:
   ```bash
   node app.js
   ```
   Saat berhasil berjalan, terminal akan menampilkan:
   ```text
   Server berjalan di http://localhost:3000
   [TELEGRAM] Bot aktif menggunakan Long Polling.
   ```

3. **Akses aplikasi di browser**:
   - Aplikasi Web: `http://localhost:3000`
   - Katalog & Pencarian: `http://localhost:3000/katalog`
   - Keranjang Belanja: `http://localhost:3000/keranjang`
   - Asisten AI: `http://localhost:3000/chat`
   - Dashboard Admin: `http://localhost:3000/dashboard`

---

## Endpoint Utama & Cara Penggunaan

### Halaman Web
| Route | Keterangan |
| :--- | :--- |
| `GET /katalog` | Daftar produk peyek (mendukung query `?search=kata_kunci`) |
| `GET /katalog/detail/:id` | Detail produk dan daftar review pembeli |
| `GET /katalog/pesan/:id` | Form pemesanan langsung per produk |
| `GET /katalog/tambah` | Form tambah produk (Admin) |
| `GET /katalog/edit/:id` | Form edit produk (Admin) |
| `POST /katalog/hapus/:id` | Hapus produk (Admin) |
| `GET /keranjang` | Halaman keranjang belanja |
| `POST /keranjang/tambah/:id` | Menambah produk ke keranjang |
| `GET /chat` | Halaman interaksi dengan Asisten AI Peyek Enak |
| `GET /dashboard` | Dashboard pengelolaan produk, stok, dan pesanan (Admin) |

### Endpoint API
- **`POST /api/chat`** — Mengirim pesan ke Asisten AI Gemini.
  - Header: `Content-Type: application/json`
  - Body valid:
    ```json
    {
      "message": "Apa saja varian peyek yang tersedia dan berapa harganya?"
    }
    ```
  - Respons jika kosong (`400 Bad Request`):
    ```json
    {
      "success": false,
      "error": "Chat wajib ada isi pesannya."
    }
    ```
- **`POST /api/orders`** — Membuat pesanan melalui API (digunakan untuk pengujian integrasi).

### Command Telegram Bot
- `/start` — Menampilkan sambutan dan daftar perintah yang tersedia.
- `/stok` — Menampilkan laporan stok seluruh produk secara real-time dari database PostgreSQL.
- `/pesanan` — Menampilkan 5 pesanan terbaru (khusus admin yang cocok dengan `TELEGRAM_CHAT_ID`).

---

## Pengujian Aplikasi

- **Unit & Integration Test (Vitest & Supertest)**:
  Menjalankan pengujian otomatis yang tersedia di folder `tests/` beserta laporan *coverage* di folder `coverage/`.
  ```bash
  npx vitest run
  ```
- **Pengujian Endpoint AI di Postman**:
  Uji `POST http://localhost:3000/api/chat` dengan skenario:
  1. Pesan valid (`200 OK`, mengembalikan `success: true` dan `data.reply`).
  2. Pesan kosong `""` / spasi `"   "` / `{}` (`400 Bad Request`, `"Chat wajib ada isi pesannya."`).
- **Pengujian Keamanan & Integrasi**:
  - Validasi input server-side pada form produk dan pemesanan (termasuk batas maksimal angka).
  - SQL Injection pada kolom pencarian `/katalog` (misal `' OR '1'='1`).
  - XSS pada `/chat` dan `/kontak` (misal `<img src=x onerror=alert('XSS')>`).
  - Error handling AI saat `GEMINI_API_KEY` dikosongkan atau `SIMULATE_AI_QUOTA_ERROR=true`.
  - Ketahanan transaksi saat `TELEGRAM_CHAT_ID` salah (pesanan tetap tersimpan di database).