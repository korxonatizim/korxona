// Namunaviy mahsulotlar: DEMO_SEED=1 bo'lsa, server ishga tushganda bazada yo'qlari qo'shiladi
const ean = (b) => { const s = [...b].reverse().reduce((t, x, i) => t + +x * (i % 2 ? 1 : 3), 0); return b + (10 - (s % 10)) % 10; };
const image = (emoji, c1, c2) => 'data:image/svg+xml;base64,' + Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><defs><radialGradient id="g" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs><rect width="600" height="600" fill="url(#g)"/><ellipse cx="300" cy="470" rx="150" ry="22" fill="rgba(15,23,42,.10)"/><text x="300" y="385" font-size="270" text-anchor="middle" font-family="Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji">${emoji}</text></svg>`,
).toString('base64');

// nom, narx, birlik, minimal miqdor, shtrix-kod asosi, ombordagi miqdor, mijozlarga chiqarilgani, rasm
const PRODUCTS = [
  ['Non', 4000, 'dona', 40, '478000000001', 170, 150, '🍞', '#FFF7ED', '#FED7AA'],
  ['Sut', 9500, 'litr', 30, '478000000002', 120, 100, '🥛', '#EFF6FF', '#BFDBFE'],
  ['Qatiq', 8000, 'dona', 25, '478000000003', 90, 70, '🥣', '#F0FDF4', '#BBF7D0'],
  ['Tuxum', 18000, 'quti', 15, '478000000004', 60, 50, '🥚', '#FEFCE8', '#FDE68A'],
  ['Pishloq', 65000, 'kg', 10, '478000000005', 35, 30, '🧀', '#FFFBEB', '#FCD34D'],
  ["Sariyog'", 22000, 'dona', 20, '478000000006', 24, 20, '🧈', '#FEF9C3', '#FDE047'],
  ['Asal', 80000, 'kg', 8, '478000000007', 26, 20, '🍯', '#FFF7ED', '#FDBA74'],
  ['Olma', 12000, 'kg', 30, '478000000008', 140, 110, '🍎', '#FEF2F2', '#FECACA'],
  ['Guruch', 16500, 'qop', 25, '478000000009', 12, 0, '🍚', '#F8FAFC', '#E2E8F0'], // zaxirasi kam, mijozlarga chiqarilmagan
];

export async function seedDemo(db) {
  return db.tx(async (q) => {
    let added = 0;
    for (const [name, price, unit, min, code, stock, sale, emoji, c1, c2] of PRODUCTS) {
      const barcode = ean(code);
      if ((await q('SELECT 1 FROM products WHERE lower(name) = lower($1) OR barcode = $2', [name, barcode])).length) continue;
      const next = (await q(`SELECT coalesce(max(substring(sku from 3)::int), 0) + 1 AS n FROM products`))[0].n;
      const p = (await q(
        `INSERT INTO products (sku, name, unit, price, min_stock, barcode, stock, sale_stock, is_published, image_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
        ['P-' + String(next).padStart(3, '0'), name, unit, price, min, barcode, stock, sale, sale > 0, image(emoji, c1, c2)],
      ))[0];
      await q(`INSERT INTO stock_movements (product_id, delta, reason, note, happened_at) VALUES ($1, $2, 'receive', 'Namunaviy kirim', now())`, [p.id, stock]);
      added++;
    }
    return added;
  });
}
