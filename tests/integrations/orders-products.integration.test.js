import { describe, it, expect, vi } from 'vitest';
const request = require('supertest');
const app = require('../../app');
const ProductModel = require('../../models/ProductModel');
const OrderModel = require('../../models/OrderModel');
const { mockProducts, validOrderPayload, validProductPayload } = require('../fixtures/mockData.fixture');

describe('Integration Test - Endpoint Produk & Pemesanan (/api/products & /api/orders)', () => {
  it('GET /api/products - mengambil daftar seluruh produk katalog (200)', async () => {
    vi.spyOn(ProductModel, 'getAllProducts').mockResolvedValue(mockProducts);

    const res = await request(app).get('/api/products');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('success');
    expect(res.body.data).toHaveLength(2);
  });

  it('POST /api/products - menambah produk baru dengan data valid (201)', async () => {
    vi.spyOn(ProductModel, 'createProduct').mockResolvedValue({ id: 3, ...validProductPayload });

    const res = await request(app).post('/api/products').send(validProductPayload);
    expect(res.statusCode).toBe(201);
    expect(res.body.data.nama).toBe('Peyek Udang Rebon');
  });

  it('POST /api/orders - berhasil membuat pesanan & memotong stok (201)', async () => {
    vi.spyOn(ProductModel, 'getProductById').mockResolvedValue(mockProducts[0]);
    vi.spyOn(OrderModel, 'createOrder').mockResolvedValue({ id: 101, ...validOrderPayload, total_harga: 30000 });
    vi.spyOn(ProductModel, 'kurangiStok').mockResolvedValue({ ...mockProducts[0], stok: 8 });

    const res = await request(app).post('/api/orders').send(validOrderPayload);
    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe('success');
    expect(res.body.data.total_harga).toBe(30000);
  });

  it('POST /api/orders - menolak pesanan jika jumlah melebihi stok tersedia (400)', async () => {
    vi.spyOn(ProductModel, 'getProductById').mockResolvedValue(mockProducts[1]); // stok sisa 2

    const res = await request(app)
      .post('/api/orders')
      .send({ ...validOrderPayload, product_id: 2, jumlah: 5 });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toContain('melebihi stok tersedia');
  });
});