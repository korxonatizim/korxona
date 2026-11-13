# Korxona: onlayn mahsulot sotish va yetkazib berish (React)

Interfeys o'zbek tilida (lotin). Rollar: Mijoz, Admin, Yetkazib beruvchi.

## Oqim
Savat → Buyurtma berish → To'lov (namunaviy) → PDF chek → "Ko'rib chiqilmoqda" →
Admin tasdiqlaydi va yetkazib beruvchi tayinlaydi → Yetkazib beruvchi bosqichlarni belgilaydi → "Yetkazildi".

## Ishga tushirish
```
npm install
npm run dev        # sayt va server: http://localhost:4000
npm test           # to'liq oqim va overflow sinovi (xotiradagi baza bilan)
```
Admin oddiy kirish oynasidan kiradi: telefon `ADMIN_LOGIN`, parol `ADMIN_PASSWORD` (`.env` da).

Sinovlar uchun brauzer kerak: `npx playwright install chromium`, yoki o'rnatilgan
Edge bilan ishlatish uchun `PW_CHANNEL=msedge` muhit o'zgaruvchisini bering.

## Tuzilma
- `server/`: API (Fastify), Telegram bot, PostgreSQL ulanishi
- `db/`: sxema va migratsiyalar
- `src/store.jsx`: server bilan ishlaydigan global holat
- `src/router.js`: hash router va rol himoyasi
- `src/pdf.js`: pdf-lib bilan to'lov cheki
- `src/pages/`: Auth, Customer, Admin, Courier
- `src/styles/`: dizayn tizimi (ds.css) va moslashuvchan stillar (app.css)

## Cheklovlar
To'lov namunaviy; Payme/Click ulanishi keyingi bosqichda qo'shiladi (`server/index.js`, `/orders`).
