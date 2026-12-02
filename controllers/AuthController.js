const bcrypt = require('bcryptjs');
const AdminModel = require('../models/AdminModel');

function validateAuthInput({ nama, email, password }, isRegister = false) {
    if (isRegister && (!nama || !nama.trim())) return 'Nama UMKM / Admin wajib diisi.';
    if (!email || !/^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(email.trim())) {
        return 'Email admin wajib menggunakan alamat @gmail.com yang valid.';
    }
    if (!password || password.length < 6) {
        return 'Password minimal 6 karakter.';
    }
    return null;
}

exports.showLogin = (req, res) => {
    if (req.session.admin) return res.redirect('/dashboard');
    res.render('login', { error: null, success: null });
};

exports.showRegister = (req, res) => {
    if (req.session.admin) return res.redirect('/dashboard');
    res.render('register', { error: null });
};

exports.prosesRegister = async (req, res) => {
    const error = validateAuthInput(req.body, true);
    if (error) return res.render('register', { error });

    const existing = await AdminModel.findByEmail(req.body.email.trim().toLowerCase());
    if (existing) {
        return res.render('register', { error: 'Email sudah terdaftar sebagai admin.' });
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    await AdminModel.createAdmin({
        nama: req.body.nama.trim(),
        email: req.body.email.trim().toLowerCase(),
        password: hashedPassword
    });

    res.render('login', { error: null, success: 'Registrasi berhasil! Silakan login sebagai UMKM Admin.' });
};

exports.prosesLogin = async (req, res) => {
    const error = validateAuthInput(req.body, false);
    if (error) return res.render('login', { error, success: null });

    const admin = await AdminModel.findByEmail(req.body.email.trim().toLowerCase());
    if (!admin) {
        return res.render('login', { error: 'Email atau password salah.', success: null });
    }

    const isMatch = await bcrypt.compare(req.body.password, admin.password);
    if (!isMatch) {
        return res.render('login', { error: 'Email atau password salah.', success: null });
    }

    req.session.admin = { id: admin.id, nama: admin.nama, email: admin.email };
    res.redirect('/dashboard');
};

exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
};

// API Login untuk Integration Testing (/api/auth/login)
exports.apiLogin = async (req, res) => {
    const error = validateAuthInput(req.body, false);
    if (error) return res.status(400).json({ error });

    const admin = await AdminModel.findByEmail(req.body.email.trim().toLowerCase());
    if (!admin || !(await bcrypt.compare(req.body.password, admin.password))) {
        return res.status(401).json({ error: 'Email atau password tidak valid.' });
    }

    res.status(200).json({
        status: 'success',
        data: { id: admin.id, nama: admin.nama, email: admin.email }
    });
};

exports.validateAuthInput = validateAuthInput;