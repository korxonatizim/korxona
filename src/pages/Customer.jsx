import { useState } from 'react';
import { Glyph, Icon } from '../icons.jsx';
import { api, cartLines, cartSub, useStore } from '../store.jsx';
import { BackLink, Badge, CustomerShell, DueText, Empty, Field, Link, MapLinks, Modal, Qty, Steps } from '../ui.jsx';
import { DELIVERY_FEE, fdate, fday, fmt, pack, payLabel, som, stockState } from '../data.js';
import { downloadReceipt } from '../pdf.js';
import { go } from '../router.js';

/* ---------- Katalog ---------- */
export function Catalog() {
  const { s, a } = useStore();
  const [q, setQ] = useState('');
  const list = s.products.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <CustomerShell active="catalog">
      <div className="pg-h wrapm">
        <div className="col" style={{ gap: 4 }}><h1 className="h1">Mahsulotlar</h1><p className="muted p0">Yangi va sifatli mahsulotlarni tanlang — biz manzilingizga yetkazamiz.</p></div>
        <div className="srch"><span className="lead-ic"><Icon n="search" /></span><input className="inp" type="search" aria-label="Mahsulot qidirish" placeholder="Mahsulot nomi bo'yicha qidirish" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>
      <div className="sm muted">{list.length} ta mahsulot topildi</div>
      {list.length === 0 ? <div className="card pad center muted">Hech narsa topilmadi. Boshqa nom bilan qidirib ko'ring.</div> : (
        <div className="g4 cat-grid">
          {list.map((p) => {
            const off = stockState(p) === 'out';
            const line = s.cart.find((c) => c.pid === p.id);
            return (
              <article key={p.id} className={'pc' + (off ? ' off' : '')}>
                <Link to={'product-' + p.id} className={'img ' + p.tone} aria-label={p.name + " haqida ma'lumot"}><Glyph g={p.glyph} /></Link>
                <div className="body">
                  <div><Link to={'product-' + p.id} className="pn">{p.name}</Link><div className="muted sm">{p.desc || pack(p.unit)}</div></div>
                  <div className="row"><div className="pr">{fmt(p.price)} so'm</div><span className="sp" />{off ? <span className="bdg b-err">Tugagan</span> : <span className="bdg b-ok">Mavjud</span>}</div>
                  {off ? <button type="button" className="btn btn-off btn-block" disabled>Savatga qo'shish</button>
                    : line ? <Qty value={line.qty} max={p.stock} onChange={(n) => a.setQty(p.id, n)} />
                      : <button type="button" className="btn btn-p btn-block" onClick={() => { a.addCart(p.id); a.notify('ok', "Savatga qo'shildi", p.name); }}><Icon n="cart" sm />Savatga qo'shish</button>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </CustomerShell>
  );
}

/* ---------- Mahsulot haqida ---------- */
export function ProductDetail({ id }) {
  const { s, a } = useStore();
  const p = s.products.find((x) => x.id === id);
  if (!p) return <CustomerShell active="catalog"><Empty icon="search" title="Mahsulot topilmadi"><Link to="catalog" className="btn btn-p">Mahsulotlarga qaytish</Link></Empty></CustomerShell>;
  const off = stockState(p) === 'out';
  const line = s.cart.find((c) => c.pid === p.id);
  return (
    <CustomerShell active="catalog">
      <BackLink to="catalog">Mahsulotlar</BackLink>
      <div className="pdet">
        <div className={'pdet-img ' + p.tone}><Glyph g={p.glyph} /></div>
        <section className="card pad col" style={{ gap: 16 }}>
          <div className="col" style={{ gap: 4 }}><h1 className="h1">{p.name}</h1>{p.desc && <p className="muted p0">{p.desc}</p>}</div>
          <div className="pr-l">{fmt(p.price)} so'm <small className="muted">/ {pack(p.unit)}</small></div>
          <div className="kv sm"><span className="k">Holati</span>{off ? <span className="bdg b-err">Tugagan</span> : <span className="bdg b-ok">Mavjud</span>}</div>
          <div className="kv sm"><span className="k">Yetkazib berish</span><span className="b">{som(DELIVERY_FEE)}</span></div>
          {off ? <button type="button" className="btn btn-off btn-block" disabled>Savatga qo'shish</button>
            : line ? <div className="row"><Qty value={line.qty} max={p.stock} onChange={(n) => a.setQty(p.id, n)} /><span className="sp" /><Link to="cart" className="btn btn-p">Savatga o'tish<Icon n="arrow" sm /></Link></div>
              : <button type="button" className="btn btn-p btn-block" onClick={() => { a.addCart(p.id); a.notify('ok', "Savatga qo'shildi", p.name); }}><Icon n="cart" sm />Savatga qo'shish</button>}
        </section>
      </div>
    </CustomerShell>
  );
}

/* ---------- Qo'llab-quvvatlash ---------- */
export function Support() {
  const { s, a, me } = useStore();
  const [text, setText] = useState('');
  const msgs = s.support.filter((m) => m.uid === me.id);
  const send = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    a.sendSupport(text.trim());
    setText('');
  };
  return (
    <CustomerShell active="support">
      <div className="col" style={{ gap: 4 }}><h1 className="h1">Qo'llab-quvvatlash</h1><p className="muted p0">Savolingizni yozing, admin shu yerda javob beradi.</p></div>
      <section className="card chat">
        <div className="chat-b" aria-live="polite">
          <div className="msg"><span className="b xs">Admin</span>Assalomu alaykum! Savolingiz bo'lsa, shu yerga yozing.</div>
          {msgs.map((m) => <div key={m.id} className={'msg' + (m.from === 'mijoz' ? ' me' : '')}>{m.from !== 'mijoz' && <span className="b xs">Admin</span>}{m.text}<span className="tm">{fdate(m.at)}</span></div>)}
        </div>
        <form className="chat-f" onSubmit={send}>
          <input className="inp" aria-label="Xabar" placeholder="Xabaringizni yozing" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
          <button type="submit" className="btn btn-p" aria-label="Yuborish"><Icon n="send" sm /></button>
        </form>
      </section>
    </CustomerShell>
  );
}

/* ---------- Savat ---------- */
function Summary({ s, children }) {
  const sub = cartSub(s);
  const n = s.cart.reduce((t, c) => t + c.qty, 0);
  return (
    <section className="card pad col sticky" style={{ gap: 16 }}>
      <h2 className="h3">Buyurtma xulosasi</h2>
      <div className="sr"><span>Mahsulotlar ({n} ta)</span><span className="nowrap">{som(sub)}</span></div>
      <div className="sr"><span>Yetkazib berish</span><span className="nowrap">{som(DELIVERY_FEE)}</span></div>
      <div className="sr tot"><span>Jami</span><span className="nowrap">{som(sub + DELIVERY_FEE)}</span></div>
      {children}
    </section>
  );
}

export function Cart() {
  const { s, a, me } = useStore();
  const lines = cartLines(s);
  const [open, setOpen] = useState(false);
  const [addr, setAddr] = useState(s.checkout?.address ?? me.address ?? '');
  const [phone, setPhone] = useState(s.checkout?.phone ?? me.phone ?? '');
  const [err, setErr] = useState({});
  const [gps, setGps] = useState(s.checkout?.lat != null ? { lat: s.checkout.lat, lng: s.checkout.lng } : null);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [gpsErr, setGpsErr] = useState('');
  const locate = () => {
    if (!navigator.geolocation) { setGpsErr("Bu brauzer joylashuvni aniqlay olmaydi. Manzilni yozing."); return; }
    setGpsBusy(true); setGpsErr('');
    navigator.geolocation.getCurrentPosition(async (p) => {
      const { latitude: lat, longitude: lng, accuracy } = p.coords;
      setGps({ lat, lng, acc: Math.round(accuracy) });
      try {
        const r = await api(`/geo/reverse?lat=${lat}&lng=${lng}`);
        setAddr(r.address); setErr((x) => ({ ...x, addr: '' }));
      } catch (e) { setGpsErr('Joylashuv olindi, lekin manzil matni topilmadi. Uni qo\'lda yozing.'); }
      setGpsBusy(false);
    }, (e) => {
      setGpsBusy(false);
      setGpsErr(e.code === 1 ? 'Joylashuvga ruxsat berilmadi. Brauzerda ruxsat bering yoki manzilni yozing.' : 'Joylashuv aniqlanmadi. Qayta urinib ko\'ring yoki manzilni yozing.');
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  };
  const next = () => {
    const x = {};
    if (addr.trim().length < 8) x.addr = "Yetkazib berish manzilini to'liq kiriting";
    if (phone.replace(/\D/g, '').length < 9) x.phone = "Telefon raqamini to'g'ri kiriting";
    if (Object.keys(x).length) { setErr(x); return; }
    a.setCheckout({ address: addr.trim(), phone: phone.trim(), lat: gps?.lat, lng: gps?.lng });
    go('payment');
  };
  return (
    <CustomerShell active="cart">
      <Steps cur={0} />
      <div className="col" style={{ gap: 4 }}><h1 className="h1">Savat</h1>{lines.length > 0 && <p className="muted p0">{lines.length} xil mahsulot tanlandi. Miqdorni o'zgartirishingiz mumkin.</p>}</div>
      {lines.length === 0 ? (
        <Empty icon="cart" title="Savat bo'sh" text="Katalogdan kerakli mahsulotlarni tanlang."><Link to="catalog" className="btn btn-p">Katalogga o'tish</Link></Empty>
      ) : (
        <div className="cart">
          <section className="card" style={{ overflow: 'hidden' }}>
            <div className="ch"><h2 className="h3 p0">Tanlangan mahsulotlar</h2><Link to="catalog" className="btn btn-s btn-sm"><Icon n="back" sm />Katalogga qaytish</Link></div>
            {lines.map(({ p, qty }) => (
              <div key={p.id} className="li cart-li">
                <div className={'th ' + p.tone}><Glyph g={p.glyph} /></div>
                <div className="col grow" style={{ gap: 0 }}><span className="b">{p.name}</span><span className="muted sm">{pack(p.unit)} · {fmt(p.price)} so'm</span></div>
                <Qty value={qty} max={p.stock} onChange={(n) => a.setQty(p.id, n)} />
                <span className="b nowrap li-sum">{som(p.price * qty)}</span>
                <button type="button" className="ib" aria-label={p.name + " o'chirish"} onClick={() => a.delCart(p.id)}><Icon n="trash" /></button>
              </div>
            ))}
          </section>
          <Summary s={s}>
            <button type="button" className="btn btn-p btn-block" onClick={() => setOpen(true)}>Buyurtma berish<Icon n="arrow" sm /></button>
            <p className="xs muted p0 center">Buyurtma berishdan oldin manzilni tasdiqlaysiz.</p>
          </Summary>
        </div>
      )}
      {open && (
        <Modal title="Buyurtmani tasdiqlash" onClose={() => setOpen(false)} foot={<><button type="button" className="btn btn-s" onClick={() => setOpen(false)}>Bekor qilish</button><button type="button" className="btn btn-p" onClick={next}><Icon n="check" sm />To'lovga o'tish</button></>}>
          <button type="button" className="btn btn-s btn-block" onClick={locate} disabled={gpsBusy}><Icon n="gps" sm />{gpsBusy ? 'Aniqlanmoqda…' : 'Manzilni GPS dan olish'}</button>
          {gpsErr && <div className="help err" role="alert"><Icon n="alert" sm />{gpsErr}</div>}
          {gps && <div className="gps-ok"><Icon n="check" sm /><span className="grow">GPS joylashuv olindi{gps.acc ? ' (±' + gps.acc + ' m)' : ''}. Uy yoki xonadonni qo'shib yozishingiz mumkin.</span><button type="button" className="ib" style={{ width: 32, height: 32, color: 'inherit' }} aria-label="GPS joylashuvni olib tashlash" onClick={() => setGps(null)}><Icon n="x" sm /></button></div>}
          <Field id="co-addr" label="Yetkazib berish manzili" error={err.addr}><input id="co-addr" className={'inp' + (err.addr ? ' err' : '')} value={addr} onChange={(e) => { setAddr(e.target.value); setErr({ ...err, addr: '' }); }} placeholder="Shahar, tuman, ko'cha, uy" autoComplete="street-address" /></Field>
          <Field id="co-phone" label="Aloqa telefoni" error={err.phone}><input id="co-phone" className={'inp' + (err.phone ? ' err' : '')} value={phone} onChange={(e) => { setPhone(e.target.value); setErr({ ...err, phone: '' }); }} inputMode="tel" autoComplete="tel" /></Field>
          <div className="col" style={{ gap: 12 }}>
            <div className="sr"><span>Mahsulotlar ({lines.reduce((t, l) => t + l.qty, 0)} ta)</span><span className="nowrap">{som(cartSub(s))}</span></div>
            <div className="sr"><span>Yetkazib berish</span><span className="nowrap">{som(DELIVERY_FEE)}</span></div>
            <div className="sr tot"><span>Jami summa</span><span className="nowrap">{som(cartSub(s) + DELIVERY_FEE)}</span></div>
          </div>
          <p className="xs muted p0">Tasdiqlagach to'lov sahifasiga o'tasiz. To'lovdan so'ng buyurtma admin tomonidan ko'rib chiqiladi va holati "Mening buyurtmalarim" bo'limida ko'rinadi.</p>
        </Modal>
      )}
    </CustomerShell>
  );
}

/* ---------- To'lov ---------- */
const METHODS = [['card', 'card', 'Plastik karta', 'Uzcard yoki Humo'], ['payme', 'wallet', 'Payme', "Ilova orqali to'lash"], ['click', 'phone', 'Click', "Ilova orqali to'lash"]];

export function Payment() {
  const { s, a, me } = useStore();
  const lines = cartLines(s);
  const [m, setM] = useState('card');
  const [f, setF] = useState({ holder: me.name.toUpperCase(), num: '8600 0000 0000 4242', exp: '12/28', cvv: '123' });
  const [er, setEr] = useState({});
  const [busy, setBusy] = useState(false);
  if (lines.length === 0) return <CustomerShell active="cart"><Steps cur={1} /><Empty icon="cart" title="Savat bo'sh" text="To'lov uchun avval mahsulot tanlang."><Link to="catalog" className="btn btn-p">Katalogga o'tish</Link></Empty></CustomerShell>;
  const sub = cartSub(s), total = sub + DELIVERY_FEE;
  const info = s.checkout || { address: me.address, phone: me.phone };
  const setField = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setEr({ ...er, [k]: '' }); };
  const pay = async () => {
    const x = {};
    if (m === 'card') {
      if (f.num.replace(/\D/g, '').length !== 16) x.num = "Karta raqami 16 ta raqamdan iborat bo'lishi kerak";
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.exp)) x.exp = 'OO/YY ko\'rinishida kiriting';
      if (!/^\d{3}$/.test(f.cvv)) x.cvv = '3 ta raqam';
      if (f.holder.trim().length < 3) x.holder = 'Karta egasini kiriting';
    }
    if (Object.keys(x).length) { setEr(x); return; }
    setBusy(true);
    const last4 = m === 'card' ? f.num.replace(/\D/g, '').slice(-4) : '';
    const brand = f.num.replace(/\D/g, '').startsWith('9860') ? 'Humo' : 'Uzcard';
    const id = await a.place({ ...info, method: m, last4, brand: m === 'card' ? brand : undefined });
    if (!id) { setBusy(false); return; }
    a.notify('ok', "To'lov qabul qilindi", 'Buyurtma #' + id + " ko'rib chiqilmoqda");
    go('receipt-' + id);
  };
  return (
    <CustomerShell active="cart">
      <BackLink to="cart">Savatga qaytish</BackLink>
      <Steps cur={1} />
      <div className="col" style={{ gap: 4 }}><h1 className="h1">To'lov</h1><p className="muted p0">Buyurtmani to'lang — to'lovdan so'ng chek PDF ko'rinishida beriladi.</p></div>
      <div className="split">
        <div className="col" style={{ gap: 24 }}>
          <section className="col" style={{ gap: 12 }}>
            <h2 className="h3">To'lov usuli</h2>
            {METHODS.map(([k, ic, t, d]) => (
              <button key={k} type="button" className={'pick' + (m === k ? ' on' : '')} onClick={() => setM(k)} aria-pressed={m === k}>
                <span className="radio" /><Icon n={ic} /><div className="col grow" style={{ gap: 0 }}><span className="b">{t}</span><span className="muted xs">{d}</span></div>
              </button>
            ))}
          </section>
          {m === 'card' ? (
            <section className="card pad frm">
              <h2 className="h3">Karta ma'lumotlari</h2>
              <Field id="pm-holder" label="Karta egasi" error={er.holder}><input id="pm-holder" className={'inp' + (er.holder ? ' err' : '')} value={f.holder} onChange={setField('holder')} placeholder="ISM FAMILIYA" autoComplete="cc-name" /></Field>
              <Field id="pm-num" label="Karta raqami" error={er.num}><input id="pm-num" className={'inp' + (er.num ? ' err' : '')} value={f.num} onChange={setField('num')} placeholder="0000 0000 0000 0000" inputMode="numeric" autoComplete="cc-number" /></Field>
              <div className="two">
                <Field id="pm-exp" label="Amal qilish muddati" error={er.exp}><input id="pm-exp" className={'inp' + (er.exp ? ' err' : '')} value={f.exp} onChange={setField('exp')} placeholder="OO/YY" autoComplete="cc-exp" /></Field>
                <Field id="pm-cvv" label="CVV" error={er.cvv}><input id="pm-cvv" className={'inp' + (er.cvv ? ' err' : '')} type="password" value={f.cvv} onChange={setField('cvv')} placeholder="•••" inputMode="numeric" autoComplete="cc-csc" /></Field>
              </div>
              <p className="xs muted p0">Namuna sahifa: haqiqiy to'lov amalga oshirilmaydi, karta ma'lumotlari saqlanmaydi.</p>
            </section>
          ) : (
            <section className="card pad col">
              <h2 className="h3">{m === 'click' ? 'Click' : 'Payme'} orqali to'lash</h2>
              <p className="muted sm p0">"To'lash" tugmasini bosganingizda {m === 'click' ? 'Click' : 'Payme'} ilovasiga yo'naltirilasiz. Bu ulanish keyingi bosqichda qo'shiladi; hozircha namunaviy to'lov sahifasi ishlaydi.</p>
            </section>
          )}
        </div>
        <div className="col" style={{ gap: 24 }}>
          <section className="card pad col sticky" style={{ gap: 12 }}>
            <div className="row"><h2 className="h3">Buyurtmangiz</h2><span className="sp" /><span className="muted sm">{lines.length} xil · {lines.reduce((t, l) => t + l.qty, 0)} ta</span></div>
            {lines.map(({ p, qty }) => <div key={p.id} className="kv sm"><span>{p.name} · {qty} × {fmt(p.price)}</span><span className="b nowrap">{som(p.price * qty)}</span></div>)}
            <div className="sr sm"><span>Yetkazib berish</span><span className="nowrap">{som(DELIVERY_FEE)}</span></div>
            <div className="sr tot"><span>To'lanadigan summa</span><span className="nowrap">{som(total)}</span></div>
            <div className="row" style={{ alignItems: 'flex-start', gap: 8 }}><Icon n="pin" sm style={{ color: 'var(--p)', marginTop: 2 }} /><span className="sm">{info.address}</span></div>
            <button type="button" className={'btn btn-block ' + (busy ? 'btn-off' : 'btn-p')} disabled={busy} onClick={pay}>{busy ? "To'lov amalga oshirilmoqda…" : <><Icon n="lock" sm />{som(total)} to'lash</>}</button>
            <Link to="cart" className="btn btn-s btn-block">Bekor qilish</Link>
          </section>
        </div>
      </div>
    </CustomerShell>
  );
}

/* ---------- Vaqt chizig'i ---------- */
export function Timeline({ o, history }) {
  if (o.status === 'cancelled') {
    return (
      <div className="tl cancel">
        <div className="st done"><span className="dot"><Icon n="check" sm /></span><div><div className="tt">To'lov qabul qilindi</div><div className="tm">{fdate(o.log.paid)}</div></div></div>
        <div className="st x"><span className="dot"><Icon n="x" sm /></span><div><div className="tt">Bekor qilindi</div><div className="tm">{fdate(o.log.cancelled)} · To'lov qaytariladi</div></div></div>
      </div>
    );
  }
  const l = o.log, wait = 'Kutilmoqda';
  const rows = history ? [
    ["Ko'rib chiqilmoqda", fdate(l.paid) + " — to'lov qabul qilindi"],
    ['Tasdiqlandi', l.confirmed ? fdate(l.confirmed) + ' — admin tasdiqladi' : wait],
    ["Yo'lda", l.onway ? fdate(l.onway) : o.cid ? "Yetkazuvchi yo'lga chiqishi kutilmoqda" : 'Yetkazuvchi tayinlanishi kutilmoqda'],
    ['Yetkazildi', l.delivered ? fdate(l.delivered) : o.due ? fdate(o.due) + ' gacha yetkaziladi' : wait],
  ] : [
    ["To'lov qabul qilindi", fdate(l.paid)],
    ["Ko'rib chiqilmoqda", l.confirmed ? fdate(l.confirmed) : 'Admin tasdiqlashini kutmoqda'],
    ["Tasdiqlandi va yetkazuvchiga yo'naltirildi", l.assigned ? fdate(l.assigned) : wait],
    ['Yetkazildi', l.delivered ? fdate(l.delivered) : wait],
  ];
  const idx = (history ? { review: 0, confirmed: 1, onway: 2, delivered: 3 } : { review: 1, confirmed: 2, onway: 2, delivered: 3 })[o.status];
  return (
    <div className="tl">
      {rows.map(([t, tm], i) => {
        const done = i < idx || (i === idx && o.status === 'delivered'), cur = i === idx && !done;
        return (
          <div key={t} className={'st' + (done ? ' done' : cur ? ' cur' : '')}>
            <span className="dot">{done ? <Icon n="check" sm /> : cur ? <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--p)' }} /> : i + 1}</span>
            <div><div className="tt">{t}</div><div className="tm">{tm}</div></div>
          </div>
        );
      })}
    </div>
  );
}

function ReceiptCard({ o }) {
  return (
    <section className="card" aria-label="To'lov cheki" style={{ overflow: 'hidden' }}>
      <div className="ch"><div className="row" style={{ gap: 12 }}><span className="lm"><Icon n="bag" /></span><div className="col" style={{ gap: 0 }}><span className="b">Korxona</span><span className="muted xs">To'lov cheki</span></div></div><span className={'bdg ' + (o.pay.status === 'paid' ? 'b-ok' : 'b-err')}>{o.pay.status === 'paid' ? "To'langan" : 'Qaytarilgan'}</span></div>
      <div className="pad col" style={{ gap: 12 }}>
        <div className="kv sm"><span className="k">Chek raqami</span><span className="b">{o.pay.receipt}</span></div>
        <div className="kv sm"><span className="k">Sana va vaqt</span><span className="b">{fdate(o.log.paid)}</span></div>
        <div className="kv sm"><span className="k">Buyurtma</span><span className="b">#{o.id}</span></div>
        <div className="kv sm"><span className="k">To'lovchi</span><span className="b">{o.name}</span></div>
        <div className="kv sm"><span className="k">To'lov usuli</span><span className="b">{payLabel(o.pay)}</span></div>
      </div>
      <hr className="hr" />
      <div className="pad col" style={{ gap: 12 }}>
        {o.items.map((i) => <div key={i.pid} className="kv sm"><span>{i.name} · {i.qty} × {fmt(i.price)} so'm</span><span className="b nowrap">{som(i.price * i.qty)}</span></div>)}
        <div className="sr"><span>Yetkazib berish</span><span className="nowrap">{som(o.fee)}</span></div>
        <div className="sr tot"><span>Jami to'langan</span><span className="nowrap">{som(o.total)}</span></div>
      </div>
    </section>
  );
}

export function PdfButton({ o, block = true, kind = 'btn-p', label = 'Chekni PDF yuklab olish' }) {
  const { a } = useStore();
  const [busy, setBusy] = useState(false);
  const click = async () => {
    setBusy(true);
    try {
      const r = await downloadReceipt(o);
      if (r === 'saved') a.notify('ok', 'Chek tayyor', 'Chek-' + o.id + '.pdf');
      else if (r === 'error') a.notify('err', 'Chekni yuklab bo\'lmadi', "Qayta urinib ko'ring");
    } catch (e) { a.notify('err', 'Chekni yaratib bo\'lmadi', String(e && e.message || e)); }
    setBusy(false);
  };
  return <button type="button" className={'btn ' + kind + (block ? ' btn-block' : '')} onClick={click} disabled={busy}><Icon n="dl" sm />{busy ? 'Tayyorlanmoqda…' : label}</button>;
}

/* ---------- Chek ---------- */
export function Receipt({ id }) {
  const { s, me } = useStore();
  const o = s.orders.find((x) => x.id === id && x.uid === me.id);
  if (!o) return <CustomerShell active="orders"><Empty icon="list" title="Buyurtma topilmadi"><Link to="orders" className="btn btn-p">Mening buyurtmalarim</Link></Empty></CustomerShell>;
  return (
    <CustomerShell active="orders">
      <Steps cur={3} />
      <div className="row" style={{ gap: 16, alignItems: 'center' }}>
        <span className="okmark"><Icon n="check" lg /></span>
        <div className="col" style={{ gap: 4 }}><h1 className="h1">To'lov muvaffaqiyatli amalga oshirildi</h1><p className="muted p0">Buyurtmangiz #{o.id} qabul qilindi va admin tomonidan ko'rib chiqilmoqda.</p></div>
      </div>
      <div className="split">
        <ReceiptCard o={o} />
        <div className="col" style={{ gap: 24 }}>
          <section className="card pad col" style={{ gap: 12 }}>
            <h2 className="h3">Chek</h2>
            <PdfButton o={o} />
            <Link to="orders" className="btn btn-s btn-block">Mening buyurtmalarim</Link>
            <Link to="catalog" className="lnk center">Katalogga qaytish</Link>
          </section>
          <section className="card pad col" style={{ gap: 16 }}>
            <div className="row"><h2 className="h3">Buyurtma holati</h2><span className="sp" /><Badge status={o.status} /></div>
            <Timeline o={o} />
          </section>
        </div>
      </div>
    </CustomerShell>
  );
}

/* ---------- Buyurtmalarim ---------- */
export function Orders() {
  const { s, me } = useStore();
  const mine = s.orders.filter((o) => o.uid === me.id).sort((x, y) => y.at - x.at);
  return (
    <CustomerShell active="orders">
      <div className="pg-h">
        <div className="col" style={{ gap: 4 }}><h1 className="h1">Mening buyurtmalarim</h1><p className="muted p0 only-d">Barcha buyurtmalaringiz va ularning joriy holati.</p><p className="muted p0 only-m osub">Buyurtmalar va ularning holati</p></div>
        <Link to="catalog" className="btn btn-p only-d">Yangi buyurtma</Link>
      </div>
      {mine.length === 0 ? <Empty icon="list" title="Buyurtmalar yo'q" text="Birinchi buyurtmangizni katalogdan bering."><Link to="catalog" className="btn btn-p">Katalogga o'tish</Link></Empty> : (<>
        <div className="card tw only-d">
          <table className="tbl">
            <thead><tr><th>ID</th><th>Sana</th><th>Holat</th><th>Yetkazish muddati</th><th className="r">Jami summa</th><th className="r"><span className="sr-only">Amal</span></th></tr></thead>
            <tbody>
              {mine.map((o) => (
                <tr key={o.id}>
                  <td><Link to={'order-' + o.id} className="lnk">#{o.id}</Link></td><td>{fday(o.at)}</td><td><Badge status={o.status} /></td>
                  <td>{o.due && o.status !== 'cancelled' ? <DueText o={o} /> : <span className="muted">—</span>}</td>
                  <td className="r b nowrap">{som(o.total)}</td>
                  <td className="r"><Link to={'order-' + o.id} className="btn btn-s btn-sm">Tafsilot<Icon n="chev" sm /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <section className="card only-m olist" style={{ overflow: 'hidden' }}>
          {mine.map((o) => (
            <Link key={o.id} to={'order-' + o.id} className="li order-li">
              <div className="col grow" style={{ gap: 2 }}><span className="b">#{o.id}</span><span className="muted xs">{fday(o.at)}</span></div>
              <div className="col" style={{ gap: 6, alignItems: 'flex-end' }}><span className="b nowrap">{som(o.total)}</span><Badge status={o.status} /></div>
              <Icon n="chev" style={{ color: 'var(--mute)' }} />
            </Link>
          ))}
        </section>
      </>)}
    </CustomerShell>
  );
}

/* ---------- Buyurtma tafsiloti ---------- */
export function OrderDetail({ id }) {
  const { s, a, me } = useStore();
  const o = s.orders.find((x) => x.id === id && x.uid === me.id);
  if (!o) return <CustomerShell active="orders"><Empty icon="list" title="Buyurtma topilmadi"><Link to="orders" className="btn btn-p">Mening buyurtmalarim</Link></Empty></CustomerShell>;
  const courier = o.cid ? s.users.find((u) => u.id === o.cid) : null;
  const canCancel = o.status === 'review' || o.status === 'confirmed';
  const cancel = () => {
    if (!window.confirm('Buyurtma #' + o.id + ' bekor qilinsinmi? To\'lov qaytariladi.')) return;
    a.cancel(o.id);
    a.notify('warn', 'Buyurtma bekor qilindi', "To'lov qaytariladi");
  };
  return (
    <CustomerShell active="orders">
      <div className="col" style={{ gap: 12 }}>
        <BackLink to="orders">Mening buyurtmalarim</BackLink>
        <div className="pg-h wrapm">
          <div className="row" style={{ gap: 16 }}><h1 className="h1">Buyurtma #{o.id}</h1><Badge status={o.status} /></div>
          {canCancel && <button type="button" className="btn btn-dl" onClick={cancel}><Icon n="x" sm />Bekor qilish</button>}
        </div>
        {canCancel && <p className="muted p0 sm">Buyurtma yo'lga chiqmaguncha uni bekor qilishingiz mumkin.</p>}
      </div>
      <div className="split">
        <div className="col" style={{ gap: 24 }}>
          <section className="card">
            <div className="ch"><h2 className="h3 p0">Holat tarixi</h2></div>
            <div className="pad"><Timeline o={o} history /></div>
          </section>
          <section className="card" style={{ overflow: 'hidden' }}>
            <div className="ch"><h2 className="h3 p0">Buyurtma tarkibi</h2></div>
            {o.items.map((i) => (
              <div key={i.pid} className="li"><div className={'th s ' + i.tone}><Glyph g={i.glyph} /></div><div className="col grow" style={{ gap: 0 }}><span className="b">{i.name}</span><span className="muted sm">{pack(i.unit)}</span></div><span className="muted nowrap hm">{i.qty} × {som(i.price)}</span><span className="b nowrap">{som(i.price * i.qty)}</span></div>
            ))}
          </section>
        </div>
        <aside className="card pad col" style={{ gap: 16 }}>
          <h2 className="h3">Buyurtma ma'lumotlari</h2>
          <div className="kv sm"><span className="k">Sana</span><span className="b">{fday(o.at)}</span></div>
          <div className="kv sm"><span className="k">Yetkazuvchi</span>{courier ? <span className="b">{courier.name}</span> : <span className="muted">Tayinlanmagan</span>}</div>
          {courier && <div className="kv sm"><span className="k">Yetkazuvchi telefoni</span><span className="b">{courier.phone}</span></div>}
          {o.due && o.status !== 'cancelled' && <div className="kv sm"><span className="k">Yetkazish muddati</span><DueText o={o} /></div>}
          <div className="kv sm"><span className="k">To'lov</span><span className={'bdg ' + (o.pay.status === 'paid' ? 'b-ok' : 'b-err')}>{o.pay.status === 'paid' ? "To'langan" : 'Qaytarilgan'}</span></div>
          <div className="col" style={{ gap: 4 }}><span className="muted sm">Yetkazib berish manzili</span>
            <div className="row" style={{ alignItems: 'flex-start', gap: 8 }}><Icon n="pin" sm style={{ color: 'var(--p)', marginTop: 2 }} /><span className="sm">{o.address}</span></div>{o.geo && <span className="muted xs">GPS bilan belgilangan</span>}</div>
          <hr className="hr" />
          <div className="sr"><span>Mahsulotlar</span><span className="nowrap">{som(o.sub)}</span></div>
          <div className="sr"><span>Yetkazib berish</span><span className="nowrap">{som(o.fee)}</span></div>
          <div className="sr tot"><span>Jami</span><span className="nowrap">{som(o.total)}</span></div>
          <PdfButton o={o} kind="btn-s" label="To'lov chekini yuklash (PDF)" />
        </aside>
      </div>
    </CustomerShell>
  );
}
