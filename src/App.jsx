import { useEffect } from 'react';
import { Sprite } from './icons.jsx';
import { StoreProvider, useStore } from './store.jsx';
import { ToastHost } from './ui.jsx';
import { allowed, homeFor, redirect, useRoute } from './router.js';
import { Login, Register } from './pages/Auth.jsx';
import { Cart, Catalog, OrderDetail, Orders, Payment, ProductDetail, Receipt, Support } from './pages/Customer.jsx';
import { AdminOrderDetail, AdminOrders, AdminSupport, Assign, Counters, Couriers, Dashboard, Inventory, ProductNew, Products } from './pages/Admin.jsx';
import { CounterPage } from './pages/Counter.jsx';
import { DeliveryDetail, Deliveries } from './pages/Courier.jsx';

const PAGES = {
  login: () => <Login />, register: (r) => <Register token={r.id} />,
  catalog: () => <Catalog />, product: (r) => <ProductDetail id={r.id} />, support: () => <Support />, cart: () => <Cart />, payment: () => <Payment />, receipt: (r) => <Receipt id={r.id} />,
  orders: () => <Orders />, order: (r) => <OrderDetail id={r.id} />,
  admin: () => <Dashboard />, 'admin-products': () => <Products />, 'admin-products-new': () => <ProductNew />,
  'admin-inventory': () => <Inventory />, 'admin-orders': () => <AdminOrders />, 'admin-order': (r) => <AdminOrderDetail id={r.id} />,
  'admin-support': () => <AdminSupport />, 'admin-couriers': () => <Couriers />, 'admin-counters': () => <Counters />, counter: () => <CounterPage />, 'admin-assign': (r) => <Assign id={r.id} />,
  deliveries: () => <Deliveries />, delivery: (r) => <DeliveryDetail id={r.id} />,
};

function Router() {
  const { me } = useStore();
  const r = useRoute();
  const role = me ? me.role : null;
  const ok = r.n !== 'home' && PAGES[r.n] && allowed(role, r.n);
  useEffect(() => { if (!ok) redirect(homeFor(role)); }, [ok, role]);
  useEffect(() => { window.scrollTo(0, 0); }, [r.n, r.id]);
  if (!ok) return null;
  return PAGES[r.n](r);
}

export default function App() {
  return (
    <StoreProvider>
      <Sprite />
      <Router />
      <ToastHost />
    </StoreProvider>
  );
}
