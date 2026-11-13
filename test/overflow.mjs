// Har bir rol uchun barcha sahifalarda gorizontal scroll yo'qligini tekshiradi
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const url = process.env.BASE_URL + '/';
const b = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
const plan = {
  mijoz: ['catalog', 'product-p1', 'support', 'cart', 'payment', 'orders', 'order-1001', 'receipt-1001'],
  admin: ['admin', 'admin-products', 'admin-products-new', 'admin-inventory', 'admin-orders', 'admin-order-1001', 'admin-assign', 'admin-support', 'admin-couriers', 'admin-counters'],
  yetkazuvchi: ['deliveries', 'delivery-1001'],
  hisoblovchi: ['counter'],
};
const widths = { 390: 0, 360: 0, 768: 0, 800: 0, 1024: 0, 1440: 0 };
let bad = 0;
for (const w of Object.keys(widths).map(Number)) {
  const ctx = await b.newContext({ viewport: { width: w, height: 800 } });
  const p = await ctx.newPage();
  for (const [role, routes] of Object.entries(plan)) {
    await p.goto(url + '#login', { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('#lg-login');
    if (role === 'admin') {
      await p.fill('#lg-login', process.env.ADMIN_LOGIN); await p.fill('#lg-pw', process.env.ADMIN_PASSWORD); await p.click('button[type=submit]');
      await p.waitForSelector('h1:has-text("Boshqaruv paneli")');
    } else {
      const who = { mijoz: ['+998 90 123 45 67', 'parol1234'], yetkazuvchi: ['+998 93 555 12 21', readFileSync('test/shots/courier-desktop.txt', 'utf8')], hisoblovchi: ['+998 95 111 22 33', readFileSync('test/shots/counter.txt', 'utf8')] }[role];
      await p.fill('#lg-login', who[0]);
      await p.fill('#lg-pw', who[1]); await p.click('button[type=submit]');
      await p.waitForSelector('main h1');
    }
    for (const r of routes) {
      await p.goto(url + '#' + r, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(150);
      const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      if (m.sw > m.cw + 1) { bad++; console.log('OVERFLOW', w, role, r, m); }
    }
    await p.evaluate(() => fetch('/api/auth/logout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }));
    await p.goto('about:blank');
  }
  await ctx.close();
}
console.log(bad ? bad + ' ta overflow' : "Overflow yo'q");
await b.close();
process.exit(bad ? 1 : 0);
