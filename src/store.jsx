import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export async function api(path, body) {
  const r = await fetch('/api' + path, body === undefined ? undefined : {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Server bilan aloqa yo'q");
  return d;
}

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }) {
  const [server, setServer] = useState(null);
  const [failed, setFailed] = useState(false);
  const [checkout, setCheckout] = useState(null);
  const [toast, setToast] = useState(null);
  const loggedIn = !!server?.me;

  const refresh = useCallback(() => api('/state').then(setServer), []);
  useEffect(() => { refresh().catch(() => setFailed(true)); }, [refresh]);
  // Admin, mijoz va yetkazuvchi bir-birining o'zgarishlarini ko'rib turadi
  useEffect(() => {
    if (!loggedIn) return undefined;
    const t = setInterval(() => { refresh().catch(() => {}); }, 5000);
    return () => clearInterval(t);
  }, [loggedIn, refresh]);

  const lines = useRef([]);
  lines.current = server?.cart || [];

  const a = useMemo(() => {
    const notify = (kind, title, text) => setToast({ k: Date.now(), kind, title, text });
    // Xato xabar sifatida ko'rsatiladi; muvaffaqiyatsiz bo'lsa null qaytadi
    const call = async (path, body = {}) => {
      try {
        const st = await api(path, body);
        setServer(st);
        return st;
      } catch (e) {
        notify('err', e.message);
        return null;
      }
    };
    const setQty = (pid, qty) => call('/cart', { pid, qty });
    return {
      notify,
      async login(phone, password) { const st = await api('/auth/login', { phone, password }); setServer(st); return st.me; },
      async register(d) { const st = await api('/auth/register', d); setServer(st); return st.me; },
      logout() { setCheckout(null); return call('/auth/logout'); },
      setQty,
      addCart: (pid) => setQty(pid, (lines.current.find((c) => c.pid === pid)?.qty || 0) + 1),
      delCart: (pid) => setQty(pid, 0),
      setCheckout,
      sendSupport: (text) => call('/support', { text }),
      replySupport: (uid, text) => call('/support/' + uid, { text }),
      async place(info) { const st = await call('/orders', info); if (st) setCheckout(null); return st?.id ?? null; },
      confirm: (id) => call(`/orders/${id}/confirm`),
      cancel: (id) => call(`/orders/${id}/cancel`),
      assign: (id, cid, due) => call(`/orders/${id}/assign`, { cid, due }),
      advance: (id) => call(`/orders/${id}/advance`),
      addProduct: (p) => call('/products', p),
      publish: (pid, d) => call(`/products/${pid}/publish`, d),
      stockMove: (d) => call('/stock', d),
      resetCourier: (id, password) => call(`/couriers/${id}/password`, { password }),
      deleteStaff: (id) => call(`/couriers/${id}/delete`),
      changePassword: (current, next) => call('/auth/password', { current, next }),
      addCourier: (c) => call('/couriers', c),
    };
  }, []);

  const dismiss = useCallback(() => setToast(null), []);
  const value = useMemo(() => ({ s: { ...server, checkout }, a, me: server?.me || null, toast, dismiss }), [server, checkout, a, toast, dismiss]);
  if (!server) return <div className="splash">{failed ? "Server bilan aloqa yo'q. Sahifani yangilang." : 'Yuklanmoqda…'}</div>;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const cartLines = (s) => s.cart.map((c) => ({ ...c, p: s.products.find((p) => p.id === c.pid) })).filter((l) => l.p);
export const cartSub = (s) => cartLines(s).reduce((t, l) => t + l.p.price * l.qty, 0);
export const cartCount = (s) => s.cart.reduce((t, c) => t + c.qty, 0);
