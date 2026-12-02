import { describe, it, expect, vi } from 'vitest';
const { setAdminLocals, requireAdmin } = require('../../../middlewares/authMiddleware');

describe('Unit Test - Auth & Cart Middleware', () => {
  it('mengatur res.locals.isAdmin = true dan menghitung jumlah keranjang', () => {
    const req = {
      session: {
        admin: { id: 1, nama: 'Bu Tuti', email: 'bututi@gmail.com' },
        cart: [{ jumlah: 2 }, { jumlah: 3 }]
      }
    };
    const res = { locals: {} };
    const next = vi.fn();

    setAdminLocals(req, res, next);
    expect(res.locals.isAdmin).toBe(true);
    expect(res.locals.cartCount).toBe(5);
    expect(next).toHaveBeenCalled();
  });

  it('mengarahkan ke /login jika belum login admin', () => {
    const req = { session: {} };
    const res = { redirect: vi.fn() };
    const next = vi.fn();

    requireAdmin(req, res, next);
    expect(res.redirect).toHaveBeenCalledWith('/login');
    expect(next).not.toHaveBeenCalled();
  });
});