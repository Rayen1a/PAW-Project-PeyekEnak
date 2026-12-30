# Peyek Enak — Aplikasi Web UMKM

Aplikasi web pemesanan dan manajemen toko UMKM **Peyek Enak** berbasis Node.js, Express, PostgreSQL, dan EJS. Aplikasi ini mencakup katalog produk dengan pencarian dan filter instan, keranjang belanja, pemesanan langsung, dashboard admin, asisten AI berbasis Google Gemini, integrasi notifikasi dan command Telegram Bot, serta sistem animasi *motion design* modern untuk pengalaman pengguna yang halus dan responsif.

---

## Fitur Utama

- **Beranda Interaktif (`Hero Split + Interactive Card Stack`)**: Tampilan hero modern dengan tumpukan kartu produk berbasis *spring physics* yang bisa digeser secara manual maupun otomatis.
- **Katalog, Pencarian & Filter Instan**: Menampilkan daftar produk peyek beserta varian, harga, sisa stok, dan deskripsi, dilengkapi:
  - Pencarian server-side berdasarkan nama atau varian (`GET /katalog?search=...`).
  - **Sticky Header** dengan chip filter cepat (Semua, Stok Tersedia, per varian) menggunakan animasi layout View Transitions API.
- **Detail Produk, Review & Shared Element Transition**: Halaman informasi lengkap produk beserta fitur ulasan pembeli dengan transisi elemen mulus (`view-transition-name`) dari kartu katalog ke halaman detail.
- **Keranjang Belanja & Pemesanan Langsung**: Mendukung penambahan produk ke keranjang, ubah jumlah, hapus item, checkout banyak produk sekaligus, maupun beli langsung per produk.
- **Manajemen Stok Otomatis**: Memvalidasi jumlah pesanan terhadap sisa stok di database PostgreSQL, menolak pembelian jika melebihi stok, dan otomatis mengurangi stok saat pesanan berhasil dibuat.
- **Dashboard Admin**: Autentikasi admin (login/register dengan `express-session`), CRUD produk, pembaruan stok, peringatan stok menipis/habis, pengelolaan status pesanan, dan pembacaan pesan dari pelanggan.
- **Sistem Motion Design & Micro-Interactions**:
  - Custom CSS `public/css/motion.css` (*spring physics*, *stagger* 40ms, `@view-transition` lintas halaman, dan *button morphing*).
  - Controller JS `public/js/motion.js` (*global skeleton loading overlay* dengan jeda 280ms untuk navigasi internal serta helper state tombol Normal → Loading → Sukses).
  - Seluruh 13 halaman EJS (`home`, `katalog`, `detail-produk`, `gallery`, `keranjang`, `form-pesan`, `chat`, `kontak`, `login`, `register`, `dashboard`, `form-edit`, dan `form-tambah`) terintegrasi penuh dengan sistem animasi ini.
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
| Template Engine & UI | EJS, Tailwind CSS (CDN), Custom `motion.css` & `motion.js` |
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
├── public/
│   ├── css/
│   │   └── motion.css         # Sistem animasi (spring, stagger, view transitions, button morph)
│   └── js/
│       └── motion.js          # Global skeleton loading & controller button morph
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
│   │   └── navbar.ejs         # Navigasi dinamis & pemuatan global motion.js
│   ├── chat.ejs               # Antarmuka Asisten AI
│   ├── dashboard.ejs          # Dashboard Admin
│   ├── detail-produk.ejs      # Detail produk, review & target shared element transition
│   ├── form-edit.ejs          # Form edit produk
│   ├── form-pesan.ejs         # Form beli langsung
│   ├── form-tambah.ejs        # Form tambah produk
│   ├── gallery.ejs            # Galeri produk unggulan
│   ├── home.ejs               # Hero Split & Interactive Card Stack
│   ├── katalog.ejs            # Katalog, sticky header, pencarian & filter instan
│   ├── keranjang.ejs          # Keranjang belanja
│   ├── kontak.ejs             # Form kontak kami
│   ├── login.ejs              # Login admin
│   └── register.ejs           # Registrasi admin
├── .env                       # Konfigurasi environment lokal (tidak di-commit)
├── .gitignore
├── app.js                     # Entry point Express server & inisialisasi Telegram Bot
├── package.json
├── package-lock.json
├── README.md
└── vitest.config.js