const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

const initTables = async () => {
    try { await pool.query(`
    ALTER TABLE products ADD COLUMN IF NOT EXISTS stok INT NOT NULL DEFAULT 10;
    `);
        await pool.query(`
            CREATE TABLE IF NOT EXISTS admins (
                id SERIAL PRIMARY KEY,
                nama VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS orders (
                id SERIAL PRIMARY KEY,
                product_id INT REFERENCES products(id) ON DELETE SET NULL,
                nama_produk VARCHAR(100) NOT NULL,
                varian VARCHAR(100) NOT NULL,
                harga_satuan INT NOT NULL,
                jumlah INT NOT NULL CHECK (jumlah > 0),
                total_harga INT NOT NULL,
                nama_pembeli VARCHAR(100) NOT NULL,
                kontak_pembeli VARCHAR(50) NOT NULL,
                alamat TEXT NOT NULL,
                catatan TEXT,
                status VARCHAR(30) DEFAULT 'Baru',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS messages (
                id SERIAL PRIMARY KEY,
                nama VARCHAR(100) NOT NULL,
                kontak VARCHAR(100) NOT NULL,
                pesan TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('Berhasil terhubung ke database PostgreSQL & semua tabel siap');
    } catch (err) {
        console.error('Gagal inisialisasi tabel PostgreSQL:', err.message);
    }
};

initTables();
module.exports = pool;