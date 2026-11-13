# Ma'lumotlar bazasi

PostgreSQL uchun. Fayllar: `schema.sql` (tuzilma), `seed.sql` (korxona ma'lumoti), `migrations/` (server ishga tushganda o'zi qo'llanadi).

## pgAdmin'da o'rnatish
1. Yangi `korxona` bazasini yarating.
2. Shu bazada **Query Tool** ni oching, `schema.sql` ni oching va ishga tushiring (F5).
3. Xuddi shunday `seed.sql` ni ishga tushiring.

`schema.sql` faqat bo'sh bazada ishlaydi.

## Tekshirish
`npm run db:check`: sxemani xotiradagi Postgres'da sinaydi, haqiqiy bazaga ulanmaydi.

## Jadvallar
| Bo'lim | Jadvallar |
| --- | --- |
| Korxona | `company` (bitta qator) |
| Foydalanuvchi | `users`, `phone_verifications`, `sessions`, `addresses` |
| Mahsulot | `categories`, `products`, `stock_movements`, `cart_items` |
| Buyurtma | `orders`, `order_items`, `payments` |
| Qo'llab-quvvatlash | `support_threads`, `support_messages` |
| Statistika ko'rinishlari | `v_daily_sales`, `v_product_sales`, `v_low_stock`, `v_courier_stats` |

## Rollar
`mijoz`, `admin`, `rahbar` (statistika oynasi), `yetkazuvchi`, `hisoblovchi` (ombor kirim-chiqimi).
Kim nimani ko'rishi va o'zgartirishi server tomonida tekshiriladi.

## Qoidalar
- Telefon `+998XXXXXXXXX` ko'rinishida saqlanadi va takrorlanmaydi.
- Parol va sessiya tokeni faqat xesh ko'rinishida saqlanadi.
- Tizim bitta korxona uchun: `company` jadvalida faqat bitta qator bo'ladi.
- Buyurtmadagi nom va narx o'sha paytdagi holatda saqlanadi.
- Buyurtmaga faqat faol yetkazuvchi tayinlanadi.
- Yangi mahsulot yashirin bo'ladi (`is_published`), mijozlarga admin ombordan chiqaradi.
- `stock` ombordagi jami miqdor, `sale_stock` admin mijozlarga ajratgan qismi.
- Qoldiq manfiy bo'lolmaydi, har bir o'zgarish `stock_movements` ga yoziladi.
