const ProductModel = require('../models/ProductModel');

// Sanitasi Input: hapus spasi awal/akhir dan bersihkan tag HTML berbahaya
function sanitizeText(input) {
    if (typeof input !== 'string') return '';
    return input.trim().replace(/<[^>]*>/g, '');
}

// Helper validasi harga (bilangan bulat positif Rp 1 s.d. Rp 100.000.000)
function isValidHarga(harga) {
    const num = Number(harga);
    return !isNaN(num) && Number.isInteger(num) && num > 0 && num <= 100000000;
}

// Fungsi murni untuk Unit Testing: validasi stok (0 s.d. 100.000)
function isValidStok(stok) {
    const num = Number(stok);
    return !isNaN(num) && Number.isInteger(num) && num >= 0 && num <= 100000;
}

// ================= API ENDPOINTS (CRUD) ================= //
exports.apiGetAll = async (req, res) => {
    try {
        const products = await ProductModel.getAllProducts();
        res.json({ status: "success", data: products });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.apiGetById = async (req, res) => {
    try {
        const product = await ProductModel.getProductById(req.params.id);
        res.json({ status: "success", data: product });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.apiCreate = async (req, res) => {
    try {
        const nama = sanitizeText(req.body.nama);
        const varian = sanitizeText(req.body.varian);
        const deskripsi = sanitizeText(req.body.deskripsi);
        const harga = Number(req.body.harga);
        const stok = Number(req.body.stok ?? 0);

        if (!nama || !varian) {
            return res.status(400).json({ error: "Nama dan varian produk wajib diisi." });
        }
        if (!isValidHarga(harga)) {
            return res.status(400).json({ error: "Harga harus berupa angka bulat positif (1 - 100.000.000)." });
        }
        if (!isValidStok(stok)) {
            return res.status(400).json({ error: "Stok harus berupa angka bulat (0 - 100.000)." });
        }

        const newProduct = await ProductModel.createProduct({ nama, varian, harga, deskripsi, stok });
        res.status(201).json({ status: "success", data: newProduct });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.apiUpdate = async (req, res) => {
    try {
        const nama = sanitizeText(req.body.nama);
        const varian = sanitizeText(req.body.varian);
        const deskripsi = sanitizeText(req.body.deskripsi);
        const harga = Number(req.body.harga);
        const stok = Number(req.body.stok ?? 0);

        if (!nama || !varian) {
            return res.status(400).json({ error: "Nama dan varian produk wajib diisi." });
        }
        if (!isValidHarga(harga)) {
            return res.status(400).json({ error: "Harga harus berupa angka bulat positif (1 - 100.000.000)." });
        }
        if (!isValidStok(stok)) {
            return res.status(400).json({ error: "Stok harus berupa angka bulat (0 - 100.000)." });
        }

        const updated = await ProductModel.updateProduct(req.params.id, { nama, varian, harga, deskripsi, stok });
        res.json({ status: "success", data: updated });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.apiDelete = async (req, res) => {
    try {
        await ProductModel.deleteProduct(req.params.id);
        res.json({ status: "success", message: "Data berhasil dihapus" });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// ================= WEB VIEWS (FRONTEND) ================= //
exports.showKatalog = async (req, res) => {
    const search = req.query.search ? sanitizeText(req.query.search) : '';
    const products = search
        ? await ProductModel.searchProducts(search)
        : await ProductModel.getAllProducts();
    res.render('katalog', { products, search });
};

// 1. Tambah Produk
exports.formTambah = (req, res) => res.render('form-tambah', { error: null });

exports.prosesTambah = async (req, res) => {
    const nama = sanitizeText(req.body.nama);
    const varian = sanitizeText(req.body.varian);
    const deskripsi = sanitizeText(req.body.deskripsi);
    const harga = Number(req.body.harga);
    const stok = Number(req.body.stok ?? 0);

    if (!nama || !varian) {
        return res.render('form-tambah', { error: "Nama produk dan varian wajib diisi (tidak boleh kosong/spasi saja)." });
    }
    if (!isValidHarga(harga)) {
        return res.render('form-tambah', { error: "Harga tidak valid! Masukkan angka bulat Rp 1 - Rp 100.000.000." });
    }
    if (!isValidStok(stok)) {
        return res.render('form-tambah', { error: "Stok tidak valid! Masukkan angka bulat 0 - 100.000." });
    }

    await ProductModel.createProduct({ nama, varian, harga, deskripsi, stok });
    res.redirect('/katalog');
};

// 2. Edit / Update Produk
exports.formEdit = async (req, res) => {
    const product = await ProductModel.getProductById(req.params.id);
    if (!product) return res.redirect('/katalog');
    res.render('form-edit', { product, error: null });
};

exports.prosesEdit = async (req, res) => {
    const product = await ProductModel.getProductById(req.params.id);
    const nama = sanitizeText(req.body.nama);
    const varian = sanitizeText(req.body.varian);
    const deskripsi = sanitizeText(req.body.deskripsi);
    const harga = Number(req.body.harga);
    const stok = Number(req.body.stok ?? 0);

    if (!nama || !varian) {
        return res.render('form-edit', { product, error: "Nama produk dan varian wajib diisi (tidak boleh kosong/spasi saja)." });
    }
    if (!isValidHarga(harga)) {
        return res.render('form-edit', { product, error: "Harga tidak valid! Masukkan angka bulat Rp 1 - Rp 100.000.000." });
    }
    if (!isValidStok(stok)) {
        return res.render('form-edit', { product, error: "Stok tidak valid! Masukkan angka bulat 0 - 100.000." });
    }

    await ProductModel.updateProduct(req.params.id, { nama, varian, harga, deskripsi, stok });
    res.redirect('/katalog');
};

// 3. Hapus Produk
exports.prosesHapus = async (req, res) => {
    await ProductModel.deleteProduct(req.params.id);
    res.redirect('/katalog');
};

// 4. Detail Produk & Review Pembeli
exports.showDetailProduk = async (req, res) => {
    const product = await ProductModel.getProductById(req.params.id);
    if (!product) return res.redirect('/katalog');
    const reviews = await ProductModel.getReviewsByProductId(req.params.id);
    res.render('detail-produk', { product, reviews });
};

exports.prosesTambahReview = async (req, res) => {
    const nama = sanitizeText(req.body.nama);
    const komentar = sanitizeText(req.body.komentar);
    await ProductModel.addReview(req.params.id, { ...req.body, nama, komentar });
    res.redirect(`/katalog/detail/${req.params.id}`);
};

// 5. Update Stok Produk (Admin)
exports.prosesUpdateStok = async (req, res) => {
    const stokBaru = Number(req.body.stok);
    if (isValidStok(stokBaru)) {
        await ProductModel.updateStok(req.params.id, stokBaru);
    }
    res.redirect('/dashboard');
};

exports.sanitizeText = sanitizeText;
exports.isValidHarga = isValidHarga;
exports.isValidStok = isValidStok;