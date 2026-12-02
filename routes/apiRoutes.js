const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/ProductController');
const OrderController = require('../controllers/OrderController');
const AuthController = require('../controllers/AuthController');

// API Produk
router.get('/products', ProductController.apiGetAll);
router.get('/products/:id', ProductController.apiGetById);
router.post('/products', ProductController.apiCreate);
router.put('/products/:id', ProductController.apiUpdate);
router.delete('/products/:id', ProductController.apiDelete);

// API Order & Login Admin
router.post('/orders', OrderController.apiCreateOrder);
router.post('/auth/login', AuthController.apiLogin);

module.exports = router;