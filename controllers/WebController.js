const ProductModel = require('../models/ProductModel');
const OrderModel = require('../models/OrderModel');
const MessageModel = require('../models/MessageModel');

// Validasi Kontak: No HP kode negara Indonesia (+62/62, 12-13 digit) ATAU email @gmail.com
function isValidKontakIndonesia(kontak) {
    if (!kontak || typeof kontak !== 'string') return false;
    const trimmed = kontak.trim();
    const indoPhoneRegex = /^(\+62|62)8[1-9][0-9]{8,9}$/;
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
    return indoPhoneRegex.test(trimmed) || gmailRegex.test(trimmed);
}

function validateContactInput({ nama, kontak, pesan }) {
    if (!nama || !nama.trim()) return 'Nama wajib diisi.';
    if (!kontak || !kontak.trim()) return 'Nomor HP atau Email wajib diisi.';
    if (!isValidKontakIndonesia(kontak)) {
        return 'Kontak harus berupa No. HP Indonesia berawalan +62 atau 62 (12-13 digit, contoh: 6281234567890) atau email @gmail.com aktif.';
    }
    if (!pesan || !pesan.trim()) return 'Pesan / kritik / saran wajib diisi.';
    return null;
}

// Fungsi murni untuk Unit Testing: menyaring produk dengan stok menipis (<= batas) atau habis
function getLowStockProducts(products, threshold = 3) {
    if (!Array.isArray(products)) return [];
    return products.filter(p => Number(p.stok ?? 0) <= threshold);
}

exports.showHome = (req, res) => {
    res.render('home', { title: 'Peyek Enak - Beranda' });
};

exports.showGallery = (req, res) => {
    const unggulan = [
        { nama: 'Peyek Kacang Tanah Original', ket: 'Best seller dengan kacang tanah pilihan dan daun jeruk segar.', harga: 'Rp. 15.000' },
        { nama: 'Peyek Teri Medan Pedas', ket: 'Perpaduan teri medan renyah dengan bumbu cabai rawit gurih.', harga: 'Rp. 17.000' },
        { nama: 'Peyek Udang Rebon', ket: 'Aroma rebon khas pesisir, gurih dan tidak berminyak.', harga: 'Rp. 16.000' },
        { nama: 'Peyek Kacang Hijau', ket: 'Tekstur renyah ringan dengan taburan kacang hijau utuh.', harga: 'Rp. 15.000' },
        { nama: 'Peyek Bayam Krispi', ket: 'Camilan sehat dari daun bayam segar berbalut tepung rempah.', harga: 'Rp. 12.000' },
        { nama: 'Peyek Kedelai Hitam', ket: 'Cita rasa klasik rumahan yang gurih dan tahan lama.', harga: 'Rp. 15.000' }
    ];
    res.render('gallery', { title: 'Peyek Enak - Gallery', unggulan });
};

exports.showKontak = (req, res) => {
    res.render('kontak', { error: null, success: null });
};

exports.prosesKontak = async (req, res) => {
    const error = validateContactInput(req.body);
    if (error) return res.render('kontak', { error, success: null });

    await MessageModel.createMessage(req.body);
    res.render('kontak', { error: null, success: 'Pesan terkirim! Terima kasih atas masukan Anda.' });
};

exports.showDashboard = async (req, res) => {
    const products = await ProductModel.getAllProducts();
    const orders = await OrderModel.getAllOrders();
    const messages = await MessageModel.getAllMessages();
    const lowStockProducts = getLowStockProducts(products, 3);

    res.render('dashboard', { products, orders, messages, lowStockProducts });
};

exports.hapusPesan = async (req, res) => {
    await MessageModel.deleteMessage(req.params.id);
    res.redirect('/dashboard');
};

exports.getLowStockProducts = getLowStockProducts;
exports.isValidKontakIndonesia = isValidKontakIndonesia;
exports.validateContactInput = validateContactInput;