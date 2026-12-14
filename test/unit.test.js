// Unit testlar: server/util.js funksiyalari alohida tekshiriladi
import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword, sameSecret, normalizePhone, validBarcode, maskPhone } from '../server/util.js';

// Har bir qadamni o'zbekcha chiqaradi va natijani tekshiradi
function tekshir(nima, olingan, kutilgan) {
  console.log(`\n  > ${nima}`);
  console.log(`    Kutilgan: ${JSON.stringify(kutilgan)}`);
  console.log(`    Olingan:  ${JSON.stringify(olingan)}`);
  expect(olingan).toEqual(kutilgan);
  console.log("    Xulosa:   TO'G'RI");
}

describe('Telefon raqami', () => {
  it("9 xonali raqamga +998 qo'shadi", () => {
    tekshir("'90 123 45 67' raqamiga +998 qo'shilishi", normalizePhone('90 123 45 67'), '+998901234567');
  });
  it('qavs va chiziqchalarni olib tashlaydi', () => {
    tekshir('Qavs va chiziqchalarni tozalash', normalizePhone('+998 (90) 123-45-67'), '+998901234567');
  });
  it("noto'g'ri raqamga null qaytaradi", () => {
    tekshir("Qisqa raqam '12345' rad etilishi", normalizePhone('12345'), null);
    tekshir("Bo'sh raqam rad etilishi", normalizePhone(''), null);
  });
  it('raqamni yashirib ko\'rsatadi', () => {
    tekshir('Raqamni yashirib ko\'rsatish', maskPhone('+998901234567'), '+99890 *** ** 67');
  });
});

describe('Shtrix-kod', () => {
  it("to'g'ri EAN-13 va EAN-8 ni qabul qiladi", () => {
    tekshir("To'g'ri EAN-13 kod", validBarcode('4006381333931'), true);
    tekshir("To'g'ri EAN-8 kod", validBarcode('96385074'), true);
  });
  it("noto'g'ri kodni rad etadi", () => {
    tekshir("Nazorat raqami xato kod", validBarcode('4006381333932'), false);
    tekshir("Harfli kod", validBarcode('abc'), false);
  });
});

describe('Parol', () => {
  it("to'g'ri parolni tasdiqlaydi, noto'g'risini rad etadi", async () => {
    const hash = await hashPassword('parol12345');
    tekshir('Parol ochiq holda saqlanmasligi', hash.includes('parol12345'), false);
    tekshir("To'g'ri parol qabul qilinishi", await verifyPassword('parol12345', hash), true);
    tekshir("Noto'g'ri parol rad etilishi", await verifyPassword('boshqa-parol', hash), false);
  });
  it('maxfiy qiymatlarni solishtiradi', () => {
    tekshir('Bir xil maxfiy qiymatlar', sameSecret('abc', 'abc'), true);
    tekshir('Har xil maxfiy qiymatlar', sameSecret('abc', 'abd'), false);
  });
});