// Playwright bilan to'liq oqim: ro'yxatdan o'tish -> buyurtma -> admin -> yetkazuvchi -> suhbat
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const out = process.env.SHOTS || 'test/shots';
mkdirSync(out, { recursive: true });
const url = process.env.BASE_URL + '/';
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined, args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const ean = (b) => { const s = [...b].reverse().reduce((t, x, i) => t + +x * (i % 2 ? 1 : 3), 0); return b + (10 - (s % 10)) % 10; };
const errors = [];
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL:', m); } else console.log('ok  :', m); };

async function run(name, viewport, phone, courierPhone, courier) {
  const mobile = viewport.width < 768;
  const ctx = await browser.newContext({ viewport, acceptDownloads: true, isMobile: mobile, hasTouch: mobile, permissions: ['camera', 'geolocation'], geolocation: { latitude: 40.7821, longitude: 72.3442 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(name + ' pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts|ERR_|net::|status of 4/i.test(m.text())) errors.push(name + ' console: ' + m.text()); });
  const shot = (n) => page.screenshot({ path: `${out}/${name}-${n}.png` });
  const text = async () => page.locator('body').innerText();
  const logout = mobile ? 'header.mtop button[aria-label="Chiqish"]' : 'header.top button:has-text("Chiqish")';
  const out1 = async () => { await page.click(logout); await page.waitForSelector('text=Tizimga kirish'); };

  await page.goto(url);
  await page.waitForSelector('text=Tizimga kirish');
  ok(page.url().endsWith('#login'), name + ': login sahifasi');
  ok((await page.locator('.ph-pre').innerText()) === '+998', name + ': +998 o\'zgarmas');
  await page.fill('#lg-login', '901234567');
  ok((await page.inputValue('#lg-login')) === '90 123 45 67', name + ': raqam guruhlanadi');
  await shot('01-login');

  // tungi rejim
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  ok((await theme()) === 'dark' && (await bg()) === 'rgb(11, 18, 32)', name + ': tungi rejim odatiy');
  await page.click('button[aria-label="Kunduzgi rejim"]');
  ok((await theme()) === 'light', name + ': kunduzgi rejimga o\'tdi');
  await page.reload(); await page.waitForSelector('text=Tizimga kirish');
  ok((await theme()) === 'light', name + ': tanlov saqlandi');
  await page.click('button[aria-label="Tungi rejim"]');

  const adminIn = async () => {
    await page.fill('#lg-login', process.env.ADMIN_LOGIN); await page.fill('#lg-pw', process.env.ADMIN_PASSWORD); await page.click('button[type=submit]');
    await page.waitForSelector('h1:has-text("Boshqaruv paneli")');
  };
  if (!mobile) {
    await adminIn();
    await page.goto(url + '#admin-products'); await page.waitForSelector('h1:has-text("Mahsulotlar")');
    ok((await text()).includes("Hali mahsulot yo'q"), name + ': mahsulotlar bo\'sh');
    const items = [['Olma', 12000, 'kg', 20, '478000000001', 86], ['Sut', 9500, 'litr', 30, '460000000002', 60], ['Non', 4000, 'dona', 40, '478000000003', 120], ['Tuxum', 18000, 'dona', 15, '460000000004', 45], ['Guruch', 16500, 'qop', 25, '478000000005', 0]];
    for (const [n, price, unit, min, code] of items) {
      await page.goto(url + '#admin-products-new'); await page.waitForSelector('#np-code');
      await page.fill('#np-code', ean(code)); await page.press('#np-code', 'Enter');
      ok(await page.evaluate(() => document.activeElement.id === 'np-name'), name + ': skanerdan keyin nomga o\'tdi');
      await page.fill('#np-name', n); await page.fill('#np-price', String(price)); await page.selectOption('#np-unit', unit); await page.fill('#np-min', String(min));
      await page.click('.mf button:has-text("E\'lon qilish")');
      await page.waitForSelector('text=Ma\'lumotni tasdiqlang');
      await page.click('.mf button:has-text("Tasdiqlash")');
      await page.locator(`td:has-text("${n}")`).first().waitFor();
    }
    await page.goto(url + '#admin-products-new'); await page.waitForSelector('#np-code');
    await page.click('.mf button:has-text("E\'lon qilish")');
    ok((await text()).includes('Shtrix-kodni kiriting'), name + ': shtrix-kodsiz e\'lon qilinmaydi');
    await page.fill('#np-code', '4780000000000'); await page.press('#np-code', 'Enter');
    ok((await text()).includes("Shtrix-kod noto'g'ri"), name + ': noto\'g\'ri kod rad etildi');
    await page.fill('#np-code', ean('478000000001')); await page.press('#np-code', 'Enter');
    ok((await text()).includes('Bu kod bilan mahsulot bor: Olma'), name + ': takror kod aniqlandi');
    await page.click('.code-row button');
    await page.waitForFunction(() => document.querySelector('.scan video')?.videoWidth > 0);
    ok(true, name + ': kamera ochildi');
    await page.click('button:has-text("Kamerani yopish")');
    await shot('08c-new-product');
    await page.click('.mf button:has-text("Bekor qilish")');

    // hisoblovchi akkaunti
    await page.goto(url + '#admin-counters'); await page.waitForSelector('h1:has-text("Hisoblovchilar")');
    await page.click('button:has-text("Yangi akkaunt yaratish")');
    await page.fill('#nc-name', 'Bekzod Omborchi'); await page.fill('#nc-phone', '+998 95 111 22 33');
    await page.click('.mf button:has-text("Akkaunt yaratish")');
    await page.waitForSelector('#cr-pw');
    const counterPw = await page.locator('#cr-pw').innerText();
    writeFileSync(`${out}/counter.txt`, counterPw);
    await page.click('.mf button:has-text("Yozib oldim")');
    await out1();

    // hisoblovchi: skanerlaydi va miqdor kiritadi
    await page.fill('#lg-login', '+998 95 111 22 33'); await page.fill('#lg-pw', counterPw); await page.click('button[type=submit]');
    await page.waitForSelector('h1:has-text("Mahsulot hisobi")');
    ok(page.url().endsWith('#counter'), name + ': hisoblovchi o\'z sahifasiga kirdi');
    await page.fill('#sc-code', ean('999000000001')); await page.press('#sc-code', 'Enter');
    ok((await text()).includes("Bu mahsulot bazada yo'q"), name + ': bazada yo\'q mahsulot rad etildi');
    for (const [n, , , , code, qty] of items.filter((i) => i[5] > 0)) {
      await page.fill('#sc-code', ean(code)); await page.press('#sc-code', 'Enter');
      await page.waitForSelector(`form h2:has-text("${n}")`);
      await page.fill('#sc-qty', String(qty)); await page.fill('#sc-note', 'Kirim sinovi');
      await page.click('form button:has-text("Saqlash")');
      await page.waitForSelector(`td:has-text("${n}")`);
    }
    await page.fill('#sc-code', ean('478000000001')); await page.press('#sc-code', 'Enter');
    await page.waitForSelector('form h2:has-text("Olma")');
    await page.click('form button:has-text("Ketdi")');
    await page.fill('#sc-qty', '999'); await page.click('form button:has-text("Saqlash")');
    ok((await text()).includes('Omborda 86 kg bor'), name + ': ombordan ortiq chiqim rad etildi');
    await page.fill('#sc-qty', '6'); await page.click('form button:has-text("Saqlash")');
    await page.waitForSelector('td:has-text("Ketdi")');
    ok((await text()).includes('Keldi +86 kg'), name + ': yozuvlar ko\'rinadi');
    await shot('08e-counter');
    await out1();

    // admin kelgan miqdorni ko'radi, rasm va miqdor bilan chiqaradi
    await adminIn();
    await page.goto(url + '#admin-inventory'); await page.waitForSelector('h1:has-text("Ombor nazorati")');
    ok((await text()).includes('Bekzod Omborchi') && (await text()).includes('Ketdi −6 kg'), name + ': admin kirim-chiqimni ko\'radi');
    ok(await page.locator('tr:has-text("Guruch") button:has-text("Mijozlarga chiqarish")').isDisabled(), name + ': omborda yo\'q mahsulot chiqarilmaydi');
    const png = { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64') };
    await page.locator('tr:has-text("Tuxum") button:has-text("Mijozlarga chiqarish")').click();
    await page.click('.mf button:has-text("Chiqarish")');
    ok((await text()).includes('rasm yuklang'), name + ': rasmsiz chiqarilmaydi');
    await page.click('.mf button:has-text("Bekor qilish")');
    for (const n of ['Olma', 'Sut', 'Non', 'Tuxum']) {
      await page.locator(`tr:has-text("${n}") button:has-text("Mijozlarga chiqarish")`).click();
      await page.fill('#pb-qty', '40');
      await page.setInputFiles('.modal input[type=file]', png);
      await page.waitForSelector('.drop-img');
      await page.click('.mf button:has-text("Chiqarish")');
      await page.waitForSelector(`tr:has-text("${n}"):has-text("Mijozlarda")`);
    }
    await shot('08d-inventory');
    await out1();
  }

  // ro'yxatdan o'tish
  await page.goto(url + '#register'); await page.waitForSelector('#rg-phone');
  await shot('00-register');
  await page.fill('#rg-phone', phone); await page.click('button:has-text("Raqamni tasdiqlash")');
  await page.waitForSelector('#rg-name');
  await page.fill('#rg-name', 'Dilnoza Karimova'); await page.fill('#rg-pw', 'parol1234'); await page.fill('#rg-addr', "Andijon sh., Navoiy ko'chasi, 5-uy");
  await page.click('button:has-text("Hisob yaratish")');
  await page.waitForSelector('h1:has-text("Mahsulotlar")');
  ok(true, name + ': mijoz ro\'yxatdan o\'tdi');
  await out1();

  // qayta kirish
  await page.fill('#lg-login', phone); await page.fill('#lg-pw', 'xato'); await page.click('button[type=submit]');
  await page.waitForSelector('.alert');
  ok((await text()).includes("noto'g'ri"), name + ': xato parol xabari');
  await page.fill('#lg-pw', 'parol1234'); await page.click('button[type=submit]');
  await page.waitForSelector('h1:has-text("Mahsulotlar")');
  ok(page.url().endsWith('#catalog'), name + ': mijoz kirdi');
  await shot('02-catalog');

  for (const n of ['Olma', 'Sut', 'Non', 'Tuxum']) {
    await page.locator(`article:has-text("${n}")`).first().locator('button:has-text("Savatga qo\'shish")').click();
    await page.locator(`article:has-text("${n}") .qty`).first().waitFor();
  }
  await page.locator('article:has-text("Olma")').first().locator('button[aria-label="Ko\'paytirish"]').click();
  await page.locator('article:has-text("Olma") .qty span:has-text("2")').first().waitFor();
  ok(!(await text()).includes('Guruch'), name + ': yashirin mahsulot mijozga ko\'rinmaydi');
  await page.goto(url + '#cart');
  await page.waitForSelector('h1:has-text("Savat")');
  await shot('03-cart');
  ok((await text()).includes('67 500'), name + ': savat jami 67 500 so\'m');
  await page.click('button:has-text("Buyurtma berish")');
  await page.waitForSelector('[role=dialog]');
  await page.click('button:has-text("Manzilni GPS dan olish")');
  await page.waitForSelector('.gps-ok');
  await page.waitForFunction(() => document.querySelector('#co-addr').value.includes('sinov manzili'));
  await shot('04-gps');
  ok(true, name + ': manzil GPS dan olindi');
  await page.click('button:has-text("To\'lovga o\'tish")');
  await page.waitForSelector('h1:has-text("To\'lov")');
  await page.click('button:has-text("so\'m to\'lash")');
  await page.waitForSelector('text=To\'lov muvaffaqiyatli', { timeout: 5000 });
  const id = +page.url().match(/receipt-(\d+)/)[1];
  ok(id >= 1001, name + ': buyurtma yaratildi #' + id);
  await shot('06-receipt');

  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }), page.click('button:has-text("Chekni PDF")')]);
  const path = `${out}/${name}-chek.pdf`;
  await dl.saveAs(path);
  ok(readFileSync(path).slice(0, 5).toString() === '%PDF-', name + ': PDF chek yuklandi');

  await page.goto(url + '#orders'); await page.waitForSelector('h1:has-text("Mening buyurtmalarim")');
  ok((await text()).includes('#' + id), name + ': buyurtmalar ro\'yxatida');

  await page.goto(url + '#product-p1'); await page.waitForSelector('h1:has-text("Olma")');
  ok((await text()).includes('12 000') && (await text()).includes('1 kg'), name + ': mahsulot haqida ma\'lumot');
  await page.goto(url + '#support'); await page.waitForSelector('h1:has-text("Qo\'llab-quvvatlash")');
  await page.fill('.chat-f input', 'Yetkazish qachon?'); await page.click('.chat-f button');
  await page.waitForSelector('.msg.me:has-text("Yetkazish qachon?")');
  ok(true, name + ': xabar yuborildi');
  await shot('08b-support');
  await out1();

  // admin .env dagi login bilan kiradi
  await page.fill('#lg-login', process.env.ADMIN_LOGIN); await page.fill('#lg-pw', 'xato'); await page.click('button[type=submit]');
  await page.waitForSelector('.alert');
  ok(true, name + ': admin noto\'g\'ri parol rad etildi');
  await page.fill('#lg-pw', process.env.ADMIN_PASSWORD); await page.click('button[type=submit]');
  await page.waitForSelector('h1:has-text("Boshqaruv paneli")');
  await shot('09-admin');
  ok((await text()).includes('#' + id), name + ': admin panelda buyurtma ko\'rinadi');

  // yetkazuvchi akkaunti
  await page.goto(url + '#admin-couriers');
  await page.click('button:has-text("Yangi akkaunt yaratish")');
  await page.fill('#nc-name', courier); await page.fill('#nc-phone', courierPhone);
  ok(!(await text()).includes('Velosiped') && !(await text()).includes('Mototsikl'), name + ': faqat ikki transport turi');
  await page.click('.seg button:has-text("Yuk mashina")');
  await page.click('.mf button:has-text("Akkaunt yaratish")');
  await page.waitForSelector('#cr-pw');
  await page.locator('#cr-pw').waitFor();
  await shot('10b-credentials');
  await page.click('.mf button:has-text("Yozib oldim")');
  await page.locator(`td:has-text("${courier}")`).first().waitFor();
  ok((await text()).includes('Yuk mashina'), name + ': transport turi saqlandi');
  ok(!(await page.locator('.seg').count()), name + ': oyna yopildi');
  // admin xodim parolini tahrirlaydi
  const courierPw = 'admin-bergan-1';
  await page.locator(`tr:has-text("${courier}") button:has-text("Parolni tahrirlash")`).click();
  await page.click('.modal button:has-text("Avtomatik")');
  ok((await page.inputValue('#st-pw')).length === 10, name + ': parol avtomatik yaratildi');
  await page.fill('#st-pw', courierPw); await page.click('.mf button:has-text("Saqlash")');
  await page.waitForSelector('text=Parol yangilandi');
  ok(true, name + ': yetkazuvchi qo\'shildi');

  await page.goto(url + '#admin-orders'); await page.waitForSelector('h1:has-text("Buyurtmalar")');
  ok((await text()).includes("To'langan"), name + ': buyurtmalarda to\'lov holati ko\'rinadi');
  await page.goto(url + '#admin-order-' + id); await page.waitForSelector(`h1:has-text("Buyurtma #${id}")`);
  await page.click('button:has-text("Tasdiqlash")');
  await page.waitForSelector('text=Buyurtma tasdiqlandi');
  await page.click('main >> text=Yetkazuvchi tayinlash');
  await page.waitForSelector('h1:has-text("Yetkazuvchi tayinlash")');
  await page.locator(`button.pick:has-text("#${id}")`).click();
  await page.locator(`button.pick:has-text("${courier}")`).first().click();
  ok(await page.inputValue('#as-due') !== '', name + ': muddat maydoni to\'ldirilgan');
  await shot('11-assign');
  await page.click('main button.btn:has-text("Tayinlash")');
  await page.waitForSelector(`h1:has-text("Buyurtma #${id}")`);
  ok((await text()).includes(courier) && (await text()).includes('Yetkazish muddati'), name + ': yetkazuvchi va muddat tayinlandi');

  // akkauntni o'chirish
  await page.goto(url + '#admin-couriers'); await page.waitForSelector('h1:has-text("Yetkazib beruvchilar")');
  await page.locator(`tr:has-text("${courier}") button:has-text("O'chirish")`).click();
  await page.click(".mf button:has-text(\"O'chirish\")");
  await page.waitForSelector('text=Bu yetkazuvchida faol yetkazish bor');
  ok(true, name + ': faol yetkazuvchi o\'chirilmaydi');
  await page.click('.mf button:has-text("Bekor qilish")');
  const temp = 'Vaqtinchalik ' + name;
  await page.click('button:has-text("Yangi akkaunt yaratish")');
  await page.fill('#nc-name', temp); await page.fill('#nc-phone', mobile ? '+998 93 777 00 02' : '+998 93 777 00 01');
  await page.click('.mf button:has-text("Akkaunt yaratish")');
  await page.waitForSelector('#cr-pw');
  await page.click('.mf button:has-text("Yozib oldim")');
  await page.locator(`tr:has-text("${temp}") button:has-text("O'chirish")`).click();
  await page.click(".mf button:has-text(\"O'chirish\")");
  await page.waitForSelector(`tr:has-text("${temp}")`, { state: 'detached' });
  ok(true, name + ': akkaunt o\'chirildi');

  const pname = 'Sabzi ' + name;
  await page.goto(url + '#admin-products-new'); await page.waitForSelector('#np-code');
  await page.fill('#np-code', ean(mobile ? '478000000101' : '478000000100')); await page.press('#np-code', 'Enter');
  await page.fill('#np-name', pname); await page.fill('#np-price', '8000'); await page.fill('#np-min', '5');
  await page.click('.mf button:has-text("E\'lon qilish")');
  await page.click('.mf button:has-text("Tasdiqlash")');
  await page.locator(`td:has-text("${pname}")`).first().waitFor();
  ok(true, name + ': yangi mahsulot qo\'shildi');

  await page.goto(url + '#admin-support'); await page.waitForSelector('h1:has-text("Qo\'llab-quvvatlash")');
  await page.locator('button.pick').first().click();
  await page.fill('.chat-f input', 'Bugun yetkaziladi'); await page.click('.chat-f button');
  await page.waitForSelector('.msg.me:has-text("Bugun yetkaziladi")');
  ok(true, name + ': admin javob berdi');
  await page.goto(url + '#admin-orders'); await page.waitForSelector('h1:has-text("Buyurtmalar")');
  await out1();

  // yetkazuvchi
  await page.fill('#lg-login', courierPhone); await page.fill('#lg-pw', courierPw); await page.click('button[type=submit]');
  await page.waitForSelector('h1:has-text("Mening yetkazishlarim")');
  await shot('13-deliveries');
  ok((await text()).includes('#' + id) && (await text()).includes('Shu vaqtgacha') && (await text()).includes('Olma × 2'), name + ': yetkazuvchida manzil, miqdor va muddat bor');
  await page.goto(url + '#delivery-' + id); await page.waitForSelector(`h1:has-text("Buyurtma #${id}")`);
  ok((await page.locator('a:has-text("Yandex xarita")').getAttribute('href')).includes('40.7821,72.3442'), name + ': yetkazuvchida GPS xarita havolasi bor');
  // yetkazuvchi o'z parolini almashtiradi
  const myPw = 'oz-parolim-1';
  await page.click('header button[aria-label="Parolni o\'zgartirish"]:visible');
  await page.fill('#cp-cur', 'xato-parol'); await page.fill('#cp-new', myPw); await page.click('.mf button:has-text("Saqlash")');
  await page.waitForSelector("text=Joriy parol noto'g'ri");
  await page.fill('#cp-cur', courierPw); await page.click('.mf button:has-text("Saqlash")');
  await page.waitForSelector("text=Parol o'zgartirildi");
  writeFileSync(`${out}/courier-${name}.txt`, myPw);
  await page.click('button:has-text("Qabul qilish")');
  await page.click('button:has-text("Yo\'lga chiqdim")');
  await page.click('button:has-text("Yetkazildi deb belgilash")');
  await page.waitForSelector('text=Buyurtma yetkazildi');
  await shot('15-delivered');
  await out1();
  await page.fill('#lg-login', courierPhone); await page.fill('#lg-pw', myPw); await page.click('button[type=submit]');
  await page.waitForSelector('h1:has-text("Mening yetkazishlarim")');
  ok(true, name + ': yetkazuvchi yangi parol bilan kirdi');
  await out1();

  // mijoz natijani ko'radi
  await page.fill('#lg-login', phone); await page.fill('#lg-pw', 'parol1234'); await page.click('button[type=submit]');
  await page.waitForSelector('h1:has-text("Mahsulotlar")');
  await page.goto(url + '#order-' + id); await page.waitForSelector(`h1:has-text("Buyurtma #${id}")`);
  ok((await text()).includes('Yetkazildi') && (await text()).includes('Yetkazish muddati'), name + ': mijoz holat va muddatni ko\'radi');
  await page.goto(url + '#support'); await page.waitForSelector('.msg:has-text("Bugun yetkaziladi")');
  ok(true, name + ': mijoz admin javobini ko\'rdi');

  await page.goto(url + '#admin'); await page.waitForTimeout(200);
  ok(page.url().endsWith('#catalog'), name + ': mijoz admin sahifaga kira olmaydi');
  const api = await page.evaluate(() => fetch('/api/orders/1/confirm', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }).then((r) => r.status));
  ok(api === 403, name + ': server mijozga admin amalini bermaydi');

  await ctx.close();
}

const only = process.env.ONLY;
if (only !== 'mobile') await run('desktop', { width: 1440, height: 900 }, '+998 90 123 45 67', '+998 93 555 12 21', 'Sardor Tursunov');
if (only !== 'desktop') await run('mobile', { width: 390, height: 844 }, '+998 90 777 88 99', '+998 93 555 12 22', 'Aziz Karimov');
await browser.close();
console.log(errors.length ? 'XATOLAR:\n' + errors.join('\n') : 'Konsol xatolari yo\'q');
console.log(fails ? fails + ' ta sinov muvaffaqiyatsiz' : 'Barcha sinovlar o\'tdi');
process.exit(fails || errors.length ? 1 : 0);
