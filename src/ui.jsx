import { useEffect, useState } from 'react';
import { Icon } from './icons.jsx';
import { useStore, cartCount } from './store.jsx';
import { STATUS, ROLE, fdate, initials, isLate } from './data.js';
import { go } from './router.js';

export function Link({ to, className, children, ...r }) {
  return <a href={'#' + to} className={className} {...r}>{children}</a>;
}
export function Badge({ status }) {
  const x = STATUS[status];
  return <span className={'bdg ' + x.c}>{x.t}</span>;
}
export function Logo({ to, wh }) {
  return <Link to={to} className={'logo' + (wh ? ' wh' : '')}><span className="lm"><Icon n="bag" /></span>Korxona</Link>;
}

export function Field({ id, label, help, error, children }) {
  return (
    <div className="fld">
      <label className="lbl" htmlFor={id}>{label}</label>
      {children}
      {error ? <span className="help err" role="alert"><Icon n="alert" sm />{error}</span> : help ? <span className="help">{help}</span> : null}
    </div>
  );
}
export function DueText({ o }) {
  return <span className="b nowrap" style={isLate(o) ? { color: 'var(--err-t)' } : null}>{fdate(o.due)}{isLate(o) && ' · kechikmoqda'}</span>;
}

// Yetkazuvchi GPS nuqtasiga xaritadan yo'l oladi
export function MapLinks({ o }) {
  if (!o.geo) return null;
  const p = o.geo.lat + ',' + o.geo.lng;
  return (
    <div className="row" style={{ flexWrap: 'wrap' }}>
      <a className="btn btn-s btn-sm" href={'https://yandex.uz/maps/?rtext=~' + p + '&rtt=auto'} target="_blank" rel="noreferrer"><Icon n="gps" sm />Yandex xarita</a>
      <a className="btn btn-s btn-sm" href={'https://www.google.com/maps/dir/?api=1&destination=' + p} target="_blank" rel="noreferrer"><Icon n="gps" sm />Google xarita</a>
    </div>
  );
}

function PasswordButton() {
  const { a } = useStore();
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [err, setErr] = useState('');
  const close = () => { setOpen(false); setCur(''); setNext(''); setErr(''); };
  const save = async () => {
    if (next.length < 8) { setErr('Yangi parol kamida 8 ta belgi'); return; }
    if (!(await a.changePassword(cur, next))) return;
    a.notify('ok', "Parol o'zgartirildi");
    close();
  };
  return (
    <>
      <button type="button" className="ib" onClick={() => setOpen(true)} aria-label="Parolni o'zgartirish"><Icon n="key" /></button>
      {open && (
        <Modal title="Parolni o'zgartirish" onClose={close} foot={<><button type="button" className="btn btn-s" onClick={close}>Bekor qilish</button><button type="button" className="btn btn-p" onClick={save}>Saqlash</button></>}>
          <Field id="cp-cur" label="Joriy parol"><PassInput id="cp-cur" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" /></Field>
          <Field id="cp-new" label="Yangi parol" help="Kamida 8 ta belgi" error={err}><PassInput id="cp-new" value={next} error={!!err} onChange={(e) => { setNext(e.target.value); setErr(''); }} autoComplete="new-password" /></Field>
        </Modal>
      )}
    </>
  );
}

export function ThemeToggle({ fab }) {
  const [t, setT] = useState(() => document.documentElement.dataset.theme || 'dark');
  const flip = () => {
    const n = t === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = n;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', n === 'dark' ? '#0B1220' : '#FFFFFF');
    try { localStorage.setItem('korxona.theme', n); } catch (e) { /* mavzu faqat shu oynada qoladi */ }
    setT(n);
  };
  return <button type="button" className={'ib' + (fab ? ' theme-fab' : '')} onClick={flip} aria-label={t === 'dark' ? 'Kunduzgi rejim' : 'Tungi rejim'}><Icon n={t === 'dark' ? 'sun' : 'moon'} /></button>;
}

// +998 o'zgarmaydi: maydonda faqat keyingi 9 ta raqam saqlanadi
const groupPhone = (d) => [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ');
export function PhoneInput({ id, value, onChange, error }) {
  const change = (e) => {
    const d = e.target.value.replace(/\D/g, '');
    onChange(d.length > 9 ? d.slice(-9) : d);
  };
  return (
    <div className="inw ph">
      <span className="ph-pre" aria-hidden="true">+998</span>
      <input id={id} className={'inp' + (error ? ' err' : '')} value={groupPhone(value)} onChange={change} inputMode="tel" autoComplete="tel-national" placeholder="90 123 45 67" aria-label="Telefon raqam, +998 dan keyingi qismi" />
    </div>
  );
}

export function PassInput({ id, value, onChange, error, placeholder, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="inw">
      <input id={id} className={'inp' + (error ? ' err' : '')} type={show ? 'text' : 'password'} value={value} onChange={onChange} placeholder={placeholder} autoComplete={autoComplete} />
      <button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? 'Parolni yashirish' : "Parolni ko'rsatish"}><Icon n={show ? 'eyeoff' : 'eye'} /></button>
    </div>
  );
}

export function Modal({ title, onClose, children, foot }) {
  useEffect(() => {
    const f = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [onClose]);
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="mh"><h2 className="h3 p0">{title}</h2><button type="button" className="ib" onClick={onClose} aria-label="Yopish"><Icon n="x" /></button></div>
        <div className="mb">{children}</div>
        {foot && <div className="mf">{foot}</div>}
      </div>
    </div>
  );
}

export function ToastHost() {
  const { toast, dismiss } = useStore();
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(dismiss, 4200);
    return () => clearTimeout(t);
  }, [toast, dismiss]);
  if (!toast) return null;
  return (
    <div className="toast-host" role="status" aria-live="polite">
      <div className="toast">
        <span className={'tk ' + (toast.kind || 'ok')}><Icon n={toast.kind === 'err' ? 'x' : toast.kind === 'warn' ? 'alert' : 'check'} sm /></span>
        <div className="tx"><b>{toast.title}</b>{toast.text && <span className="muted sm">{toast.text}</span>}</div>
        <button type="button" className="ib" style={{ width: 32, height: 32 }} onClick={dismiss} aria-label="Yopish"><Icon n="x" sm /></button>
      </div>
    </div>
  );
}

export function Empty({ icon, title, text, children }) {
  return (
    <div className="card empty">
      <span className="ico t-blue" style={{ width: 56, height: 56, borderRadius: 16 }}><Icon n={icon} lg /></span>
      <h2 className="h3 p0">{title}</h2>
      {text && <p className="muted sm p0">{text}</p>}
      {children}
    </div>
  );
}

export function Steps({ cur }) {
  const L = ['Savat', "To'lov", 'Chek'];
  const out = [];
  L.forEach((t, i) => {
    const done = i < cur, on = i === cur;
    out.push(
      <div key={t} className={'stp' + (done ? ' done' : '') + (on ? ' cur' : '')}>
        <span className="n">{done ? <Icon n="check" sm style={{ width: 14, height: 14 }} /> : i + 1}</span>{t}
      </div>
    );
    if (i < L.length - 1) out.push(<span key={t + 'b'} className={'sbar' + (done ? ' done' : '')} />);
  });
  return <div className="row steps" aria-label="Buyurtma bosqichlari">{out}</div>;
}

export function Qty({ value, max, onChange }) {
  return (
    <div className="qty">
      <button type="button" aria-label="Kamaytirish" onClick={() => onChange(value - 1)}><Icon n="minus" sm /></button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label="Ko'paytirish" disabled={value >= max} onClick={() => onChange(value + 1)} style={value >= max ? { opacity: 0.4, cursor: 'not-allowed' } : null}><Icon n="plus" sm /></button>
    </div>
  );
}

function UserBox({ me }) {
  return (
    <div className="user"><span className="av" aria-hidden="true">{initials(me.name)}</span><span className="nm">{me.name}</span><span className="role">{ROLE[me.role]}</span></div>
  );
}
function shortName(n) {
  const p = n.split(' ');
  return p.length > 1 ? p[0] + ' ' + p[1][0] + '.' : n;
}

function TopBars({ me, logoTo, nav, onMenu }) {
  const { a } = useStore();
  const out = async () => { await a.logout(); go('login'); };
  const staff = me.role === 'courier' || me.role === 'counter';
  return (
    <>
      <header className="top only-d">
        <Logo to={logoTo} />
        {nav && <nav className="nav" aria-label="Asosiy menyu">{nav}</nav>}
        <span className="sp" />
        <UserBox me={me} />
        {staff && <PasswordButton />}
        <ThemeToggle />
        <button type="button" className="btn btn-s btn-sm" onClick={out}><Icon n="logout" sm />Chiqish</button>
      </header>
      <header className="mtop only-m">
        {onMenu && <button type="button" className="ib" onClick={onMenu} aria-label="Menyuni ochish"><Icon n="menu" /></button>}
        <Logo to={logoTo} />
        <span className="sp" />
        {staff && <PasswordButton />}
        <ThemeToggle />
        <div className="mu"><span className="nm">{shortName(me.name)}</span><span className="role">{me.role === 'courier' ? 'Yetkazuvchi' : ROLE[me.role]}</span></div>
        <button type="button" className="ib" onClick={out} aria-label="Chiqish"><Icon n="logout" /></button>
      </header>
    </>
  );
}

export function CustomerShell({ active, children }) {
  const { s, me } = useStore();
  const n = cartCount(s);
  const nav = (
    <>
      <Link to="catalog" className={active === 'catalog' ? 'on' : ''}>Mahsulotlar</Link>
      <Link to="cart" className={active === 'cart' ? 'on' : ''}><Icon n="cart" />Savat{n > 0 && <span className="cnt">{n}</span>}</Link>
      <Link to="support" className={active === 'support' ? 'on' : ''}><Icon n="chat" />Qo'llab-quvvatlash</Link>
      <Link to="orders" className={active === 'orders' ? 'on' : ''}>Mening buyurtmalarim</Link>
    </>
  );
  return (
    <div className="app">
      <TopBars me={me} logoTo="catalog" nav={nav} />
      <main className="wrap">{children}</main>
      <nav className="tabbar only-m" aria-label="Pastki menyu">
        <Link to="catalog" className={active === 'catalog' ? 'on' : ''}><Icon n="grid" />Mahsulotlar</Link>
        <Link to="cart" className={active === 'cart' ? 'on' : ''}><Icon n="cart" />Savat{n > 0 && <span className="cnt">{n}</span>}</Link>
        <Link to="support" className={active === 'support' ? 'on' : ''}><Icon n="chat" />Yordam</Link>
        <Link to="orders" className={active === 'orders' ? 'on' : ''}><Icon n="list" />Buyurtmalar</Link>
      </nav>
    </div>
  );
}

export function AdminShell({ active, children }) {
  const { s, me } = useStore();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [active]);
  const pend = s.orders.filter((o) => o.status === 'review').length;
  const low = s.products.filter((p) => p.stock <= p.min).length;
  const item = ([to, ic, t]) => (
    <Link key={to} to={to} className={active === to ? 'on' : ''}><Icon n={ic} />{t}
      {to === 'admin-orders' && pend > 0 && <span className="cnt">{pend}</span>}
      {to === 'admin-inventory' && low > 0 && <span className="cnt" style={{ background: 'var(--err)' }}>{low}</span>}
    </Link>
  );
  return (
    <div className="app">
      <TopBars me={me} logoTo="admin" onMenu={() => setOpen(true)} />
      <div className="shell">
        {open && <div className="drawer-scrim" onClick={() => setOpen(false)} />}
        <aside className={'side' + (open ? ' open' : '')} aria-label="Admin menyusi">
          <div className="side-h only-m"><span className="b">Menyu</span><button type="button" className="ib" onClick={() => setOpen(false)} aria-label="Yopish"><Icon n="x" /></button></div>
          <span className="cap">Boshqaruv</span>
          {[['admin', 'dash', 'Boshqaruv paneli'], ['admin-products', 'box', 'Mahsulotlar'], ['admin-inventory', 'wh', 'Ombor nazorati'], ['admin-orders', 'list', 'Buyurtmalar'], ['admin-support', 'chat', "Qo'llab-quvvatlash"]].map(item)}
          <span className="cap" style={{ marginTop: 16 }}>Yetkazib berish</span>
          {[['admin-couriers', 'users', 'Yetkazuvchilar'], ['admin-assign', 'assign', 'Yetkazuvchi tayinlash']].map(item)}
          <span className="cap" style={{ marginTop: 16 }}>Xodimlar</span>
          {[['admin-counters', 'scan', 'Hisoblovchilar']].map(item)}
        </aside>
        <main className="main">{children}</main>
      </div>
    </div>
  );
}

export function CourierShell({ children }) {
  const { me } = useStore();
  return (
    <div className="app">
      <TopBars me={me} logoTo="deliveries" nav={<Link to="deliveries" className="on">Yetkazishlarim</Link>} />
      <main className="wrap narrow">{children}</main>
    </div>
  );
}

export function CounterShell({ children }) {
  const { me } = useStore();
  return (
    <div className="app">
      <TopBars me={me} logoTo="counter" nav={<Link to="counter" className="on">Mahsulot hisobi</Link>} />
      <main className="wrap narrow">{children}</main>
    </div>
  );
}

export function BackLink({ to, children }) {
  return <Link to={to} className="row lnk" style={{ width: 'fit-content', height: 24 }}><Icon n="back" sm />{children}</Link>;
}
