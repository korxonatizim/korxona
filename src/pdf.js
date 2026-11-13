import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { fdate, fmt, receiptNo } from './data.js';

// Helvetica (WinAnsi) faqat lotin harflarini biladi: boshqa belgilar almashtiriladi
const clean = (t) => String(t).replace(/[ʻʼ‘’`]/g, "'").replace(/[^\x20-\x7E\xA0-\xFF•]/g, '?');
const METHOD = { card: 'Plastik karta', payme: 'Payme', click: 'Click' };

export async function buildReceipt(o) {
  const doc = await PDFDocument.create();
  doc.setTitle('Tolov cheki ' + receiptNo(o.id));
  doc.setProducer('Korxona');
  const W = 419.53, H = 595.28, X = 32;
  const page = doc.addPage([W, H]);
  const reg = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.059, 0.09, 0.165), mute = rgb(0.345, 0.396, 0.475), line = rgb(0.886, 0.91, 0.941), blue = rgb(0.145, 0.388, 0.922), green = rgb(0.086, 0.396, 0.204);

  const text = (t, x, y, { size = 10, font = reg, color = ink, align = 'left' } = {}) => {
    t = clean(t);
    const w = font.widthOfTextAtSize(t, size);
    page.drawText(t, { x: align === 'right' ? x - w : x, y, size, font, color });
  };
  const rule = (y) => page.drawLine({ start: { x: X, y }, end: { x: W - X, y }, thickness: 0.8, color: line });

  page.drawRectangle({ x: 0, y: H - 86, width: W, height: 86, color: blue });
  page.drawRectangle({ x: X, y: H - 62, width: 30, height: 30, color: rgb(1, 1, 1) });
  text('B', X + 10.5, H - 52, { size: 16, font: bold, color: blue });
  text('Korxona', X + 42, H - 48, { size: 17, font: bold, color: rgb(1, 1, 1) });
  text("To'lov cheki", X + 42, H - 64, { size: 10, color: rgb(0.86, 0.92, 1) });
  const ok = "TO'LANGAN", rf = 'QAYTARILGAN';
  const lbl = o.pay.status === 'refunded' ? rf : ok;
  const bw = bold.widthOfTextAtSize(lbl, 9) + 18;
  page.drawRectangle({ x: W - X - bw, y: H - 58, width: bw, height: 22, color: o.pay.status === 'refunded' ? rgb(1, 0.89, 0.89) : rgb(0.863, 0.988, 0.906) });
  text(lbl, W - X - bw + 9, H - 51, { size: 9, font: bold, color: o.pay.status === 'refunded' ? rgb(0.72, 0.11, 0.11) : green });

  let y = H - 118;
  const kv = (k, v) => { text(k, X, y, { color: mute }); text(v, W - X, y, { font: bold, align: 'right' }); y -= 19; };
  kv('Chek raqami', o.pay.receipt || receiptNo(o.id));
  kv('Sana va vaqt', fdate(o.log.paid));
  kv('Buyurtma', '#' + o.id);
  kv("To'lovchi", o.name);
  kv('Telefon', o.phone);
  kv("To'lov usuli", (METHOD[o.pay.method] || o.pay.method) + (o.pay.last4 ? '  •••• ' + o.pay.last4 : ''));
  y -= 4; rule(y); y -= 22;

  text('MAHSULOT', X, y, { size: 8, font: bold, color: mute });
  text('SUMMA', W - X, y, { size: 8, font: bold, color: mute, align: 'right' });
  y -= 18;
  for (const it of o.items) {
    text(`${it.name}  ·  ${it.qty} x ${fmt(it.price)}`, X, y);
    text(fmt(it.price * it.qty) + " so'm", W - X, y, { font: bold, align: 'right' });
    y -= 18;
  }
  text('Yetkazib berish', X, y, { color: mute });
  text(fmt(o.fee) + " so'm", W - X, y, { align: 'right' });
  y -= 12; rule(y); y -= 24;
  text("Jami to'langan", X, y, { size: 13, font: bold });
  text(fmt(o.total) + " so'm", W - X, y, { size: 13, font: bold, align: 'right' });
  y -= 34;
  text('Yetkazib berish manzili', X, y, { size: 8, font: bold, color: mute });
  y -= 14;
  const words = clean(o.address || '-').split(' ');
  let cur = '';
  for (const w of words) {
    if (reg.widthOfTextAtSize(cur + ' ' + w, 9.5) > W - 2 * X) { text(cur.trim(), X, y, { size: 9.5 }); y -= 13; cur = w; } else cur += ' ' + w;
  }
  if (cur.trim()) text(cur.trim(), X, y, { size: 9.5 });

  rule(54);
  text("Korxona - onlayn mahsulot sotish va yetkazib berish. Bu chek namunaviy (demo) to'lov uchun.", X, 38, { size: 7.5, color: mute });
  return doc.save();
}

// Artifact ichida brauzer yuklashi bloklanadi: avval "downloads" imkoniyati, bo'lmasa oddiy havola
export async function saveFile(name, bytes) {
  try {
    const c = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
    if (c) { await c.save({ filename: name, data: bytes }); return 'saved'; }
  } catch (e) {
    if (e && e.code === 'declined') return 'declined';
  }
  try {
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return 'saved';
  } catch (e) { return 'error'; }
}
export async function downloadReceipt(o) {
  const bytes = await buildReceipt(o);
  return saveFile('Chek-' + o.id + '.pdf', bytes);
}
