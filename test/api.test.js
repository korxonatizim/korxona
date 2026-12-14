// Integration testlar: API va sinov bazasi (PGlite) birga tekshiriladi
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawn } from 'node:child_process';

const PORT = '4188';
const BASE = 'http://localhost:' + PORT;
const ADMIN = { phone: '+998901000000', password: 'sinov-paroli' };
let server;

// Har bir qadamni o'zbekcha chiqaradi va natijani tekshiradi
function tekshir(nima, olingan, kutilgan) {
  console.log(`\n  > ${nima}`);
  console.log(`    Kutilgan: ${JSON.stringify(kutilgan)}`);
  console.log(`    Olingan:  ${JSON.stringify(olingan)}`);
  expect(olingan).toEqual(kutilgan);
  console.log("    Xulosa:   TO'G'RI");
}

beforeAll(async () => {
  console.log('\nSinov serveri va vaqtinchalik baza ishga tushirilmoqda...');
  const env = { ...process.env, PGLITE: '1', PORT, ADMIN_LOGIN: ADMIN.phone, ADMIN_PASSWORD: ADMIN.password, TELEGRAM_BOT_TOKEN: '', SITE_URL: BASE };
  server = spawn(process.execPath, ['server/index.js'], { env, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, no) => {
    server.stdout.on('data', (d) => { if (String(d).includes('ishga tushdi')) ok(); });
    server.on('exit', (c) => no(new Error('Server to\'xtadi: ' + c)));
  });
  console.log('Server tayyor: ' + BASE);
}, 60000);

afterAll(() => {
  server?.kill();
  console.log("\nSinov serveri to'xtatildi.");
});

const post = (path, body, cookie = '') =>
  fetch(BASE + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify(body),
  });

async function adminCookie() {
  const res = await post('/api/auth/login', ADMIN);
  return res.headers.get('set-cookie').split(';')[0];
}

describe('API', () => {
  it('server ishlayapti', async () => {
    const res = await fetch(BASE + '/health');
    tekshir("GET /health: server javob berishi", await res.json(), { ok: true });
  });

  it('kirmagan foydalanuvchiga ma\'lumot bermaydi', async () => {
    const data = await (await fetch(BASE + '/api/state')).json();
    tekshir('Kirmagan odamga profil berilmasligi', data.me, null);
    tekshir("Kirmagan odamga mahsulotlar berilmasligi", data.products, []);
  });

  it("noto'g'ri parolni rad etadi", async () => {
    const res = await post('/api/auth/login', { phone: ADMIN.phone, password: 'xato-parol' });
    tekshir("Xato parol bilan kirish (401 = rad etildi)", res.status, 401);
  });

  it('admin tizimga kiradi', async () => {
    const res = await post('/api/auth/login', ADMIN);
    tekshir("Admin to'g'ri parol bilan kirishi", res.status, 200);
    tekshir('Foydalanuvchi roli', (await res.json()).me.role, 'admin');
  });

  it("kirmasdan mahsulot qo'shib bo'lmaydi", async () => {
    const res = await post('/api/products', { name: 'Sinov', price: 1000 });
    tekshir("Kirmasdan mahsulot qo'shish rad etilishi", res.status, 401);
  });

  it("admin mahsulot qo'shadi va u bazaga yoziladi", async () => {
    const cookie = await adminCookie();
    const item = { name: 'Sinov mahsuloti', unit: 'dona', price: 5000, min: 1, barcode: '4006381333931' };
    const res = await post('/api/products', item, cookie);
    tekshir("Admin mahsulot qo'shishi", res.status, 200);
    const data = await (await fetch(BASE + '/api/state', { headers: { cookie } })).json();
    tekshir('Mahsulot bazada paydo bo\'lishi', data.products.some((p) => p.name === item.name), true);
  });
});