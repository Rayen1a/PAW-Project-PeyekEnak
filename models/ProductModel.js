const db = require('../config/database');

exports.getAllProducts = async () => {
    const result = await db.query('SELECT * FROM products ORDER BY id ASC');
    return result.rows;
};

exports.searchProducts = async (keyword) => {
    const result = await db.query(
        'SELECT * FROM products WHERE nama ILIKE $1 OR varian ILIKE $1 ORDER BY id ASC',
        [`%${keyword}%`]
    );
    return result.rows;
};

exports.getProductById = async (id) => {
    const result = await db.query('SELECT * FROM products WHERE id = $1', [id]);
    return result.rows[0];
};

exports.createProduct = async ({ nama, varian, harga, deskripsi, stok }) => {
    const result = await db.query(
        'INSERT INTO products (nama, varian, harga, deskripsi, stok) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [nama, varian, harga, deskripsi, stok ?? 0]
    );
    return result.rows[0];
};

exports.updateProduct = async (id, { nama, varian, harga, deskripsi, stok }) => {
    const result = await db.query(
        'UPDATE products SET nama = $1, varian = $2, harga = $3, deskripsi = $4, stok = $5 WHERE id = $6 RETURNING *',
        [nama, varian, harga, deskripsi, stok ?? 0, id]
    );
    return result.rows[0];
};

exports.updateStok = async (id, stok) => {
    const result = await db.query(
        'UPDATE products SET stok = $1 WHERE id = $2 RETURNING *',
        [stok, id]
    );
    return result.rows[0];
};

exports.kurangiStok = async (id, jumlah) => {
    const qty = Number(jumlah);
    const result = await db.query(
        'UPDATE products SET stok = GREATEST(COALESCE(stok, 0) - $1, 0) WHERE id = $2 RETURNING *',
        [qty, id]
    );
    return result.rows[0];
};

exports.getReviewsByProductId = async (productId) => {
    const result = await db.query(
        'SELECT * FROM reviews WHERE product_id = $1 ORDER BY id DESC',
        [productId]
    );
    return result.rows;
};

exports.addReview = async (productId, { nama, rating, komentar }) => {
    const result = await db.query(
        'INSERT INTO reviews (product_id, nama, rating, komentar) VALUES ($1, $2, $3, $4) RETURNING *',
        [productId, nama, Number(rating) || 5, komentar]
    );
    return result.rows[0];
};

exports.deleteProduct = async (id) => {
    await db.query('DELETE FROM products WHERE id = $1', [id]);
};