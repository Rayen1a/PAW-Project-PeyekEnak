const express = require('express');
const router = express.Router();
const WebController = require('../controllers/WebController');
const ProductController = require('../controllers/ProductController');
const OrderController = require('../controllers/OrderController');
const AuthController = require('../controllers/AuthController');
const { requireAdmin } = require('../middlewares/authMiddleware');
const CartController = require('../controllers/CartController');

// Halaman Publik (Pelanggan)
router.get('/', WebController.showHome);
router.get('/gallery', WebController.showGallery);
router.get('/kontak', WebController.showKontak);
router.post('/kontak', WebController.prosesKontak);
router.get('/katalog', ProductController.showKatalog);
router.get('/katalog/detail/:id', ProductController.showDetailProduk);
router.post('/katalog/detail/:id/review', ProductController.prosesTambahReview);
router.get('/katalog/pesan/:id', OrderController.showOrderForm);
router.post('/katalog/pesan/:id', OrderController.prosesOrder);
router.get('/chat', (req, res) => res.render('chat'));

// Autentikasi UMKM Admin
router.get('/login', AuthController.showLogin);
router.post('/login', AuthController.prosesLogin);
router.get('/register', AuthController.showRegister);
router.post('/register', AuthController.prosesRegister);
router.get('/logout', AuthController.logout);

// CRUD Khusus UMKM Admin (Wajib Login)
router.get('/dashboard', requireAdmin, WebController.showDashboard);
router.get('/katalog/tambah', requireAdmin, ProductController.formTambah);
router.post('/katalog/tambah', requireAdmin, ProductController.prosesTambah);
router.get('/katalog/edit/:id', requireAdmin, ProductController.formEdit);
router.post('/katalog/edit/:id', requireAdmin, ProductController.prosesEdit);
router.post('/katalog/hapus/:id', requireAdmin, ProductController.prosesHapus);
router.post('/dashboard/order/:id/status', requireAdmin, OrderController.updateStatusOrder);
router.post('/dashboard/order/:id/hapus', requireAdmin, OrderController.hapusOrder);
router.post('/dashboard/pesan/:id/hapus', requireAdmin, WebController.hapusPesan);
router.post('/dashboard/produk/:id/stok', requireAdmin, ProductController.prosesUpdateStok);

// Fitur Keranjang Belanja Pelanggan
router.get('/keranjang', CartController.showCart);
router.post('/keranjang/tambah/:id', CartController.addToCart);
router.post('/keranjang/update/:id', CartController.updateCartQty);
router.post('/keranjang/hapus/:id', CartController.removeFromCart);
router.post('/keranjang/checkout', CartController.checkoutCart);

module.exports = router;