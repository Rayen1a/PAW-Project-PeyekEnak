import { describe, it, expect, vi } from 'vitest';
const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../../app');
const AdminModel = require('../../models/AdminModel');
const geminiService = require('../../services/gemini.service');

describe('Integration Test - Proses Login Admin & Chatbot AI', () => {
  it('POST /api/auth/login - berhasil login dengan kredensial admin valid (200)', async () => {
    const hashedPassword = await bcrypt.hash('rahasia123', 10);
    vi.spyOn(AdminModel, 'findByEmail').mockResolvedValue({
      id: 1,
      nama: 'Bu Tuti',
      email: 'bututi@gmail.com',
      password: hashedPassword
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'bututi@gmail.com', password: 'rahasia123' });

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('success');
    expect(res.body.data.nama).toBe('Bu Tuti');
  });

  it('POST /api/auth/login - menolak login jika password salah (401)', async () => {
    const hashedPassword = await bcrypt.hash('rahasia123', 10);
    vi.spyOn(AdminModel, 'findByEmail').mockResolvedValue({
      id: 1,
      nama: 'Bu Tuti',
      email: 'bututi@gmail.com',
      password: hashedPassword
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'bututi@gmail.com', password: 'passwordsalah' });

    expect(res.statusCode).toBe(401);
  });

  it('POST /api/chat - berhasil menjawab pertanyaan pelanggan via Gemini Service (200)', async () => {
    vi.spyOn(geminiService, 'generateChatResponse').mockResolvedValue(
      'Halo! Tersedia Peyek Kacang Original seharga Rp 15.000.'
    );

    const res = await request(app)
      .post('/api/chat')
      .send({ message: 'Varian peyek apa saja yang tersedia?' });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.reply).toContain('Peyek Kacang');
  });
});