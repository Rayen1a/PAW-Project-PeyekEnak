module.exports = {
  mockProducts: [
    { id: 1, nama: 'Peyek Kacang Tanah', varian: 'Original', harga: 15000, stok: 10, deskripsi: 'Renyah gurih' },
    { id: 2, nama: 'Peyek Teri Medan', varian: 'Pedas', harga: 17000, stok: 2, deskripsi: 'Pedas mantap' }
  ],
  validOrderPayload: {
    product_id: 1,
    nama_pembeli: 'Sufri',
    kontak_pembeli: '081234567890',
    alamat: 'Jl. Brawijaya No. 10, Kasihan, Bantul',
    jumlah: 2,
    catatan: 'Bungkus rapi'
  },
  validProductPayload: {
    nama: 'Peyek Udang Rebon',
    varian: 'Daun Jeruk',
    harga: 16000,
    stok: 15,
    deskripsi: 'Wangi daun jeruk'
  }
};