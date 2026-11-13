// Sxemani xotiradagi Postgres (PGlite) da sinaydi: real bazaga ulanmaydi
import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();
await db.exec(readFileSync('db/schema.sql', 'utf8'));
await db.exec(readFileSync('db/seed.sql', 'utf8'));
for (const f of readdirSync('db/migrations').sort()) await db.exec(readFileSync('db/migrations/' + f, 'utf8'));
await db.exec(`
  INSERT INTO products (sku, name, unit, price, stock, min_stock, barcode) VALUES
    ('P-001', 'Olma', 'kg', 12000, 86, 20, '4780000000011'), ('P-002', 'Sut', 'litr', 9500, 18, 30, NULL);
`);

let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok  : ' : 'FAIL: ') + m); };
const rejects = async (sql, m) => {
  try { await db.query(sql); ok(false, m); } catch { ok(true, m); }
};
const one = async (sql) => (await db.query(sql)).rows[0];

ok((await one('SELECT count(*)::int n FROM products WHERE is_published')).n === 0, 'yangi mahsulot yashirin');
ok((await one('SELECT count(*)::int n FROM v_low_stock')).n === 1, 'zaxirasi kam: 1 ta');
await rejects(`UPDATE products SET barcode = '4780000000011' WHERE sku = 'P-002'`, 'takror shtrix-kod rad etildi');
await rejects(`UPDATE products SET sale_stock = stock + 1 WHERE sku = 'P-001'`, 'mijozga ombordan ortiq ajratib bo\'lmaydi');

await db.exec(`
  INSERT INTO users (phone, password_hash, full_name) VALUES ('+998901234567', 'x', 'Dilnoza Karimova');
  INSERT INTO users (phone, password_hash, full_name, role, vehicle) VALUES ('+998935551221', 'x', 'Sardor Tursunov', 'yetkazuvchi', 'mototsikl');
  INSERT INTO users (phone, password_hash, full_name, role) VALUES ('+998712000001', 'x', 'Madina Ismoilova', 'admin');
  INSERT INTO users (phone, password_hash, full_name, role, vehicle, is_active) VALUES ('+998940000000', 'x', 'Aziz Karimov', 'yetkazuvchi', 'velosiped', false);
`);

await rejects(`INSERT INTO users (phone, password_hash, full_name) VALUES ('901234567', 'x', 'Xato Raqam')`, 'noto\'g\'ri telefon rad etildi');
await rejects(`INSERT INTO users (phone, password_hash, full_name) VALUES ('+998901234567', 'x', 'Ikkinchi Hisob')`, 'band raqam rad etildi');
await rejects(`INSERT INTO company (id, name) VALUES (false, 'Ikkinchi korxona')`, 'ikkinchi korxona rad etildi');
await rejects(`UPDATE products SET stock = -1 WHERE sku = 'P-001'`, 'manfiy qoldiq rad etildi');

await db.exec(`
  INSERT INTO orders (customer_id, recipient, phone, address, subtotal, delivery_fee)
  VALUES (1, 'Dilnoza Karimova', '+998901234567', 'Chilonzor, 7-kvartal, 12-uy', 24000, 12000);
  INSERT INTO order_items (order_id, product_id, name, unit, price, qty) VALUES (1001, 1, 'Olma', 'kg', 12000, 2);
  INSERT INTO payments (order_id, method, status, amount, receipt_no, paid_at) VALUES (1001, 'card', 'paid', 36000, 'CH-001001', now());
`);
ok((await one('SELECT total FROM orders WHERE id = 1001')).total === 36000, 'jami summa hisoblandi');
ok((await one('SELECT line_total FROM order_items')).line_total === 24000, 'qator summasi hisoblandi');

await rejects(`UPDATE orders SET courier_id = 4 WHERE id = 1001`, 'faol bo\'lmagan yetkazuvchi rad etildi');
await rejects(`UPDATE orders SET courier_id = 3 WHERE id = 1001`, 'yetkazuvchi bo\'lmagan xodim rad etildi');
await rejects(`UPDATE orders SET status = 'onway' WHERE id = 1001`, 'yetkazuvchisiz yo\'lga chiqish rad etildi');
await db.exec(`UPDATE orders SET courier_id = 2, delivery_step = 0, status = 'confirmed' WHERE id = 1001`);

ok(Number((await one('SELECT revenue FROM v_daily_sales')).revenue) === 36000, 'kunlik daromad ko\'rinishi');
ok(Number((await one('SELECT qty_sold FROM v_product_sales')).qty_sold) === 2, 'mahsulot sotuvi ko\'rinishi');
ok((await one('SELECT active FROM v_courier_stats WHERE courier_id = 2')).active === 1, 'yetkazuvchi statistikasi');

await db.exec(`UPDATE orders SET status = 'cancelled', cancelled_at = now() WHERE id = 1001`);
ok((await db.query('SELECT 1 FROM v_daily_sales')).rows.length === 0, 'bekor qilingan buyurtma daromadga kirmaydi');

await db.exec(`
  INSERT INTO support_threads (customer_id) VALUES (1);
  INSERT INTO support_messages (thread_id, sender_id, body) VALUES (1, 1, 'Yetkazish qachon?');
`);
await rejects(`INSERT INTO support_threads (customer_id) VALUES (1)`, 'ikkinchi suhbat rad etildi');
await rejects(`INSERT INTO support_messages (thread_id, sender_id, body) VALUES (1, 1, '   ')`, 'bo\'sh xabar rad etildi');

await db.close();
console.log(fails ? fails + ' ta tekshiruv xato' : 'Sxema tekshiruvi o\'tdi');
process.exit(fails ? 1 : 0);
