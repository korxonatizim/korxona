export const DELIVERY_FEE = 12000;
export const p2 = (n) => String(n).padStart(2, '0');
export const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const som = (n) => fmt(n) + " so'm";
export const fdate = (t) => {
  const d = new Date(t);
  return `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()}, ${p2(d.getHours())}:${p2(d.getMinutes())}`;
};
export const receiptNo = (id) => 'CH-' + String(id).padStart(6, '0');
export const initials = (name) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

export const STATUS = {
  review: { t: "Ko'rib chiqilmoqda", c: 'b-gray' },
  confirmed: { t: 'Tasdiqlandi', c: 'b-blue' },
  onway: { t: "Yo'lda", c: 'b-warn' },
  delivered: { t: 'Yetkazildi', c: 'b-ok' },
  cancelled: { t: 'Bekor qilindi', c: 'b-err' },
};
export const STEPS = ['Tayinlangan', 'Qabul qilindi', "Yo'lda", 'Yetkazildi'];
export const ROLE = { mijoz: 'Mijoz', admin: 'Admin', courier: 'Yetkazib beruvchi', counter: 'Hisoblovchi' };
export const UNITS = ['dona', 'kg', 'litr', 'metr', 'quti', 'qop'];
export const VEHICLES = ['Yengil mashina', 'Yuk mashina'];
export const GLYPH_TONE = { olma: 'tn-g', banan: 'tn-b', pomidor: 'tn-g', sut: 'tn-b', tuxum: 'tn-y', non: 'tn-o', guruch: 'tn-s', yog: 'tn-o' };

export const pack = (u) => (/^\d/.test(u) ? u : '1 ' + u);
export const pname = (p) => (p.name.includes('(') ? p.name : p.name + ' (' + pack(p.unit) + ')');
export const sku = (p) => p.sku;
export function validBarcode(c) {
  if (!/^(\d{8}|\d{13})$/.test(c)) return false;
  const d = [...c].map(Number);
  const chk = d.pop();
  const sum = d.reverse().reduce((t, x, i) => t + x * (i % 2 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10 === chk;
}
// datetime-local maydoni uchun mahalliy vaqt
export const localDT = (d) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
export const isLate = (o) => !!o.due && !['delivered', 'cancelled'].includes(o.status) && Date.now() > o.due;
export const payLabel = (pay) => (pay.method === 'card' ? (pay.brand || 'Karta') + ' •••• ' + pay.last4 : pay.method === 'click' ? 'Click' : 'Payme');
export const fday = (t) => fdate(t).slice(0, 10);
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
export const flong = (t) => { const d = new Date(t); return d.getDate() + '-' + MONTHS[d.getMonth()] + ', ' + d.getFullYear(); };
export const stockState = (p) => (p.stock <= 0 ? 'out' : p.stock <= p.min ? 'low' : 'ok');
