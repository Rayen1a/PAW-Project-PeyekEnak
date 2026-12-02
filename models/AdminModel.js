const db = require('../config/database');

exports.findByEmail = async (email) => {
    const result = await db.query('SELECT * FROM admins WHERE email = $1', [email]);
    return result.rows[0];
};

exports.createAdmin = async ({ nama, email, password }) => {
    const result = await db.query(
        'INSERT INTO admins (nama, email, password) VALUES ($1, $2, $3) RETURNING id, nama, email',
        [nama, email, password]
    );
    return result.rows[0];
};