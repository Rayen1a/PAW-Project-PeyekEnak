const db = require('../config/database');

exports.getAllMessages = async () => {
    const result = await db.query('SELECT * FROM messages ORDER BY created_at DESC');
    return result.rows;
};

exports.createMessage = async ({ nama, kontak, pesan }) => {
    const result = await db.query(
        'INSERT INTO messages (nama, kontak, pesan) VALUES ($1, $2, $3) RETURNING *',
        [nama.trim(), kontak.trim(), pesan.trim()]
    );
    return result.rows[0];
};

exports.deleteMessage = async (id) => {
    await db.query('DELETE FROM messages WHERE id = $1', [id]);
};