exports.setAdminLocals = (req, res, next) => {
    res.locals.isAdmin = Boolean(req.session && req.session.admin);
    res.locals.adminUser = (req.session && req.session.admin) || null;
    next();
};

exports.requireAdmin = (req, res, next) => {
    if (req.session && req.session.admin) {
        return next();
    }
    return res.redirect('/login');
};

exports.setAdminLocals = (req, res, next) => {
    res.locals.isAdmin = Boolean(req.session && req.session.admin);
    res.locals.adminUser = (req.session && req.session.admin) || null;

    const cart = (req.session && req.session.cart) || [];
    res.locals.cartCount = cart.reduce((sum, item) => sum + item.jumlah, 0);
    next();
};

exports.requireAdmin = (req, res, next) => {
    if (req.session && req.session.admin) {
        return next();
    }
    return res.redirect('/login');
};