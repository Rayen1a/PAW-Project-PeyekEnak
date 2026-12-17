const TelegramBot = require('node-telegram-bot-api');
const ProductModel = require('../models/ProductModel');
const OrderModel = require('../models/OrderModel');

const token = process.env.TELEGRAM_BOT_TOKEN;
const adminChatId = process.env.TELEGRAM_CHAT_ID ? String(process.env.TELEGRAM_CHAT_ID).trim() : null;

let bot = null;

// Inisialisasi bot dengan Long Polling (hanya satu instance aktif)
function initTelegramBot() {
    if (!token || token.trim() === '') {
        console.warn('[TELEGRAM] TELEGRAM_BOT_TOKEN belum diset di .env. Fitur bot dilewati.');
        return null;
    }
    if (bot) return bot;

    bot = new TelegramBot(token, { polling: true });
    console.log('[TELEGRAM] Bot aktif menggunakan Long Polling.');

    // Command: /start
    bot.onText(/\/start/, (msg) => {
        const chatId = msg.chat.id;
        const pesan = [
            'Halo! Selamat datang di Bot Admin *Peyek Enak*.',
            '',
            'Perintah yang tersedia:',
            '/start - Menampilkan informasi bot',
            '/stok - Cek sisa stok produk langsung dari database',
            '/pesanan - Lihat 5 pesanan terbaru (khusus admin)'
        ].join('\n');

        bot.sendMessage(chatId, pesan, { parse_mode: 'Markdown' }).catch((err) => {
            console.error('[TELEGRAM] Gagal membalas /start:', err.message);
        });
    });

    // Command: /stok (mengambil data real-time dari PostgreSQL)
    bot.onText(/\/stok/, async (msg) => {
        const chatId = msg.chat.id;
        try {
            const products = await ProductModel.getAllProducts();
            if (!products || products.length === 0) {
                return bot.sendMessage(chatId, 'Belum ada data produk di katalog.');
            }

            const lines = products.map((p, i) => {
                const sisa = Number(p.stok ?? 0);
                const status = sisa === 0 ? 'HABIS' : (sisa <= 3 ? 'MENIPIS' : 'Aman');
                return `${i + 1}. *${p.nama}* (${p.varian})\n   Harga: Rp ${Number(p.harga).toLocaleString('id-ID')} | Stok: ${sisa} bks [${status}]`;
            });

            await bot.sendMessage(chatId, `📦 *Laporan Stok Peyek Enak*\n\n${lines.join('\n\n')}`, {
                parse_mode: 'Markdown'
            });
        } catch (err) {
            console.error('[TELEGRAM] Gagal mengambil stok:', err.message);
            bot.sendMessage(chatId, 'Maaf, gagal mengambil data stok dari database.');
        }
    });

    // Command: /pesanan (khusus admin yang terdaftar di TELEGRAM_CHAT_ID)
    bot.onText(/\/pesanan/, async (msg) => {
        const chatId = String(msg.chat.id);
        if (adminChatId && chatId !== adminChatId) {
            return bot.sendMessage(msg.chat.id, 'Akses ditolak. Perintah ini hanya untuk Admin Peyek Enak.');
        }

        try {
            const orders = await OrderModel.getAllOrders();
            if (!orders || orders.length === 0) {
                return bot.sendMessage(msg.chat.id, 'Belum ada pesanan masuk.');
            }

            const terbaru = orders.slice(0, 5).map((o) => {
                return `#${o.id} - *${o.nama_pembeli}* (${o.status})\n   ${o.nama_produk} (${o.varian}) x ${o.jumlah} = Rp ${Number(o.total_harga).toLocaleString('id-ID')}`;
            });

            await bot.sendMessage(msg.chat.id, `🧾 *5 Pesanan Terbaru*\n\n${terbaru.join('\n\n')}`, {
                parse_mode: 'Markdown'
            });
        } catch (err) {
            console.error('[TELEGRAM] Gagal mengambil pesanan:', err.message);
            bot.sendMessage(msg.chat.id, 'Maaf, gagal mengambil data pesanan dari database.');
        }
    });

    bot.on('polling_error', (err) => {
        console.error('[TELEGRAM POLLING ERROR]:', err.message);
    });

    return bot;
}

// Kirim notifikasi aman (error tidak akan membuat transaksi web gagal)
async function sendAdminNotification(message) {
    if (!token || !adminChatId) {
        console.warn('[TELEGRAM] Notifikasi dilewati karena TOKEN atau CHAT_ID belum dikonfigurasi.');
        return false;
    }

    try {
        const activeBot = bot || new TelegramBot(token, { polling: false });
        await activeBot.sendMessage(adminChatId, message);
        return true;
    } catch (err) {
        console.error('[TELEGRAM] Gagal mengirim notifikasi ke admin:', err.message);
        return false;
    }
}

// Format notifikasi pesanan baru
async function sendOrderNotification(order) {
    const pesan = [
        'PESANAN BARU - PEYEK ENAK',
        '',
        `Nomor Pesanan: #${order.id}`,
        `Nama Pelanggan: ${order.nama_pembeli}`,
        `Kontak: ${order.kontak_pembeli}`,
        `Produk: ${order.nama_produk} (${order.varian})`,
        `Jumlah: ${order.jumlah} bungkus`,
        `Total: Rp ${Number(order.total_harga).toLocaleString('id-ID')}`,
        `Alamat: ${order.alamat}`,
        `Catatan: ${order.catatan || '-'}`,
        '',
        'Status: Baru'
    ].join('\n');

    return sendAdminNotification(pesan);
}

// Format peringatan jika stok menipis (<= 3) atau habis (0)
async function sendLowStockNotification(product) {
    const sisa = Number(product.stok ?? 0);
    if (sisa > 3) return false;

    const status = sisa === 0 ? 'STOK HABIS!' : 'STOK MENIPIS!';
    const pesan = [
        `PERINGATAN ${status}`,
        '',
        `Produk: ${product.nama} (${product.varian})`,
        `Sisa Stok: ${sisa} bungkus`,
        'Segera lakukan restok melalui Dashboard Admin.'
    ].join('\n');

    return sendAdminNotification(pesan);
}

module.exports = {
    initTelegramBot,
    sendAdminNotification,
    sendOrderNotification,
    sendLowStockNotification
};