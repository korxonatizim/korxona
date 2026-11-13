import { useEffect, useState } from 'react';

const ID_ROUTES = /^(receipt|order|admin-order|admin-assign|delivery)-(\d+)$/;
export function parse(h) {
  h = (h || '').replace(/^#\/?/, '');
  if (!h) return { n: 'home' };
  const m = h.match(ID_ROUTES);
  if (m) return { n: m[1], id: +m[2] };
  const rm = h.match(/^register-([0-9a-f]+)$/);
  if (rm) return { n: 'register', id: rm[1] };
  const pm = h.match(/^product-(p\d+)$/);
  if (pm) return { n: 'product', id: pm[1] };
  return { n: h };
}
export function useRoute() {
  const [h, setH] = useState(() => location.hash);
  useEffect(() => {
    const f = () => setH(location.hash);
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return parse(h);
}
export function go(to) {
  const t = '#' + to;
  if (location.hash !== t) location.hash = t;
}
export function redirect(to) {
  try { location.replace('#' + to); } catch (e) { go(to); }
}
export function homeFor(role) {
  return role === 'admin' ? 'admin' : role === 'courier' ? 'deliveries' : role === 'counter' ? 'counter' : role === 'mijoz' ? 'catalog' : 'login';
}
export function allowed(role, n) {
  if (!role) return n === 'login' || n === 'register';
  if (role === 'mijoz') return ['catalog', 'product', 'cart', 'support', 'payment', 'receipt', 'orders', 'order'].includes(n);
  if (role === 'admin') return n === 'admin' || n.startsWith('admin-');
  if (role === 'courier') return n === 'deliveries' || n === 'delivery';
  if (role === 'counter') return n === 'counter';
  return false;
}
