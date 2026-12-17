const ProductModel = require('../models/ProductModel');
const OrderModel = require('../models/OrderModel');
const { sendOrderNotification, sendLowStockNotification } = require('../services/telegram.service');

// Fungsi murni untuk Unit Testing (perhitungan total transaksi)
function calculateOrderTotal(hargaSatuan, jumlah) {
    const harga = Number(hargaSatuan);
    const qty = Number(jumlah);
    if (isNaN(harga) || isNaN(qty) || harga <= 0 || qty <= 0) return 0;
    return harga * qty;
}

// Fungsi murni untuk Unit Testing (validasi ketat nama, no telp, alamat, jumlah)
function validateOrderInput({ nama_pembeli, kontak_pembeli, alamat, jumlah }) {
    if (!nama_pembeli || !nama_pembeli.trim()) {
        return 'Nama pembeli wajib diisi.';
    }
    if (!/^[a-zA-Z\s.'-]+$/.test(nama_pembeli.trim())) {
        return 'Nama pembeli wajib menggunakan huruf (tidak boleh mengandung angka atau simbol aneh).';
    }

    if (!kontak_pembeli || !kontak_pembeli.trim()) {
        return 'Nomor WhatsApp / Telepon wajib diisi.';
    }
    if (!/^(08|628|\+628)[0-9]{8,11}$/.test(kontak_pembeli.trim())) {
        return 'Nomor telepon wajib berupa angka format Indonesia yang valid (contoh: 081234567890 atau 6281234567890).';
    }

    if (!alamat || alamat.trim().length < 8) {
        return 'Alamat pengiriman wajib diisi lengkap (minimal 8 karakter).';
    }

    const qty = Number(jumlah);
    if (isNaN(qty) || !Number.isInteger(qty) || qty < 1) {
        return 'Jumlah pesanan wajib angka bulat minimal 1 bungkus.';
    }
    return null;
}

// Tampilkan Form Pemesanan Produk (US-02 / F-02)
exports.showOrderForm = async (req, res) => {
    const product = await ProductModel.getProductById(req.params.id);
    if (!product) return res.redirect('/katalog');
    res.render('form-pesan', { product, error: null, success: null });
};

// Proses Simpan Pesanan (Beli Langsung) + Pengurangan Inventory + Notifikasi Telegram
exports.prosesOrder = async (req, res) => {
    const product = await ProductModel.getProductById(req.params.id);
    if (!product) return res.redirect('/katalog');

    const validationError = validateOrderInput(req.body);
    if (validationError) {
        return res.render('form-pesan', { product, error: validationError, success: null });
    }

    const jumlah = parseInt(req.body.jumlah, 10);
    const stokTersedia = Number(product.stok ?? 0);

    // Validasi jika jumlah beli melebihi stok tersedia
    if (stokTersedia <= 0) {
        return res.render('form-pesan', {
            product,
            error: 'Maaf, stok produk ini sudah habis.',
            success: null
        });
    }
    if (jumlah > stokTersedia) {
        return res.render('form-pesan', {
            product,
            error: `Jumlah pesanan (${jumlah} bks) melebihi stok yang tersedia! Sisa stok saat ini: ${stokTersedia} bungkus.`,
            success: null
        });
    }

    const total_harga = calculateOrderTotal(product.harga, jumlah);

    const order = await OrderModel.createOrder({
        product_id: product.id,
        nama_produk: product.nama,
        varian: product.varian,
        harga_satuan: product.harga,
        jumlah,
        total_harga,
        nama_pembeli: req.body.nama_pembeli.trim(),
        kontak_pembeli: req.body.kontak_pembeli.trim(),
        alamat: req.body.alamat.trim(),
        catatan: req.body.catatan ? req.body.catatan.trim() : '-'
    });

    // Kurangi stok di database PostgreSQL
    const updatedProduct = await ProductModel.kurangiStok(product.id, jumlah);

    // Kirim notifikasi Telegram ke admin (aman / tidak menggagalkan transaksi jika Telegram error)
    await sendOrderNotification(order);
    if (updatedProduct) {
        await sendLowStockNotification(updatedProduct);
    }

    res.render('form-pesan', {
        product: updatedProduct || product,
        error: null,
        success: `Pesanan berhasil dikirim! Total: Rp. ${total_harga.toLocaleString('id-ID')} (Order #${order.id}). Sisa stok sekarang: ${updatedProduct ? updatedProduct.stok : stokTersedia - jumlah} bungkus.`
    });
};

// API Endpoint Order untuk Integration Testing (/api/orders)
exports.apiCreateOrder = async (req, res) => {
    try {
        const validationError = validateOrderInput(req.body);
        if (validationError) return res.status(400).json({ error: validationError });

        const product = await ProductModel.getProductById(req.body.product_id);
        if (!product) return res.status(404).json({ error: 'Produk tidak ditemukan.' });

        const jumlah = parseInt(req.body.jumlah, 10);
        const stokTersedia = Number(product.stok ?? 0);
        if (jumlah > stokTersedia) {
            return res.status(400).json({ error: `Jumlah pesanan melebihi stok tersedia (${stokTersedia} bungkus).` });
        }

        const total_harga = calculateOrderTotal(product.harga, jumlah);

        const order = await OrderModel.createOrder({
            product_id: product.id,
            nama_produk: product.nama,
            varian: product.varian,
            harga_satuan: product.harga,
            jumlah,
            total_harga,
            nama_pembeli: req.body.nama_pembeli.trim(),
            kontak_pembeli: req.body.kontak_pembeli.trim(),
            alamat: req.body.alamat.trim(),
            catatan: req.body.catatan || '-'
        });

        await ProductModel.kurangiStok(product.id, jumlah);

        res.status(201).json({ status: 'success', data: order });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateStatusOrder = async (req, res) => {
    await OrderModel.updateOrderStatus(req.params.id, req.body.status);
    res.redirect('/dashboard');
};

exports.hapusOrder = async (req, res) => {
    await OrderModel.deleteOrder(req.params.id);
    res.redirect('/dashboard');
};

exports.calculateOrderTotal = calculateOrderTotal;
exports.validateOrderInput = validateOrderInput;