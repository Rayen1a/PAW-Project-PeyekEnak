const db = require('../config/database');

exports.getAllOrders = async () => {
    const result = await db.query('SELECT * FROM orders ORDER BY created_at DESC');
    return result.rows;
};

exports.createOrder = async (data) => {
    const { product_id, nama_produk, varian, harga_satuan, jumlah, total_harga, nama_pembeli, kontak_pembeli, alamat, catatan } = data;
    const result = await db.query(
        `INSERT INTO orders (product_id, nama_produk, varian, harga_satuan, jumlah, total_harga, nama_pembeli, kontak_pembeli, alamat, catatan)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
        [product_id, nama_produk, varian, harga_satuan, jumlah, total_harga, nama_pembeli, kontak_pembeli, alamat, catatan || '-']
    );
    return result.rows[0];
};

exports.updateOrderStatus = async (id, status) => {
    const result = await db.query(
        'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
        [status, id]
    );
    return result.rows[0];
};

exports.deleteOrder = async (id) => {
    await db.query('DELETE FROM orders WHERE id = $1', [id]);
};