require('dotenv').config();
const express = require('express');
const session = require('express-session');
const app = express();
const path = require('path');
const logger = require('./middlewares/logger');
const apiRoutes = require('./routes/apiRoutes');
const webRoutes = require('./routes/webRoutes');
const chatRoutes = require('./routes/chat.routes');
const { setAdminLocals } = require('./middlewares/authMiddleware');
const { initTelegramBot } = require('./services/telegram.service');

// Konfigurasi View Engine (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware Keamanan (CSP, Anti-Clickjacking, No-Sniff)
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com; style-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com; img-src 'self' data: https:;"
    );
    next();
});

// Middleware bawaan
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Implementasi Middleware Logger sesuai instruksi
app.use(logger);

// Konfigurasi Session dengan HttpOnly Cookie
app.use(session({
    secret: process.env.SESSION_SECRET || 'peyek-enak-secret-key-2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 4 // 4 jam
    }
}));
app.use(express.static(path.join(__dirname, 'public')));
// Routing
app.use('/api', apiRoutes);
app.use(setAdminLocals);
app.use('/', webRoutes);
app.use('/api', chatRoutes); // Menghasilkan endpoint POST /api/chat

if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Server berjalan di http://localhost:${PORT}`);
        initTelegramBot();
    });
}

module.exports = app;