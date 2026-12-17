const ProductModel = require('../models/ProductModel');
const OrderModel = require('../models/OrderModel');
const { validateOrderInput } = require('./OrderController');
const { sendOrderNotification, sendLowStockNotification } = require('../services/telegram.service');

function calculateCartGrandTotal(cart) {
    if (!Array.isArray(cart) || cart.length === 0) return 0;
    return cart.reduce((total, item) => {
        const harga = Number(item.harga) || 0;
        const qty = Number(item.jumlah) || 0;
        return total + (harga > 0 && qty > 0 ? harga * qty : 0);
    }, 0);
}

exports.showCart = (req, res) => {
    const cart = req.session.cart || [];
    const grandTotal = calculateCartGrandTotal(cart);
    const error = req.session.cartError || null;
    delete req.session.cartError;
    res.render('keranjang', { cart, grandTotal, error, success: null });
};

exports.addToCart = async (req, res) => {
    const product = await ProductModel.getProductById(req.params.id);
    if (!product) return res.redirect('/katalog');

    const stokTersedia = Number(product.stok ?? 0);
    if (stokTersedia <= 0) {
        req.session.cartError = `Stok "${product.nama}" sedang habis.`;
        return res.redirect('/keranjang');
    }

    if (!req.session.cart) req.session.cart = [];

    const existingIndex = req.session.cart.findIndex(item => item.product_id === product.id);
    if (existingIndex > -1) {
        if (req.session.cart[existingIndex].jumlah + 1 > stokTersedia) {
            req.session.cartError = `Tidak bisa menambah "${product.nama}" lagi. Maksimal sesuai stok tersedia (${stokTersedia} bungkus).`;
            return res.redirect('/keranjang');
        }
        req.session.cart[existingIndex].jumlah += 1;
    } else {
        req.session.cart.push({
            product_id: product.id,
            nama: product.nama,
            varian: product.varian,
            harga: Number(product.harga),
            jumlah: 1
        });
    }

    res.redirect('/keranjang');
};

exports.updateCartQty = async (req, res) => {
    const productId = parseInt(req.params.id, 10);
    const jumlah = parseInt(req.body.jumlah, 10);

    if (req.session.cart) {
        const item = req.session.cart.find(i => i.product_id === productId);
        const product = await ProductModel.getProductById(productId);
        const stokTersedia = Number(product ? product.stok : 0);

        if (item && jumlah >= 1) {
            if (jumlah > stokTersedia) {
                req.session.cartError = `Jumlah "${item.nama}" (${jumlah} bks) melebihi stok tersedia (${stokTersedia} bungkus).`;
            } else {
                item.jumlah = jumlah;
            }
        }
    }
    res.redirect('/keranjang');
};

exports.removeFromCart = (req, res) => {
    const productId = parseInt(req.params.id, 10);
    if (req.session.cart) {
        req.session.cart = req.session.cart.filter(i => i.product_id !== productId);
    }
    res.redirect('/keranjang');
};

exports.checkoutCart = async (req, res) => {
    const cart = req.session.cart || [];
    const grandTotal = calculateCartGrandTotal(cart);

    if (cart.length === 0) {
        return res.render('keranjang', {
            cart: [],
            grandTotal: 0,
            error: 'Keranjang masih kosong. Silakan pilih produk di katalog terlebih dahulu.',
            success: null
        });
    }

    // 1. Validasi data pembeli (Nama wajib huruf, No HP wajib angka, Alamat lengkap)
    const validationError = validateOrderInput({ ...req.body, jumlah: 1 });
    if (validationError) {
        return res.render('keranjang', { cart, grandTotal, error: validationError, success: null });
    }

    // 2. Validasi ketersediaan stok untuk SEMUA item di keranjang sebelum diproses
    for (const item of cart) {
        const dbProduct = await ProductModel.getProductById(item.product_id);
        const stokTersedia = Number(dbProduct ? dbProduct.stok : 0);
        if (!dbProduct || item.jumlah > stokTersedia) {
            return res.render('keranjang', {
                cart,
                grandTotal,
                error: `Pesanan gagal: Jumlah "${item.nama}" (${item.jumlah} bks) melebihi stok tersedia (${stokTersedia} bungkus).`,
                success: null
            });
        }
    }

    // 3. Simpan order, kurangi stok, & kirim notifikasi Telegram untuk masing-masing produk
    for (const item of cart) {
        const order = await OrderModel.createOrder({
            product_id: item.product_id,
            nama_produk: item.nama,
            varian: item.varian,
            harga_satuan: item.harga,
            jumlah: item.jumlah,
            total_harga: item.harga * item.jumlah,
            nama_pembeli: req.body.nama_pembeli.trim(),
            kontak_pembeli: req.body.kontak_pembeli.trim(),
            alamat: req.body.alamat.trim(),
            catatan: req.body.catatan ? req.body.catatan.trim() : '-'
        });

        const updatedProduct = await ProductModel.kurangiStok(item.product_id, item.jumlah);

        // Kirim notifikasi Telegram (tidak menggagalkan transaksi jika Telegram bermasalah)
        await sendOrderNotification(order);
        if (updatedProduct) {
            await sendLowStockNotification(updatedProduct);
        }
    }

    req.session.cart = [];
    res.render('keranjang', {
        cart: [],
        grandTotal: 0,
        error: null,
        success: `Checkout berhasil! Total belanja Rp. ${grandTotal.toLocaleString('id-ID')} telah dikirim ke pemilik UMKM dan stok produk otomatis diperbarui.`
    });
};

exports.calculateCartGrandTotal = calculateCartGrandTotal;