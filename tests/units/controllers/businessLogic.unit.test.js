import { describe, it, expect } from 'vitest';
const { calculateOrderTotal, validateOrderInput } = require('../../../controllers/OrderController');
const { calculateCartGrandTotal } = require('../../../controllers/CartController');
const { isValidKontakIndonesia, validateContactInput, getLowStockProducts } = require('../../../controllers/WebController');
const { validateAuthInput } = require('../../../controllers/AuthController');
const { isValidHarga, isValidStok } = require('../../../controllers/ProductController');
const { mockProducts } = require('../../fixtures/mockData.fixture');

describe('Unit Test - Kalkulasi & Validasi Pemesanan (Order & Cart)', () => {
  it('menghitung total harga pesanan satuan dengan benar', () => {
    expect(calculateOrderTotal(15000, 3)).toBe(45000);
    expect(calculateOrderTotal(-15000, 2)).toBe(0);
    expect(calculateOrderTotal(15000, 0)).toBe(0);
  });

  it('menghitung grand total keranjang belanja multi-item', () => {
    const cart = [
      { harga: 15000, jumlah: 2 },
      { harga: 17000, jumlah: 1 }
    ];
    expect(calculateCartGrandTotal(cart)).toBe(47000);
    expect(calculateCartGrandTotal([])).toBe(0);
  });

  it('memvalidasi input pembeli (nama wajib huruf, nomor telepon wajib angka Indonesia)', () => {
    expect(validateOrderInput({
      nama_pembeli: 'Sufri',
      kontak_pembeli: '081234567890',
      alamat: 'Jl. Kaliurang Km 5 Yogyakarta',
      jumlah: 2
    })).toBeNull();

    // Nama mengandung angka -> ditolak
    expect(validateOrderInput({
      nama_pembeli: 'Sufri123',
      kontak_pembeli: '081234567890',
      alamat: 'Jl. Kaliurang Km 5 Yogyakarta',
      jumlah: 2
    })).toContain('wajib menggunakan huruf');

    // Nomor telepon mengandung huruf -> ditolak
    expect(validateOrderInput({
      nama_pembeli: 'Sufri',
      kontak_pembeli: '0812abcd',
      alamat: 'Jl. Kaliurang Km 5 Yogyakarta',
      jumlah: 2
    })).toContain('wajib berupa angka');
  });
});

describe('Unit Test - Validasi Kontak Indonesia & Gmail', () => {
  it('menerima nomor HP berawalan +62/62 (12-13 digit) dan email @gmail.com', () => {
    expect(isValidKontakIndonesia('628123456789')).toBe(true);
    expect(isValidKontakIndonesia('+6281234567890')).toBe(true);
    expect(isValidKontakIndonesia('sufri@gmail.com')).toBe(true);
  });

  it('menolak nomor telepon non-62 atau email selain @gmail.com', () => {
    expect(isValidKontakIndonesia('081234567890')).toBe(false);
    expect(isValidKontakIndonesia('sufri@yahoo.com')).toBe(false);
    expect(validateContactInput({ nama: 'Sufri', kontak: 'invalid', pesan: 'Halo' })).not.toBeNull();
  });
});

describe('Unit Test - Inventory Stok, Harga & Autentikasi Admin', () => {
  it('mendeteksi produk dengan stok menipis (<= 3 bungkus)', () => {
    const lowStock = getLowStockProducts(mockProducts, 3);
    expect(lowStock).toHaveLength(1);
    expect(lowStock[0].nama).toBe('Peyek Teri Medan');
  });

  it('memvalidasi harga dan stok produk tidak boleh negatif', () => {
    expect(isValidHarga(15000)).toBe(true);
    expect(isValidHarga(-5000)).toBe(false);
    expect(isValidStok(10)).toBe(true);
    expect(isValidStok(-1)).toBe(false);
  });

  it('memvalidasi format email @gmail.com dan minimal password admin', () => {
    expect(validateAuthInput({ nama: 'Bu Tuti', email: 'bututi@gmail.com', password: 'password123' }, true)).toBeNull();
    expect(validateAuthInput({ email: 'admin@yahoo.com', password: '123' }, false)).not.toBeNull();
  });
});